import {
  statSync,
  cpSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import catalog from "../src/data/fonti.json" with { type: "json" };

const archive = {};
const files = [];
const digest = createHash("sha256");
for (const dir of ["DOCUMENTAZIONE", "FONTI"])
  cpSync(dir, "dist/" + dir, { recursive: true });

for (const path of readdirSync("dist", { recursive: true }).sort()) {
  const name = "dist/" + path;
  if (!statSync(name).isFile()) continue;
  const bytes = readFileSync(name);
  if (/^(FONTI|DOCUMENTAZIONE)\//.test(path)) {
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    archive[path] = { sha256, size: bytes.length };
  } else {
    files.push(path);
    digest.update(path).update(bytes);
  }
}
for (const { fonte, sha256 } of catalog)
  if (archive[fonte]?.sha256 !== sha256)
    throw Error("Fonte non integra: " + fonte);
const index = JSON.stringify(archive);
writeFileSync("dist/archivio.json", index);
files.push("archivio.json");
const sw = readFileSync("scripts/sw.js", "utf8");
const hash = digest.update(index).update(sw).digest("hex").slice(0, 16);
writeFileSync(
  "dist/sw.js",
  `const version="${hash}", files=${JSON.stringify(files)}, archive=${index};\n` +
    sw,
);
console.log(
  files.length +
    " risorse offline · " +
    hash +
    " · " +
    Object.keys(archive).length +
    " documenti facoltativi",
);
