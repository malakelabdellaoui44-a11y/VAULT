import {
  ArrowLeftRight, BarChart3, CreditCard, FileText, FlaskConical, HelpCircle, LayoutGrid, PiggyBank, Settings, Sparkles, Target, TrendingUp, type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Phase of the roadmap in which the page becomes fully functional. */
  phase: number;
  shortcut?: string;
}

export const WORKSPACE_NAV: NavItem[] = [
  { href: "/overview", label: "Overview", icon: LayoutGrid, phase: 1, shortcut: "G O" },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight, phase: 1, shortcut: "G T" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, phase: 3, shortcut: "G A" },
  { href: "/budgets", label: "Budgets", icon: Target, phase: 3, shortcut: "G B" },
  { href: "/savings", label: "Savings", icon: PiggyBank, phase: 3, shortcut: "G S" },
  { href: "/investments", label: "Investments", icon: TrendingUp, phase: 4, shortcut: "G I" },
  { href: "/cards", label: "Cards", icon: CreditCard, phase: 3, shortcut: "G C" },
];

export const TOOLS_NAV: NavItem[] = [
  { href: "/simulator", label: "Financial Simulator", icon: FlaskConical, phase: 4 },
  { href: "/insights", label: "Insights", icon: Sparkles, phase: 1 },
  { href: "/reports", label: "Reports", icon: FileText, phase: 6 },
];

export const BOTTOM_NAV: NavItem[] = [
  { href: "/settings", label: "Settings", icon: Settings, phase: 1 },
  { href: "/help", label: "Help", icon: HelpCircle, phase: 1 },
];

export const ALL_NAV = [...WORKSPACE_NAV, ...TOOLS_NAV, ...BOTTOM_NAV];
