import { describe, expect, it } from "vitest";
import { parsePortfolioCsv } from "@/lib/csv";

describe("portfolio CSV preview", () => {
  it("maps supported rows without changing portfolio state", () => {
    const preview = parsePortfolioCsv("label,assetClass,value\nSavings,cash,50000\nIndex ETF,equities,220000");
    expect(preview.total).toBe(270000);
    expect(preview.rows).toHaveLength(2);
    expect(preview.allocation.equities).toBeCloseTo(220000 / 270000);
  });

  it("rejects malformed, oversized, and overlong input", () => {
    expect(() => parsePortfolioCsv("name,type,amount\nA,cash,2")).toThrow(/header/i);
    expect(() => parsePortfolioCsv(`label,assetClass,value\n${"x".repeat(121)},cash,2`)).toThrow(/120/);
    expect(() => parsePortfolioCsv(`label,assetClass,value\n${"A,cash,1\n".repeat(501)}`)).toThrow(/500/);
    expect(() => parsePortfolioCsv("x".repeat(256 * 1024 + 1))).toThrow(/256/);
  });

  it("rejects unsupported classes and unsafe values", () => {
    expect(() => parsePortfolioCsv("label,assetClass,value\nCrypto,crypto,2")).toThrow(/cash, equities, or bonds/i);
    expect(() => parsePortfolioCsv("label,assetClass,value\nCash,cash,-2")).toThrow(/positive/i);
    expect(() => parsePortfolioCsv("label,assetClass,value\nCash,cash,NaN")).toThrow(/positive/i);
    expect(() => parsePortfolioCsv("label,assetClass,value\nBad\uFFFD,cash,2")).toThrow(/UTF-8/i);
    expect(() => parsePortfolioCsv("label,assetClass,value\nBad\u0000,cash,2")).toThrow(/control/i);
  });
});
