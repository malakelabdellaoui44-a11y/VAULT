import type { CategoryId } from "../types";

/**
 * Rule-based merchant categorisation.
 *
 * Rules are evaluated in order; the first keyword found in the normalised
 * merchant name wins. Deterministic and explainable: the matched keyword is
 * returned so the UI can say *why* a category was suggested.
 */
const RULES: Array<{ category: CategoryId; keywords: string[] }> = [
  { category: "subscriptions", keywords: ["spotify", "netflix", "icloud", "deezer", "disney+", "canal+", "free mobile", "on air", "basic-fit", "chatgpt"] },
  { category: "groceries", keywords: ["carrefour", "monoprix", "franprix", "picard", "lidl", "auchan", "naturalia", "biocoop", "g20", "leclerc"] },
  { category: "transportation", keywords: ["ratp", "navigo", "uber", "bolt", "lime", "velib", "g7", "total energies", "blablacar"] },
  { category: "travel", keywords: ["sncf", "air france", "airbnb", "booking", "easyjet", "transavia", "ouigo", "hotel"] },
  { category: "restaurants", keywords: ["starbucks", "restaurant", "bistro", "brasserie", "café", "cafe", "big mamma", "pho", "sushi", "deliveroo", "uber eats", "boulangerie"] },
  { category: "shopping", keywords: ["zara", "sephora", "amazon", "fnac", "uniqlo", "cos", "galeries lafayette", "darty", "decathlon", "ikea"] },
  { category: "health", keywords: ["pharmacie", "doctolib", "dentiste", "médecin", "medecin", "opticien", "mutuelle"] },
  { category: "entertainment", keywords: ["ugc", "mk2", "pathé", "pathe", "musée", "musee", "concert", "théâtre", "theatre", "steam"] },
  { category: "education", keywords: ["udemy", "coursera", "gibert", "librairie", "ece", "school"] },
  { category: "housing", keywords: ["loyer", "foncia", "edf", "engie", "free box", "freebox", "assurance habitation"] },
  { category: "salary", keywords: ["salaire", "salary", "payroll"] },
  { category: "investments", keywords: ["pea", "etf", "broker", "trade republic"] },
];

export interface CategorizationResult {
  category: CategoryId;
  matchedKeyword: string | null;
}

export function normalizeMerchant(merchant: string): string {
  return merchant.trim().toLowerCase().replace(/\s+/g, " ");
}

export function categorizeMerchant(merchant: string): CategorizationResult {
  const normalized = normalizeMerchant(merchant);
  for (const rule of RULES) {
    const keyword = rule.keywords.find((candidate) => normalized.includes(candidate));
    if (keyword) return { category: rule.category, matchedKeyword: keyword };
  }
  return { category: "other", matchedKeyword: null };
}
