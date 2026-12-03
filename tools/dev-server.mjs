// Local preview server: serves the static site and runs api/contact.js at /api/contact,
// the same way Vercel does. Reads settings from .env.local.
// Run:  node tools/dev-server.mjs   (then open http://localhost:5510)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 5510);

// load .env.local (KEY=value lines) without overriding real environment variables
const envFile = join(ROOT, ".env.local");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const { default: contact } = await import("../api/contact.js");

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml",
};

const readBody = (req) =>
  new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => { data += c; if (data.length > 100_000) req.destroy(); });
    req.on("end", () => resolve(data));
  });

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/contact") {
    const raw = await readBody(req);
    const type = req.headers["content-type"] || "";
    try {
      req.body = type.includes("application/json") ? JSON.parse(raw || "{}")
        : Object.fromEntries(new URLSearchParams(raw));
    } catch { req.body = {}; }
    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (obj) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(obj)); };
    return contact(req, res);
  }

  let path = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, "");
  if (!path || path.endsWith("/") || path.endsWith("\\")) path = join(path, "index.html");
  const file = join(ROOT, path);
  if (!file.startsWith(ROOT) || /(^|[/\\])\.|^(api|tools|node_modules)([/\\]|$)/.test(path)) {
    res.statusCode = 404; return res.end("Not found");
  }
  try {
    const data = await readFile(file);
    res.setHeader("Content-Type", TYPES[extname(file).toLowerCase()] || "application/octet-stream");
    res.end(data);
  } catch {
    res.statusCode = 404; res.end("Not found");
  }
});

// if the port is taken (for example the preview the Claude app runs), use the next free one
let port = PORT;
server.on("error", (err) => {
  if (err.code === "EADDRINUSE" && port < PORT + 10) {
    console.log(`Port ${port} is already in use, trying ${port + 1}...`);
    server.listen(++port);
  } else {
    console.error(err.code === "EADDRINUSE" ? `Ports ${PORT}-${port} are all in use.` : err.message);
    process.exit(1);
  }
});
server.on("listening", () => console.log(`Mag Consultant preview: http://localhost:${port}`));
server.listen(port);
