"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Info } from "lucide-react";
import { cn } from "@/lib/cn";
import { useFinance } from "@/lib/useFinance";
import { Panel } from "@/components/ui/primitives";

export default function InsightsPage() {
  const { insights } = useFinance();
  return (
    <div className="mx-auto max-w-[1000px] px-4 py-6 md:px-8 md:py-8">
      <p className="eyebrow mb-3">VAULT Intelligence</p>
      <h1 className="text-[32px] leading-none tracking-[-0.02em] md:text-[40px]">
        Insights, <span className="font-serif italic text-muted">with their reasons.</span>
      </h1>
      <p className="mt-4 max-w-xl text-[14px] text-muted">
        Every observation is calculated from your transactions with deterministic rules. If the data doesn&apos;t support an insight, it isn&apos;t shown. Anomaly detection with
        an Isolation Forest model arrives with the Python backend in phase 5.
      </p>
      <div className="mt-8 space-y-3">
        {insights.map((insight, index) => (
          <motion.div key={insight.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05, duration: 0.35 }}>
            <Panel className="grid gap-5 p-6 md:grid-cols-[1fr_320px]">
              <div className="flex gap-4">
                <span className={cn("mt-2 h-2 w-2 shrink-0 rounded-full", insight.tone === "positive" ? "bg-pos" : insight.tone === "negative" ? "bg-neg" : "bg-faint")} />
                <div>
                  <p className="font-serif text-[23px] leading-tight">{insight.title}</p>
                  <p className="mt-2 text-[13.5px] text-muted">{insight.detail}</p>
                  {insight.href && (
                    <Link href={insight.href} className="mt-3 inline-flex items-center gap-1 text-[12.5px] text-faint hover:text-fg">
                      See the data <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
              <div className="flex gap-2 rounded-[12px] border border-line bg-bg-2 p-3.5 text-[12px] leading-relaxed text-faint">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  <span className="text-muted">Why: </span>
                  {insight.why}
                </span>
              </div>
            </Panel>
          </motion.div>
        ))}
        {insights.length === 0 && <Panel className="p-10 text-center text-[13.5px] text-muted">Not enough data yet to say anything meaningful.</Panel>}
      </div>
    </div>
  );
}
