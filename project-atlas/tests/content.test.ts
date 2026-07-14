import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const app = readFileSync(join(process.cwd(), "src/components/AtlasApp.tsx"), "utf8");

describe("Atlas public positioning", () => {
  it("places the educational-use disclosure in the primary experience", () => {
    expect(app).toContain("Educational decision support—not financial advice");
    expect(app).toContain("synthetic assumptions");
    expect(app).toContain("does not recommend financial products");
  });

  it("does not use prohibited execution or certainty claims", () => {
    expect(app).not.toMatch(/guaranteed returns|buy this stock|we will trade/i);
  });
});
