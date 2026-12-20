import type { Metadata } from "next";
import { Kbd, Panel } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Help" };

const SHORTCUTS: Array<[string[], string]> = [
  [["Ctrl", "K"], "Open the command palette"],
  [["/"], "Search"],
  [["Shift", "H"], "Toggle privacy mode"],
  [["Shift", "L"], "Toggle light / dark"],
  [["G", "O"], "Go to Overview"],
  [["G", "T"], "Go to Transactions"],
  [["G", "A"], "Go to Analytics"],
  [["Esc"], "Close a drawer or dialog"],
];

const FAQ: Array<[string, string]> = [
  ["Is this real money?", "No. VAULT runs in demo mode with fictional data. Cards are simulated and can never process a payment. VAULT will never ask for real banking credentials."],
  ["Where are my edits stored?", "In this browser only (localStorage). Reset them any time from Settings. Accounts with server-side storage arrive in phase 2."],
  ["How is net worth calculated?", "Current account + Livret A + the portfolio's simulated market value. Transfers between your own accounts move money but never count as income or spending."],
  ["Why are amounts precise to the cent?", "All money is stored as integer cents. Floating-point numbers are never used for balances."],
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-[900px] px-4 py-6 md:px-8 md:py-8">
      <p className="eyebrow mb-3">Help</p>
      <h1 className="text-[32px] leading-none tracking-[-0.02em] md:text-[40px]">How VAULT works</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-[1fr_1.3fr]">
        <Panel className="p-6">
          <p className="eyebrow mb-4">Keyboard</p>
          <ul className="space-y-3">
            {SHORTCUTS.map(([keys, label]) => (
              <li key={label} className="flex items-center justify-between gap-4 text-[13px] text-muted">
                {label}
                <span className="flex gap-1">{keys.map((key) => <Kbd key={key}>{key}</Kbd>)}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel className="divide-y divide-line">
          {FAQ.map(([question, answer]) => (
            <div key={question} className="p-6">
              <p className="text-[14px]">{question}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{answer}</p>
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}
