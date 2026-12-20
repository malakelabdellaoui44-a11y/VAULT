import type { CategoryId } from "./types";

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  /** Lucide icon name, resolved in components/ui/CategoryIcon. */
  icon: string;
  color: string;
}

/**
 * Restrained palette: desaturated tones that sit well on the dark surfaces
 * and keep the lime accent free for "brand" moments.
 */
export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  housing: { id: "housing", label: "Housing", icon: "Home", color: "#D8C3A5" },
  groceries: { id: "groceries", label: "Groceries", icon: "ShoppingBasket", color: "#9DB8A0" },
  restaurants: { id: "restaurants", label: "Restaurants", icon: "UtensilsCrossed", color: "#E3A87A" },
  transportation: { id: "transportation", label: "Transportation", icon: "TramFront", color: "#8FA7C4" },
  shopping: { id: "shopping", label: "Shopping", icon: "ShoppingBag", color: "#C79BB0" },
  health: { id: "health", label: "Health", icon: "HeartPulse", color: "#E58C84" },
  entertainment: { id: "entertainment", label: "Entertainment", icon: "Clapperboard", color: "#B5A6D9" },
  education: { id: "education", label: "Education", icon: "GraduationCap", color: "#7FC4C0" },
  travel: { id: "travel", label: "Travel", icon: "Plane", color: "#6FA8DC" },
  subscriptions: { id: "subscriptions", label: "Subscriptions", icon: "Repeat", color: "#A3A88F" },
  salary: { id: "salary", label: "Salary", icon: "Briefcase", color: "#9DE8B2" },
  investments: { id: "investments", label: "Investments", icon: "TrendingUp", color: "#CAF58D" },
  other: { id: "other", label: "Other", icon: "Circle", color: "#7D848E" },
};

export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[];

export const EXPENSE_CATEGORIES: CategoryId[] = CATEGORY_IDS.filter(
  (id) => id !== "salary" && id !== "investments",
);
