// Riproduce il prefisso del sito Pages senza fallback SPA o accesso al checkout.
import { createServer } from "node:http";
import { createReadStream, existsSync } from "node:fs";
import { extname } from "node:path";
createServer((req, res) => {
  const name = new URL(req.url, "http://localhost").pathname;
  if (!name.startsWith("/PINEROLO_AFFITTI/")) {
    res.writeHead(404);
    res.end();
    return;
  }
  const path =
    "dist/" + (name.slice("/PINEROLO_AFFITTI/".length) || "index.html");
  if (!existsSync(path) || path.endsWith("/")) {
    res.writeHead(404);
    res.end();
    return;
  }
  const formats = {
    ".html": "text/html",
    ".js": "application/javascript",
    ".css": "text/css",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".webmanifest": "application/manifest+json",
    ".json": "application/json",
    ".pdf": "application/pdf",
    ".woff2": "font/woff2",
  };
  res.setHeader(
    "Content-Type",
    formats[extname(path)] || "application/octet-stream",
  );
  createReadStream(path).pipe(res);
}).listen(4176, "127.0.0.1");
