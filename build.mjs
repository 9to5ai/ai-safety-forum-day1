import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });

await cp("index.html", "dist/index.html");
await cp("src/styles.css", "dist/styles.css");

if (existsSync("public/images")) {
  await cp("public/images", "dist/images", { recursive: true });
}
