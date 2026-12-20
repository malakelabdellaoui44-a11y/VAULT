import type { Metadata } from "next";
import { RoadmapPage } from "@/components/shell/RoadmapPage";

export const metadata: Metadata = { title: "Analytics" };

export default function Page() {
  return (
    <RoadmapPage
      title="Analytics"
      phase={3}
      summary={'Interactive charts wired to the same transaction data as the dashboard, with custom ranges and period comparison.'}
      features={[
        "Income vs expenses and monthly cash flow",
        "Daily spending heatmap and weekday patterns",
        "Sankey diagram of where each month’s income goes",
        "Compare any two periods side by side",
      ]}
    />
  );
}
