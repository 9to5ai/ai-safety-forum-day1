import { createHash } from "node:crypto";

function normalize(value: unknown): unknown {
  if (value === undefined) throw new TypeError("undefined is not canonical JSON");
  if (typeof value === "number" && !Number.isFinite(value)) {
    throw new TypeError("numbers must be finite");
  }
  if (value === null || typeof value === "string" || typeof value === "boolean" || typeof value === "number") return value;
  if (Array.isArray(value)) return value.map(normalize);
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, normalize(item)]),
    );
  }
  throw new TypeError(`${typeof value} is not canonical JSON`);
}

export function canonicalJson(value: unknown) {
  return JSON.stringify(normalize(value));
}

export function evidenceHash(value: unknown) {
  return createHash("sha256").update(canonicalJson(value)).digest("hex");
}

