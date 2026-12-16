import {
  statSync,
  cpSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import catalog from "../src/data/fonti.json" with { type: "json" };

import sources from "../android/sources.json" with { type: "json" };

const android = process.argv.includes("--android");
const archive = {};
const files = [];
const digest = createHash("sha256");
for (const dir of ["DOCUMENTAZIONE", "FONTI"]) {
  if (!android) cpSync(dir, "dist/" + dir, { recursive: true });
  for (const file of readdirSync(dir, { recursive: true }).sort()) {
    const path = dir + "/" + file;
    if (!statSync(path).isFile()) continue;
    const bytes = readFileSync(path);
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    archive[path] = { sha256, size: bytes.length };
  }
}
for (const { fonte, sha256 } of catalog)
  if (archive[fonte]?.sha256 !== sha256)
    throw Error("Fonte non integra: " + fonte);
const index = JSON.stringify(archive);
if (android) {
  if (createHash("sha256").update(index).digest("hex") !== sources.sha256)
    throw Error(
      "Aggiorna il riferimento alle fonti Android e verifica le impronte.",
    );
  writeFileSync("android/build/www/archivio.json", index);
  console.log(
    Object.keys(archive).length + " documenti facoltativi per Android",
  );
  process.exit(0);
}
for (const path of readdirSync("dist", { recursive: true }).sort()) {
  const name = "dist/" + path;
  if (!statSync(name).isFile() || Object.hasOwn(archive, path)) continue;
  files.push(path);
  digest.update(path).update(readFileSync(name));
}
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
