export class RequestGuardError extends Error {
  readonly status = 403;
}

function localHostname(value: string) {
  const hostname = value.replace(/^https?:\/\//, "").split(":")[0].toLowerCase();
  return hostname === "127.0.0.1" || hostname === "localhost" || hostname === "[::1]";
}

export function assertLocalMutation(request: Request) {
  const host = request.headers.get("host") || "";
  if (!localHostname(host)) throw new RequestGuardError("AAP local API requires a loopback Host");
  const origin = request.headers.get("origin");
  if (origin && !localHostname(origin)) throw new RequestGuardError("Cross-origin mutation rejected");
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") throw new RequestGuardError("JSON content type required");
}

