"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/cn";
import { useVault } from "@/lib/store";
import { BOTTOM_NAV, TOOLS_NAV, WORKSPACE_NAV, type NavItem } from "@/lib/navigation";
import { LogoMark } from "@/components/brand/Logo";

function NavLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const pathname = usePathname();
  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex h-9 items-center gap-3 rounded-[10px] px-2.5 text-[13.5px] transition-colors duration-150",
        active ? "text-fg" : "text-muted hover:text-fg",
      )}
    >
      {active && (
        <motion.span
          layoutId="nav-active"
          className="absolute inset-0 rounded-[10px] border border-line bg-elev"
          transition={{ type: "spring", stiffness: 420, damping: 36 }}
        />
      )}
      {active && <motion.span layoutId="nav-indicator" className="absolute -left-3 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-accent" />}
      <Icon className="relative h-[17px] w-[17px] shrink-0" strokeWidth={1.6} />
      {!collapsed && <span className="relative truncate">{item.label}</span>}
    </Link>
  );
}

export function Sidebar() {
  const collapsed = useVault((state) => state.sidebarCollapsed);
  const toggle = useVault((state) => state.toggleSidebar);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 244 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-bg-2/60 px-3 pb-4 pt-5 md:flex"
    >
      <div className={cn("mb-7 flex items-center", collapsed ? "justify-center" : "justify-between px-2")}>
        <Link href="/" className="flex items-center gap-2.5" aria-label="VAULT home">
          <LogoMark />
          {!collapsed && <span className="text-[14px] font-semibold tracking-[0.32em]">VAULT</span>}
        </Link>
        {!collapsed && (
          <button onClick={toggle} className="rounded-[8px] p-1.5 text-faint hover:bg-elev hover:text-fg" aria-label="Collapse sidebar">
            <PanelLeftClose className="h-4 w-4" strokeWidth={1.6} />
          </button>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-6 overflow-y-auto scrollbar-none" aria-label="Main">
        <div>
          {!collapsed && <p className="eyebrow mb-2.5 px-2.5">Workspace</p>}
          <div className="flex flex-col gap-0.5">{WORKSPACE_NAV.map((item) => <NavLink key={item.href} item={item} collapsed={collapsed} />)}</div>
        </div>
        <div>
          {!collapsed && <p className="eyebrow mb-2.5 px-2.5">Tools</p>}
          <div className="flex flex-col gap-0.5">{TOOLS_NAV.map((item) => <NavLink key={item.href} item={item} collapsed={collapsed} />)}</div>
        </div>
      </nav>

      <div className="flex flex-col gap-0.5 border-t border-line pt-3">
        {collapsed && (
          <button onClick={toggle} className="flex h-9 items-center justify-center rounded-[10px] text-muted hover:bg-elev hover:text-fg" aria-label="Expand sidebar">
            <PanelLeftOpen className="h-[17px] w-[17px]" strokeWidth={1.6} />
          </button>
        )}
        {BOTTOM_NAV.map((item) => <NavLink key={item.href} item={item} collapsed={collapsed} />)}
        <div className={cn("mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-card p-2", collapsed && "justify-center border-0 bg-transparent p-0")}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[color-mix(in_srgb,var(--champagne)_22%,transparent)] text-[12px] font-semibold text-champagne">ME</span>
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium">Malak E.</p>
                <p className="truncate text-[11px] text-faint">Demo workspace</p>
              </div>
              <Link href="/" className="rounded-[8px] p-1.5 text-faint hover:bg-elev hover:text-fg" aria-label="Exit demo" title="Exit demo">
                <LogOut className="h-4 w-4" strokeWidth={1.6} />
              </Link>
            </>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
