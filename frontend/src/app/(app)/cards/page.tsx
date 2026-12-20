import type { Metadata } from "next";
import { RoadmapPage } from "@/components/shell/RoadmapPage";

export const metadata: Metadata = { title: "Cards" };

export default function Page() {
  return (
    <RoadmapPage
      title="Cards"
      phase={3}
      summary={'Three simulated cards — Obsidian, Champagne and Forest — that can be frozen, limited and customised. They never process real payments.'}
      features={[
        "3D card carousel with depth and perspective",
        "Freeze, spending limits and online-payment toggles",
        "Transactions per card",
      ]}
    />
  );
}
