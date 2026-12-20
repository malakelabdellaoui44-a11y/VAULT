import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Wordmark } from "@/components/brand/Logo";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <main className="flex min-h-dvh flex-col px-5 py-6 md:px-10">
      <Link href="/" className="flex items-center gap-2 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>
      <div className="m-auto w-full max-w-[420px] py-16">
        <Wordmark />
        <h1 className="mt-10 text-[36px] leading-[1.05] tracking-[-0.03em]">
          Accounts are <span className="font-serif italic text-champagne">on their way.</span>
        </h1>
        <p className="mt-4 text-[14px] leading-relaxed text-muted">
          Sign-up, sign-in and password reset arrive in phase 2 with the FastAPI backend and PostgreSQL. Until then, every feature is available in the demo workspace — no account needed.
        </p>
        <Link href="/overview" className="mt-8 flex h-12 items-center justify-center gap-2 rounded-[14px] bg-accent text-[15px] font-medium text-accent-ink">
          Explore the demo <ArrowRight className="h-4 w-4" />
        </Link>
        <p className="mt-6 text-center text-[12px] text-faint">VAULT will never ask for real banking credentials.</p>
      </div>
    </main>
  );
}
