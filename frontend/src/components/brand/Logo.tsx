import { cn } from "@/lib/cn";

/**
 * VAULT mark: a chamfered octagon (the outline of a vault door) holding a
 * precise V whose arms stop short of the frame, with a single bolt at the top
 * — the only accent-coloured element.
 */
export function LogoMark({ className, accent = true }: { className?: string; accent?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-7 w-7", className)} fill="none" aria-hidden="true">
      <path d="M10.2 2.75h11.6l7.45 7.45v11.6l-7.45 7.45H10.2l-7.45-7.45V10.2z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9.5 10.5 16 23.5l6.5-13" stroke="currentColor" strokeWidth="1.9" strokeLinecap="square" strokeLinejoin="miter" />
      <path d="M13.6 10.5h4.8" stroke="currentColor" strokeWidth="1" opacity="0.45" />
      <rect x="14.9" y="5.6" width="2.2" height="2.2" fill={accent ? "var(--accent)" : "currentColor"} />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-[0.32em]">VAULT</span>
    </span>
  );
}
