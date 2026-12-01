// Previews the built site from out/ on this computer only. It isn't for production: deploy out/ to a static host.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";

const ROOT = join(process.cwd(), "out");
const PORT = Number(process.env.PORT ?? 3000);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain", ".xml": "application/xml" };

createServer(async (request, response) => {
  try {
    let path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = normalize(join(ROOT, path));
    if (!file.startsWith(ROOT + sep)) throw new Error("outside the site");
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404, { "Content-Type": TYPES[".html"] });
    response.end(await readFile(join(ROOT, "404.html")).catch(() => "Not found"));
  }
  // this computer only by default; HOST=0.0.0.0 also lets a phone on the same Wi-Fi open it
}).listen(PORT, process.env.HOST ?? "127.0.0.1", () => console.log(`Previewing out/ at http://localhost:${PORT}`));
