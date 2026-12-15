import { cpSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
for (const dir of ["DOCUMENTAZIONE", "FONTI"])
  cpSync(dir, "dist/" + dir, { recursive: true });
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile())
  .map((d) => d.parentPath.slice(5) + "/" + d.name)
  .map((p) => p.replace(/^\//, ""))
  .sort();
const digest = createHash("sha256");
for (const p of files) digest.update(p).update(readFileSync("dist/" + p));
const sw = readFileSync("scripts/sw.js", "utf8");
const hash = digest.update(sw).digest("hex").slice(0, 16);
writeFileSync(
  "dist/sw.js",
  'const version="' + hash + '", files=' + JSON.stringify(files) + ";\n" + sw,
);
console.log(files.length + " risorse offline · " + hash);
