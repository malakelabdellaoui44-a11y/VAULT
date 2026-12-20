"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Fingerprint, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/cn";
import { Wordmark } from "@/components/brand/Logo";
import { generateDemoDataset, DEMO_GOALS, DEMO_START, DEMO_TODAY, ACCOUNT_IDS } from "@/lib/data/seed";
import { computeBalanceHistory } from "@/lib/finance/balances";
import { spendingByCategory } from "@/lib/finance/analytics";
import { generateInsights } from "@/lib/finance/insights";
import { CATEGORIES } from "@/lib/categories";
import { formatMoney, formatPercent } from "@/lib/money";
import { addMonths } from "@/lib/dates";

const TitaniumCard = dynamic(() => import("./TitaniumCard"), {
  ssr: false,
  loading: () => <div className="h-full w-full" />,
});

const ease = [0.16, 1, 0.3, 1] as const;

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={cn("fixed inset-x-0 top-0 z-40 transition-[background-color,border-color] duration-300", scrolled ? "border-b border-line bg-bg/75 backdrop-blur-xl" : "border-b border-transparent")}>
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-8 px-5 md:px-8">
        <Link href="/" aria-label="VAULT home"><Wordmark /></Link>
        <nav className="hidden gap-7 text-[13.5px] text-muted md:flex" aria-label="Sections">
          <a href="#features" className="hover:text-fg">Features</a>
          <a href="#intelligence" className="hover:text-fg">Intelligence</a>
          <a href="#security" className="hover:text-fg">Security</a>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/signin" className="hidden h-9 items-center px-3 text-[13.5px] text-muted hover:text-fg sm:flex">Sign in</Link>
          <Link href="/overview" className="flex h-9 items-center gap-1.5 rounded-[11px] bg-fg px-4 text-[13.5px] font-medium text-bg transition-transform active:scale-[0.97]">
            Open demo <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const { scrollY } = useScroll();
  const cardY = useTransform(scrollY, [0, 600], [0, 90]);
  const textOpacity = useTransform(scrollY, [0, 420], [1, 0.2]);

  return (
    <section className="relative overflow-hidden pt-16">
      {/* Soft directional light from the top right. */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[720px] w-[720px] rounded-full opacity-[0.10] blur-3xl" style={{ background: "radial-gradient(circle, var(--champagne), transparent 65%)" }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-line" />
      <div className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-[1280px] items-center gap-6 px-5 pb-16 pt-10 md:px-8 lg:grid-cols-[1fr_1.05fr]">
        <motion.div style={{ opacity: textOpacity }}>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.8 }} className="eyebrow mb-8 flex items-center gap-3">
            <span className="h-px w-8 bg-champagne" /> Personal finance, considered
          </motion.p>
          <h1 className="text-[clamp(52px,8.2vw,112px)] font-medium leading-[0.92] tracking-[-0.045em]">
            <motion.span className="block" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.1 }}>
              Your money.
            </motion.span>
            <motion.span className="block font-serif font-normal italic tracking-[-0.02em] text-champagne" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.25 }}>
              Understood.
            </motion.span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.45 }} className="mt-8 max-w-[440px] text-[17px] leading-relaxed text-muted">
            One place to understand your finances, build better habits and plan what comes next.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.6 }} className="mt-10 flex flex-wrap items-center gap-3">
            <Link href="/overview" className="group flex h-12 items-center gap-2 rounded-[14px] bg-accent px-6 text-[15px] font-medium text-accent-ink transition-transform active:scale-[0.97]">
              Explore the demo <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a href="#features" className="flex h-12 items-center px-4 text-[15px] text-muted hover:text-fg">See what&apos;s inside</a>
          </motion.div>
          <p className="mt-6 text-[12px] text-faint">No sign-up. Fictional data. No bank credentials, ever.</p>
        </motion.div>

        <motion.div style={{ y: cardY }} className="relative h-[380px] sm:h-[480px] lg:h-[620px]">
          <TitaniumCard />
        </motion.div>
      </div>
    </section>
  );
}

function usePreviewData() {
  return useMemo(() => {
    const { accounts, transactions, marketIndex } = generateDemoDataset();
    const history = computeBalanceHistory(accounts, transactions, marketIndex, addMonths(DEMO_TODAY, -6), DEMO_TODAY);
    const categories = spendingByCategory(transactions, addMonths(DEMO_TODAY, -3), DEMO_TODAY).slice(0, 6);
    const insights = generateInsights(transactions, DEMO_GOALS, DEMO_TODAY, ACCOUNT_IDS.savings);
    return { history: history.map((point) => ({ date: point.date, total: point.total })), categories, insights, netWorth: history[history.length - 1].total, start: history[0].total };
  }, []);
}

function FeatureRow({ index, eyebrow, title, body, children, flip }: { index: string; eyebrow: string; title: React.ReactNode; body: string; children: React.ReactNode; flip?: boolean }) {
  return (
    <div className={cn("grid items-center gap-10 py-16 md:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20", flip && "lg:grid-cols-[1.2fr_0.8fr]")}>
      <Reveal className={cn(flip && "lg:order-2")}>
        <p className="num mb-6 text-[12px] text-faint">{index}</p>
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h3 className="text-[34px] leading-[1.05] tracking-[-0.03em] md:text-[44px]">{title}</h3>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">{body}</p>
      </Reveal>
      <Reveal delay={0.1} className={cn(flip && "lg:order-1")}>
        {children}
      </Reveal>
    </div>
  );
}

function Features() {
  const data = usePreviewData();
  const max = Math.max(...data.categories.map((c) => c.amount));
  return (
    <section id="features" className="mx-auto max-w-[1280px] scroll-mt-16 px-5 md:px-8">
      <FeatureRow
        index="01"
        eyebrow="Overview"
        title={<>Everything you own, <span className="font-serif italic text-muted">in one figure.</span></>}
        body="Accounts, savings and investments roll into a single net worth, recalculated from every transaction. Move money between accounts and nothing is double-counted."
      >
        <div className="panel overflow-hidden p-6">
          <p className="eyebrow">Total net worth · demo</p>
          <p className="num mt-3 text-[40px] tracking-[-0.04em]">{formatMoney(data.netWorth)}</p>
          <p className="num mt-1 text-[13px] text-pos">+{formatPercent((data.netWorth - data.start) / data.start)} over 6 months</p>
          <div className="mt-6 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.history} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="lp-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="total" stroke="var(--accent)" strokeWidth={1.6} fill="url(#lp-fill)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </FeatureRow>
      <div className="hairline" />
      <FeatureRow
        flip
        index="02"
        eyebrow="Analytics"
        title={<>See the shape <span className="font-serif italic text-muted">of your spending.</span></>}
        body="Categories, weekdays, recurring bills and month-to-month comparisons — every chart reads from the same ledger, so the numbers always agree."
      >
        <div className="panel p-6">
          <p className="eyebrow mb-6">Last 3 months · by category</p>
          <ul className="space-y-4">
            {data.categories.map((entry, i) => (
              <li key={entry.category} className="grid grid-cols-[110px_1fr_90px] items-center gap-4 text-[13px]">
                <span className="text-muted">{CATEGORIES[entry.category].label}</span>
                <span className="h-2 overflow-hidden rounded-full bg-bg-2">
                  <motion.span
                    className="block h-full rounded-full"
                    style={{ background: CATEGORIES[entry.category].color }}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${(entry.amount / max) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.2 + i * 0.07, ease }}
                  />
                </span>
                <span className="num text-right">{formatMoney(entry.amount, { decimals: 0 })}</span>
              </li>
            ))}
          </ul>
        </div>
      </FeatureRow>
      <div className="hairline" />
      <FeatureRow
        index="03"
        eyebrow="Savings"
        title={<>Goals with <span className="font-serif italic text-muted">a finish line.</span></>}
        body="Give every euro a destination. Track deposits, trips and safety nets, and see exactly when each one is reached at your current pace."
      >
        <div className="panel grid gap-px overflow-hidden bg-line sm:grid-cols-2">
          {DEMO_GOALS.map((goal) => {
            const ratio = goal.current / goal.target;
            return (
              <div key={goal.id} className="bg-card p-6">
                <p className="text-[13.5px]">{goal.name}</p>
                <p className="num mt-4 text-[26px] tracking-[-0.03em]">{formatPercent(ratio, 0)}</p>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-bg-2">
                  <motion.div className="h-full bg-champagne" initial={{ width: 0 }} whileInView={{ width: `${ratio * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.1, ease }} />
                </div>
                <p className="num mt-3 text-[12px] text-faint">{formatMoney(goal.current, { decimals: 0 })} / {formatMoney(goal.target, { decimals: 0 })}</p>
              </div>
            );
          })}
        </div>
      </FeatureRow>
    </section>
  );
}

function Intelligence() {
  const { insights } = usePreviewData();
  return (
    <section id="intelligence" className="scroll-mt-16 border-y border-line bg-bg-2">
      <div className="mx-auto max-w-[1280px] px-5 py-24 md:px-8 md:py-32">
        <Reveal>
          <p className="eyebrow mb-5">VAULT Intelligence</p>
          <h2 className="max-w-3xl text-[40px] leading-[1.02] tracking-[-0.035em] md:text-[60px]">
            Observations you can <span className="font-serif italic text-champagne">verify.</span>
          </h2>
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-muted">
            Insights are calculated from your transactions with transparent rules, and each one tells you why it appeared. Nothing is invented.
          </p>
        </Reveal>
        <div className="mt-14 grid gap-px overflow-hidden rounded-[18px] border border-line bg-line md:grid-cols-3">
          {insights.slice(0, 3).map((insight, i) => (
            <Reveal key={insight.id} delay={i * 0.08} className="bg-card p-7">
              <p className="font-serif text-[24px] leading-snug">{insight.title}</p>
              <p className="mt-6 border-t border-line pt-4 text-[12.5px] leading-relaxed text-faint">
                <span className="text-muted">Why · </span>
                {insight.why}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Security() {
  const items = [
    { icon: KeyRound, title: "No bank credentials", body: "VAULT never asks for your banking password. The demo runs entirely on fictional data." },
    { icon: Lock, title: "Simulated cards only", body: "Virtual cards are visual simulations. They are not payment instruments and cannot move money." },
    { icon: Fingerprint, title: "Exact to the cent", body: "Money is stored as integer cents and every calculation is covered by automated tests." },
    { icon: ShieldCheck, title: "Your data stays put", body: "In demo mode your edits are saved in your own browser, and you can reset them at any time." },
  ];
  return (
    <section id="security" className="mx-auto max-w-[1280px] scroll-mt-16 px-5 py-24 md:px-8 md:py-32">
      <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <p className="eyebrow mb-5">Security</p>
          <h2 className="text-[40px] leading-[1.02] tracking-[-0.035em] md:text-[52px]">
            Built with the discipline <span className="font-serif italic text-muted">of a private bank.</span>
          </h2>
        </Reveal>
        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.06}>
              <item.icon className="h-5 w-5 text-champagne" strokeWidth={1.5} />
              <p className="mt-4 text-[15px]">{item.title}</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-8 px-5 py-20 md:flex-row md:items-end md:px-8">
        <h2 className="text-[40px] leading-[1] tracking-[-0.035em] md:text-[64px]">
          Take a look <span className="font-serif italic text-champagne">inside.</span>
        </h2>
        <Link href="/overview" className="group flex h-12 items-center gap-2 rounded-[14px] bg-accent px-6 text-[15px] font-medium text-accent-ink transition-transform active:scale-[0.97]">
          Open the demo <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
      <footer className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-8 text-[12px] text-faint md:px-8">
        <Wordmark className="text-muted" />
        <p>A software engineering portfolio project. All data is fictional · Data period {DEMO_START.slice(0, 7)} → {DEMO_TODAY.slice(0, 7)}.</p>
      </footer>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="overflow-x-clip">
      <Nav />
      <Hero />
      <Features />
      <Intelligence />
      <Security />
      <Closing />
    </div>
  );
}
