import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "VAULT — Your money. Understood.", template: "%s · VAULT" },
  description: "One place to understand your finances, build better habits and plan what comes next.",
};

export const viewport: Viewport = {
  themeColor: "#0B0D10",
};

/** Applies the saved theme before first paint to avoid a flash. */
const themeScript = `try{var s=JSON.parse(localStorage.getItem('vault-demo-v1')||'{}');document.documentElement.dataset.theme=(s.state&&s.state.theme)||'dark'}catch(e){document.documentElement.dataset.theme='dark'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-bg text-fg">{children}</body>
    </html>
  );
}
