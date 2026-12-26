import { createServer } from "node:http";
import { createReadStream, existsSync } from "node:fs";
import { stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, sep, extname } from "node:path";
import { execFile } from "node:child_process";
const root = fileURLToPath(new URL("../dist/", import.meta.url)),
  base = resolve(root);
if (!existsSync(resolve(base, "index.html"))) {
  console.error("Missing dist/index.html. Run npm ci and npm run build.");
  process.exit(1);
}
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".md": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};
const server = createServer(async (req, res) => {
  try {
    if (!["GET", "HEAD"].includes(req.method)) {
      res.writeHead(405).end();
      return;
    }
    const path = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    const target = resolve(base, "." + (path === "/" ? "/index.html" : path));
    if (!target.startsWith(base + sep)) {
      res.writeHead(403).end();
      return;
    }
    const info = await stat(target);
    if (!info.isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      "Content-Type": types[extname(target)] || "application/octet-stream",
      "Content-Length": info.size,
      "X-Content-Type-Options": "nosniff",
    });
    if (req.method === "HEAD") res.end();
    else
      createReadStream(target)
        .on("error", () => res.destroy())
        .pipe(res);
  } catch {
    res.writeHead(404).end();
  }
});
const launch = (url) => {
  console.log("Civilization Time Machine  " + url);
  if (process.argv.includes("--open") && process.platform === "win32")
    execFile("rundll32.exe", ["url.dll,FileProtocolHandler", url]);
};
let port = Number(process.env.ATLAS_PORT || 4173);
server.on("error", async (e) => {
  if (e.code === "EADDRINUSE") {
    try {
      const r = await fetch("http://127.0.0.1:" + port + "/index.html");
      if ((await r.text()).includes("<title>文明长河")) {
        launch("http://127.0.0.1:" + port + "/");
        return;
      }
    } catch {}
    port++;
    server.listen(port, "127.0.0.1");
  } else {
    console.error(e.message);
    process.exitCode = 1;
  }
});
server.on("listening", () => launch("http://127.0.0.1:" + port + "/"));
server.listen(port, "127.0.0.1");
