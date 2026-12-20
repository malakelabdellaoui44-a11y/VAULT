import { describe, expect, it } from "vitest";
import { csvToTransactions, parseCsv, transactionsToCsv } from "./csv";
import { generateDemoDataset } from "./data/seed";

describe("csv", () => {
  const { accounts, transactions } = generateDemoDataset();

  it("parses quoted fields", () => {
    expect(parseCsv('a,"b, c","d ""e"""\n1,2,3')).toEqual([["a", "b, c", 'd "e"'], ["1", "2", "3"]]);
  });

  it("round-trips exported transactions", () => {
    const sample = transactions.filter((t) => t.kind !== "transfer").slice(0, 30);
    const result = csvToTransactions(transactionsToCsv(sample, accounts), accounts[0].id, accounts);
    expect(result.errors).toEqual([]);
    expect(result.transactions.map((t) => [t.date, t.merchant, t.amount, t.category])).toEqual(sample.map((t) => [t.date, t.merchant, t.amount, t.category]));
  });

  it("reports invalid lines and auto-categorises", () => {
    const result = csvToTransactions("date,merchant,amount\n2026-01-02,Monoprix,-12.40\nbad,Uber,-3\n2026-01-03,,4", "acc", accounts);
    expect(result.transactions).toHaveLength(1);
    expect(result.transactions[0]).toMatchObject({ category: "groceries", amount: -1240, kind: "expense" });
    expect(result.errors).toHaveLength(2);
  });
});
