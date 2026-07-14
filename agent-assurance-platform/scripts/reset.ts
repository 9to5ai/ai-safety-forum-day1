import fs from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
fs.mkdirSync(dataDir, { recursive: true });
for (const suffix of ["", "-shm", "-wal"]) fs.rmSync(path.join(dataDir, `aap.db${suffix}`), { force: true });
console.log("AAP local demo state reset; deterministic seed will load on first request.");

