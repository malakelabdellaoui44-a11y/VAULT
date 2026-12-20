import type { Metadata } from "next";
import { RoadmapPage } from "@/components/shell/RoadmapPage";

export const metadata: Metadata = { title: "Budgets" };

export default function Page() {
  return (
    <RoadmapPage
      title="Budgets"
      phase={3}
      summary={'Monthly limits per category with live progress, overspending warnings and end-of-month projections. The budget figures on Overview already come from this model.'}
      features={[
        "Proportional block visualisation of every category",
        "Predicted month-end spending from your current pace",
        "Editable allocations and history",
        "Customisable 50/30/20 simulator",
      ]}
    />
  );
}
