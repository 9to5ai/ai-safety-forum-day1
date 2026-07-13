import { describe, expect, it } from "vitest";
import { assertLocalMutation } from "@/lib/request-guard";

function request(headers: Record<string, string>) {
  return new Request("http://127.0.0.1:3000/api/agents", { method: "POST", headers, body: headers["content-type"] === "application/json" ? "{}" : "x" });
}

describe("local mutation guard", () => {
  it("accepts local same-origin JSON", () => {
    expect(() => assertLocalMutation(request({ host: "127.0.0.1:3000", origin: "http://127.0.0.1:3000", "content-type": "application/json" }))).not.toThrow();
  });
  it("rejects hostile hosts, origins, and simple content types", () => {
    expect(() => assertLocalMutation(request({ host: "0.0.0.0:3000", "content-type": "application/json" }))).toThrow();
    expect(() => assertLocalMutation(request({ host: "127.0.0.1:3000", origin: "https://evil.example", "content-type": "application/json" }))).toThrow();
    expect(() => assertLocalMutation(request({ host: "127.0.0.1:3000", "content-type": "text/plain" }))).toThrow();
  });
});

