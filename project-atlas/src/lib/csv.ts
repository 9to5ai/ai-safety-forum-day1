import { AssetClassSchema, type Allocation, type AssetClass } from "@/lib/types";

export interface PortfolioCsvRow {
  label: string;
  assetClass: AssetClass;
  value: number;
}

export interface PortfolioCsvPreview {
  rows: PortfolioCsvRow[];
  total: number;
  allocation: Allocation;
}

const MAX_BYTES = 256 * 1024;

export function parsePortfolioCsv(input: string): PortfolioCsvPreview {
  if (new TextEncoder().encode(input).byteLength > MAX_BYTES) {
    throw new Error("CSV files must be 256 KB or smaller.");
  }
  if (input.includes("\uFFFD") || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(input)) {
    throw new Error("CSV must be valid UTF-8 text without control characters.");
  }
  const lines = input.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (lines.length - 1 > 500) throw new Error("CSV files may contain at most 500 data rows.");
  const header = lines.shift()?.split(",").map((value) => value.trim());
  if (header?.join(",") !== "label,assetClass,value") {
    throw new Error("Use the header: label,assetClass,value.");
  }
  const rows = lines.map((line, index) => {
    const columns = line.split(",").map((value) => value.trim());
    if (columns.length !== 3) throw new Error(`Row ${index + 2} must have three columns.`);
    const [label, assetClass, rawValue] = columns;
    if (!label || label.length > 120) throw new Error(`Row ${index + 2} labels must be 1–120 characters.`);
    const parsedAssetClass = AssetClassSchema.safeParse(assetClass);
    if (!parsedAssetClass.success) {
      throw new Error(`Row ${index + 2} assetClass must be cash, equities, or bonds.`);
    }
    const value = Number(rawValue);
    if (!Number.isFinite(value) || value <= 0) throw new Error(`Row ${index + 2} value must be a positive number.`);
    return { label, assetClass: parsedAssetClass.data, value };
  });
  if (!rows.length) throw new Error("Add at least one portfolio row.");
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const totals = { cash: 0, equities: 0, bonds: 0 };
  rows.forEach((row) => { totals[row.assetClass] += row.value; });
  return {
    rows,
    total,
    allocation: {
      cash: totals.cash / total,
      equities: totals.equities / total,
      bonds: totals.bonds / total,
    },
  };
}
