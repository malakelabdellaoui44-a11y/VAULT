"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/* Card proportions follow ISO/IEC 7810 ID-1 (85.60 × 53.98 mm). */
const WIDTH = 3.4;
const HEIGHT = (WIDTH * 53.98) / 85.6;
const DEPTH = 0.034;
const RADIUS = 0.15;
const TEX_W = 2048;
const TEX_H = Math.round((TEX_W * HEIGHT) / WIDTH);

function cssFont(variable: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value || fallback;
}

/** Brushed titanium: thousands of faint horizontal strokes over a dark base. */
function paintBrushedMetal(ctx: CanvasRenderingContext2D, w: number, h: number, base: string) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i += 1) {
    const y = Math.random() * h;
    const length = w * (0.2 + Math.random() * 0.8);
    const x = Math.random() * (w - length);
    ctx.strokeStyle = Math.random() > 0.5 ? `rgba(255,255,255,${Math.random() * 0.035})` : `rgba(0,0,0,${Math.random() * 0.12})`;
    ctx.lineWidth = Math.random() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + length, y + (Math.random() - 0.5) * 2);
    ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, "rgba(255,255,255,0.06)");
  sheen.addColorStop(0.45, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(0,0,0,0.25)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
}

function octagon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const c = r * 0.29;
  ctx.beginPath();
  ctx.moveTo(cx - r + c, cy - r);
  ctx.lineTo(cx + r - c, cy - r);
  ctx.lineTo(cx + r, cy - r + c);
  ctx.lineTo(cx + r, cy + r - c);
  ctx.lineTo(cx + r - c, cy + r);
  ctx.lineTo(cx - r + c, cy + r);
  ctx.lineTo(cx - r, cy + r - c);
  ctx.lineTo(cx - r, cy - r + c);
  ctx.closePath();
}

/** Text that looks pressed out of the metal: dark lower shadow, light top edge. */
function embossed(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, fill: string) {
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillText(text, x + 2, y + 3);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillText(text, x - 1, y - 1.5);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function createFrontTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext("2d")!;
  const sans = cssFont("--font-geist-sans", "sans-serif");
  const mono = cssFont("--font-geist-mono", "monospace");
  paintBrushedMetal(ctx, TEX_W, TEX_H, "#17181b");

  // Fine geometric pattern: concentric vault-door octagons, champagne hairlines.
  ctx.save();
  ctx.strokeStyle = "rgba(216,195,165,0.10)";
  ctx.lineWidth = 2;
  for (let r = 90; r < 1100; r += 46) {
    octagon(ctx, TEX_W * 0.86, TEX_H * 0.18, r);
    ctx.stroke();
  }
  ctx.restore();

  // Engraved logo (top-left).
  ctx.save();
  ctx.translate(120, 110);
  ctx.scale(4.2, 4.2);
  ctx.strokeStyle = "rgba(235,232,225,0.78)";
  ctx.lineWidth = 1.5;
  ctx.stroke(new Path2D("M10.2 2.75h11.6l7.45 7.45v11.6l-7.45 7.45H10.2l-7.45-7.45V10.2z"));
  ctx.lineWidth = 1.9;
  ctx.stroke(new Path2D("M9.5 10.5 16 23.5l6.5-13"));
  ctx.fillStyle = "#D8C3A5";
  ctx.fillRect(14.9, 5.6, 2.2, 2.2);
  ctx.restore();
  ctx.font = `600 64px ${sans}`;
  ctx.letterSpacing = "26px";
  embossed(ctx, "VAULT", 290, 205, "rgba(235,232,225,0.82)");

  // Tier label, champagne.
  ctx.font = `500 40px ${sans}`;
  ctx.letterSpacing = "14px";
  ctx.textAlign = "right";
  ctx.fillStyle = "#D8C3A5";
  ctx.fillText("TITANIUM", TEX_W - 120, 205);
  ctx.textAlign = "left";

  // Contactless symbol.
  ctx.save();
  ctx.strokeStyle = "rgba(235,232,225,0.55)";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(560, 560, 30 + i * 26, -Math.PI / 4.2, Math.PI / 4.2);
    ctx.stroke();
  }
  ctx.restore();

  // Card number — clearly a demo value.
  ctx.font = `500 104px ${mono}`;
  ctx.letterSpacing = "10px";
  embossed(ctx, "4000  0000  0000  2026", 120, TEX_H - 300, "#E9E6DF");

  ctx.font = `500 46px ${sans}`;
  ctx.letterSpacing = "8px";
  embossed(ctx, "MALAK EL ABDELLAOUI", 120, TEX_H - 130, "rgba(233,230,223,0.88)");
  ctx.font = `400 30px ${sans}`;
  ctx.fillStyle = "rgba(233,230,223,0.5)";
  ctx.fillText("VALID THRU", 1180, TEX_H - 190);
  ctx.font = `500 46px ${mono}`;
  embossed(ctx, "09/29", 1180, TEX_H - 130, "rgba(233,230,223,0.88)");

  ctx.font = `500 26px ${sans}`;
  ctx.letterSpacing = "6px";
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(216,195,165,0.75)";
  ctx.fillText("DEMO · NOT A PAYMENT CARD", TEX_W - 120, TEX_H - 132);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function createBackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext("2d")!;
  const sans = cssFont("--font-geist-sans", "sans-serif");
  paintBrushedMetal(ctx, TEX_W, TEX_H, "#141517");
  ctx.fillStyle = "#08090a";
  ctx.fillRect(0, 150, TEX_W, 240);
  ctx.fillStyle = "rgba(216,195,165,0.16)";
  ctx.fillRect(120, 520, 1100, 130);
  ctx.font = `400 34px ${sans}`;
  ctx.fillStyle = "rgba(233,230,223,0.55)";
  ctx.fillText("Simulated card issued for VAULT demo mode only.", 120, 820);
  ctx.fillText("It cannot be used to make payments.", 120, 875);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createChipTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 200;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 256, 200);
  gradient.addColorStop(0, "#efdcbc");
  gradient.addColorStop(0.5, "#b8976a");
  gradient.addColorStop(1, "#e4cda7");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 200);
  ctx.strokeStyle = "rgba(70,52,30,0.65)";
  ctx.lineWidth = 3;
  ctx.strokeRect(86, 54, 84, 92);
  [[0, 66], [0, 134], [170, 66], [170, 134]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 86, y);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 54);
  ctx.moveTo(128, 146);
  ctx.lineTo(128, 200);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Rounded-rectangle face whose UVs span 0..1 across the card. */
function useFaceGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    const w = WIDTH / 2;
    const h = HEIGHT / 2;
    shape.moveTo(-w + RADIUS, -h);
    shape.lineTo(w - RADIUS, -h);
    shape.quadraticCurveTo(w, -h, w, -h + RADIUS);
    shape.lineTo(w, h - RADIUS);
    shape.quadraticCurveTo(w, h, w - RADIUS, h);
    shape.lineTo(-w + RADIUS, h);
    shape.quadraticCurveTo(-w, h, -w, h - RADIUS);
    shape.lineTo(-w, -h + RADIUS);
    shape.quadraticCurveTo(-w, -h, -w + RADIUS, -h);
    const geometry = new THREE.ShapeGeometry(shape, 16);
    const position = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    for (let i = 0; i < position.count; i += 1) {
      uv.setXY(i, (position.getX(i) + w) / WIDTH, (position.getY(i) + h) / HEIGHT);
    }
    uv.needsUpdate = true;
    return geometry;
  }, []);
}

function Card({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  const face = useFaceGeometry();
  const [textures, setTextures] = useState<{ front: THREE.Texture; back: THREE.Texture; chip: THREE.Texture } | null>(null);
  const { viewport } = useThree();

  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setTextures({ front: createFrontTexture(), back: createBackTexture(), chip: createChipTexture() });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useFrame((state, delta) => {
    const card = group.current;
    if (!card) return;
    if (start.current === null) start.current = state.clock.elapsedTime;
    const t = state.clock.elapsedTime - start.current;
    // Cinematic entrance: ease-out over ~1.8s from a turned-away pose.
    const entrance = reducedMotion ? 1 : 1 - Math.pow(1 - Math.min(t / 1.8, 1), 3);
    const idle = reducedMotion ? 0 : Math.sin(t * 0.6) * 0.04;
    const targetY = (1 - entrance) * -2.6 + state.pointer.x * 0.38 + idle - 0.32;
    const targetX = (1 - entrance) * 0.6 - state.pointer.y * 0.26 + 0.12;
    const damping = 1 - Math.exp(-delta * (entrance < 1 ? 9 : 4));
    card.rotation.y += (targetY - card.rotation.y) * damping;
    card.rotation.x += (targetX - card.rotation.x) * damping;
    card.rotation.z = -0.06 + (reducedMotion ? 0 : Math.sin(t * 0.45) * 0.012);
    card.position.y = (1 - entrance) * -0.5 + (reducedMotion ? 0 : Math.sin(t * 0.8) * 0.04);
  });

  const scale = Math.min(1, viewport.width / 4.2);

  return (
    <group ref={group} scale={scale} rotation={[0.6, -2.6, 0]}>
      <RoundedBox args={[WIDTH, HEIGHT, DEPTH]} radius={0.012} smoothness={4}>
        <meshPhysicalMaterial color="#1a1b1e" metalness={1} roughness={0.32} clearcoat={0.4} />
      </RoundedBox>
      {textures && (
        <>
          <mesh geometry={face} position={[0, 0, DEPTH / 2 + 0.0015]}>
            <meshPhysicalMaterial map={textures.front} metalness={0.82} roughness={0.36} clearcoat={0.55} clearcoatRoughness={0.25} anisotropy={0.7} anisotropyRotation={0} />
          </mesh>
          <mesh geometry={face} position={[0, 0, -DEPTH / 2 - 0.0015]} rotation={[0, Math.PI, 0]}>
            <meshPhysicalMaterial map={textures.back} metalness={0.8} roughness={0.4} />
          </mesh>
          <mesh position={[-WIDTH / 2 + 0.66, 0.02, DEPTH / 2 + 0.004]}>
            <planeGeometry args={[0.5, 0.39]} />
            <meshPhysicalMaterial map={textures.chip} metalness={1} roughness={0.22} clearcoat={1} />
          </mesh>
        </>
      )}
    </group>
  );
}

export default function TitaniumCard() {
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 6.2], fov: 32 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      aria-label="Interactive 3D render of the VAULT titanium demo card"
      role="img"
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 4, 5]} intensity={1.4} color="#fff6e8" />
      <directionalLight position={[-4, -2, 2]} intensity={0.35} color="#cfe0ff" />
      <Card reducedMotion={reducedMotion} />
      <ContactShadows position={[0, -1.55, 0]} opacity={0.55} scale={7} blur={2.8} far={3} color="#000000" />
      {/* Studio lighting built from local light formers — no HDR download. */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.2} color="#fff3e0" position={[0, 3, 2]} scale={[8, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#d8c3a5" position={[-4, 0, 2]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#9fb4d0" position={[4, -1, -2]} rotation-y={-Math.PI / 2} scale={[4, 4, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[2, 2, 4]} scale={1.2} />
      </Environment>
    </Canvas>
  );
}
