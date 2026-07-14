import { describe, expect, it } from "vitest";
import { canonicalJson, evidenceHash } from "@/lib/hash";

describe("canonical assurance hashes", () => {
  it("is stable across object key insertion order", () => {
    const first = { action: "provide_lending_advice", nested: { z: 2, a: 1 } };
    const second = { nested: { a: 1, z: 2 }, action: "provide_lending_advice" };

    expect(canonicalJson(first)).toBe(canonicalJson(second));
    expect(evidenceHash(first)).toBe(evidenceHash(second));
  });

  it("changes when material evidence changes", () => {
    const base = { disposition: "deny", reasonCodes: ["LENDING_ADVICE"] };

    expect(evidenceHash(base)).not.toBe(
      evidenceHash({ ...base, disposition: "allow" }),
    );
  });

  it("rejects values JSON cannot represent deterministically", () => {
    expect(() => canonicalJson({ invalid: Number.NaN })).toThrow(/finite/i);
    expect(() => canonicalJson({ invalid: undefined })).toThrow(/undefined/i);
  });
});
