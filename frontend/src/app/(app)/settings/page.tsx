"use client";

import { useState } from "react";
import { Moon, RotateCcw, Sun, EyeOff, Eye } from "lucide-react";
import { cn } from "@/lib/cn";
import { useVault } from "@/lib/store";
import { getDemoDataset } from "@/lib/store";
import { Button, Panel } from "@/components/ui/primitives";

function Row({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5 last:border-0">
      <div className="max-w-md">
        <p className="text-[14px]">{title}</p>
        <p className="mt-1 text-[12.5px] text-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { theme, setTheme, privacy, togglePrivacy, resetDemo, pushToast, transactions } = useVault();
  const [confirm, setConfirm] = useState(false);
  const edits = transactions.length - getDemoDataset().transactions.length;

  return (
    <div className="mx-auto max-w-[860px] px-4 py-6 md:px-8 md:py-8">
      <p className="eyebrow mb-3">Settings</p>
      <h1 className="text-[32px] leading-none tracking-[-0.02em] md:text-[40px]">Preferences</h1>

      <Panel className="mt-8">
        <Row title="Appearance" description="Dark is the default. Light uses warm ivory with forest green accents.">
          <div className="flex rounded-[12px] border border-line bg-bg-2 p-1">
            {(["dark", "light"] as const).map((option) => (
              <button
                key={option}
                onClick={() => setTheme(option)}
                className={cn("flex h-8 items-center gap-2 rounded-[9px] px-3 text-[13px] capitalize", theme === option ? "bg-elev text-fg" : "text-faint")}
              >
                {option === "dark" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                {option}
              </button>
            ))}
          </div>
        </Row>
        <Row title="Privacy mode" description="Blurs every amount on screen. Shortcut: Shift + H.">
          <Button size="sm" onClick={togglePrivacy}>
            {privacy ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {privacy ? "On" : "Off"}
          </Button>
        </Row>
        <Row title="Currency" description="EUR is the default. Multi-currency arrives with user accounts in phase 2.">
          <span className="num rounded-[10px] border border-line px-3 py-1.5 text-[13px] text-muted">EUR · €</span>
        </Row>
      </Panel>

      <Panel className="mt-5" id="demo">
        <Row
          title="Reset demo data"
          description={`Restores the original fictional dataset. Your edits live only in this browser${edits !== 0 ? ` (${Math.abs(edits)} transaction${Math.abs(edits) > 1 ? "s" : ""} ${edits > 0 ? "added" : "removed"})` : ""}.`}
        >
          {confirm ? (
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  resetDemo();
                  setConfirm(false);
                  pushToast({ message: "Demo data restored", tone: "positive" });
                }}
              >
                Confirm reset
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="danger" onClick={() => setConfirm(true)}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </Button>
          )}
        </Row>
      </Panel>
    </div>
  );
}
