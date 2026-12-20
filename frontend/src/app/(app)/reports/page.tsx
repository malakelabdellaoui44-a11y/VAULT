import type { Metadata } from "next";
import { RoadmapPage } from "@/components/shell/RoadmapPage";

export const metadata: Metadata = { title: "Reports" };

export default function Page() {
  return (
    <RoadmapPage
      title="Reports"
      phase={6}
      summary={'Branded monthly PDF and CSV reports generated from your data, clearly marked as demo documents.'}
      features={[
        "Summary, income, expenses and category breakdown",
        "Savings and investment performance",
        "Insights with their explanations",
      ]}
    />
  );
}
