import type { Metadata } from "next";
import { RoadmapPage } from "@/components/shell/RoadmapPage";

export const metadata: Metadata = { title: "Financial Time Machine" };

export default function Page() {
  return (
    <RoadmapPage
      title="Financial Time Machine"
      phase={4}
      summary={'“Your future, visualised.” A 30-year projection driven by sliders, with conservative, balanced and optimistic scenarios. The compound-interest engine is already written and tested.'}
      features={[
        "Savings, income, expenses, returns, inflation and income growth sliders",
        "Time to €100,000 and €1,000,000",
        "“What if?” scenarios compared side by side and saved",
        "Clear notice that returns are uncertain",
      ]}
    />
  );
}
