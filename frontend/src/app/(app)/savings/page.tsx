import type { Metadata } from "next";
import { RoadmapPage } from "@/components/shell/RoadmapPage";

export const metadata: Metadata = { title: "Savings goals" };

export default function Page() {
  return (
    <RoadmapPage
      title="Savings goals"
      phase={3}
      summary={'Create, edit, archive and complete goals funded from Livret A, with contribution history and a completion calculator.'}
      features={[
        "Goal covers, target dates and contribution history",
        "Interactive contribution → completion-date calculator",
        "A considered celebration when a goal is reached",
      ]}
    />
  );
}
