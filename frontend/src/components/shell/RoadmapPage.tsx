import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Panel } from "@/components/ui/primitives";

const PHASES = [
  "Design system, landing, navigation & dashboard",
  "Database, authentication, accounts & transactions",
  "Analytics, budgeting & savings goals",
  "Investment portfolio & financial simulator",
  "Financial intelligence & 3D visualisations",
  "Testing, responsive, accessibility & docs",
];

/**
 * Honest empty state for sections scheduled in a later build phase.
 * No fake data, no fake success: it says what is coming and links to what works.
 */
export function RoadmapPage({ title, phase, summary, features }: { title: string; phase: number; summary: string; features: string[] }) {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 md:px-8 md:py-8">
      <p className="eyebrow mb-3">Phase {phase} of 6</p>
      <h1 className="text-[32px] leading-none tracking-[-0.02em] md:text-[40px]">{title}</h1>
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel className="p-7 md:p-9">
          <p className="font-serif text-[30px] leading-[1.15] md:text-[36px]">
            This section is being built <span className="italic text-muted">in phase {phase}.</span>
          </p>
          <p className="mt-4 max-w-lg text-[14px] leading-relaxed text-muted">{summary}</p>
          <ul className="mt-7 space-y-3">
            {features.map((feature) => (
              <li key={feature} className="flex items-start gap-3 text-[13.5px]">
                <span className="mt-[7px] h-1 w-3 shrink-0 bg-champagne" />
                {feature}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3 text-[13px]">
            <Link href="/overview" className="inline-flex items-center gap-1.5 rounded-[11px] border border-line-strong bg-elev px-4 py-2 hover:border-[color-mix(in_srgb,var(--fg)_25%,transparent)]">
              Back to Overview <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/transactions" className="inline-flex items-center gap-1.5 px-2 py-2 text-muted hover:text-fg">Manage transactions</Link>
          </div>
        </Panel>
        <Panel className="p-6">
          <p className="eyebrow mb-5">Build roadmap</p>
          <ol className="space-y-4">
            {PHASES.map((label, index) => {
              const number = index + 1;
              const done = number === 1;
              const current = number === phase;
              return (
                <li key={label} className="flex gap-3">
                  <span
                    className={`num flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] border text-[11px] ${
                      done ? "border-transparent bg-accent text-accent-ink" : current ? "border-champagne text-champagne" : "border-line text-faint"
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : number}
                  </span>
                  <span className={`pt-0.5 text-[13px] ${current ? "text-fg" : done ? "text-muted" : "text-faint"}`}>{label}</span>
                </li>
              );
            })}
          </ol>
        </Panel>
      </div>
    </div>
  );
}
