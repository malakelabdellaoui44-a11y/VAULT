"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from "recharts";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { addDays, addMonths, formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { useVault } from "@/lib/store";
import { Delta } from "@/components/ui/primitives";
import type { FinanceView } from "@/lib/useFinance";

const RANGES = ["1W", "1M", "3M", "6M", "1Y", "ALL"] as const;
type Range = (typeof RANGES)[number];

function rangeStart(range: Range, today: string, first: string): string {
  switch (range) {
    case "1W": return addDays(today, -7);
    case "1M": return addMonths(today, -1);
    case "3M": return addMonths(today, -3);
    case "6M": return addMonths(today, -6);
    case "1Y": return addMonths(today, -12);
    default: return first;
  }
}

function ChartTooltip({ active, payload }: TooltipProps<number, string>) {
  const privacy = useVault((state) => state.privacy);
  if (!active || !payload?.length) return null;
  const point = payload[0].payload as { date: string; total: number };
  return (
    <div className="rounded-[12px] border border-line-strong bg-elev/95 px-3 py-2.5 shadow-xl backdrop-blur-md">
      <p className="text-[11px] text-faint">{formatDate(point.date, "day")}</p>
      <p className={cn("num mt-0.5 text-[15px]", privacy && "privacy-blur")}>{formatMoney(point.total)}</p>
    </div>
  );
}

export function NetWorthChart({ finance, height = 280 }: { finance: FinanceView; height?: number }) {
  const [range, setRange] = useState<Range>("6M");
  const privacy = useVault((state) => state.privacy);

  const data = useMemo(() => {
    const from = rangeStart(range, finance.today, finance.history[0].date);
    return finance.history.filter((point) => point.date >= from).map((point) => ({ date: point.date, total: point.total }));
  }, [finance, range]);

  const first = data[0]?.total ?? 0;
  const last = data[data.length - 1]?.total ?? 0;
  const min = Math.min(...data.map((point) => point.total));
  const max = Math.max(...data.map((point) => point.total));
  const pad = Math.max((max - min) * 0.45, 10000);
  // One tick per month (or per week on short ranges) so labels never repeat.
  const ticks = data.filter((point, i) => (range === "1W" || range === "1M" ? i % 7 === 0 : point.date.endsWith("-01"))).map((point) => point.date);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5">
        <div className="flex items-center gap-2 text-[13px] text-muted">
          <span>{range === "ALL" ? "Since Dec 2025" : `Past ${range}`}</span>
          <Delta ratio={first ? (last - first) / first : 0} cents={last - first} />
        </div>
        <div className="flex rounded-[11px] border border-line bg-bg-2 p-0.5" role="tablist" aria-label="Chart range">
          {RANGES.map((option) => (
            <button
              key={option}
              role="tab"
              aria-selected={range === option}
              onClick={() => setRange(option)}
              className={cn("relative h-7 min-w-9 rounded-[9px] px-2 text-[12px] font-medium transition-colors", range === option ? "text-fg" : "text-faint hover:text-muted")}
            >
              {range === option && <motion.span layoutId="range-pill" className="absolute inset-0 rounded-[9px] border border-line-strong bg-elev" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className="relative">{option}</span>
            </button>
          ))}
        </div>
      </div>
      <div style={{ height }} className={cn("mt-4", privacy && "opacity-60")}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="nw-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.2} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              ticks={ticks}
              interval="preserveStartEnd"
              tickMargin={10}
              tick={{ fill: "var(--faint)", fontSize: 11 }}
              tickFormatter={(value: string) => formatDate(value, range === "1W" || range === "1M" ? "short" : "month")}
              padding={{ left: 20, right: 20 }}
            />
            <YAxis hide domain={[min - pad, max + pad]} />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--border-strong)", strokeWidth: 1, strokeDasharray: "3 4" }} isAnimationActive={false} />
            <Area
              type="monotone"
              dataKey="total"
              stroke="var(--accent)"
              strokeWidth={1.8}
              fill="url(#nw-fill)"
              animationDuration={600}
              animationEasing="ease-out"
              activeDot={{ r: 4, fill: "var(--accent)", stroke: "var(--card)", strokeWidth: 3 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
