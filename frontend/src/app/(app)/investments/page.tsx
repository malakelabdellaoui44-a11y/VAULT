import type { Metadata } from "next";
import { RoadmapPage } from "@/components/shell/RoadmapPage";

export const metadata: Metadata = { title: "Investments" };

export default function Page() {
  return (
    <RoadmapPage
      title="Investments"
      phase={4}
      summary={'A simulated portfolio valued from a configurable market-data API, falling back to a clearly labelled simulated dataset.'}
      features={[
        "Allocation, unrealised P&L and average purchase price",
        "Simulated buy and sell orders",
        "Watchlist and diversification analysis",
        "Live, delayed and simulated prices always labelled",
      ]}
    />
  );
}
