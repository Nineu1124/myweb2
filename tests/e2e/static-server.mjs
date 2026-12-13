import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

const host = process.env.HOST ?? "127.0.0.1";
const port = Number(process.env.PORT ?? 3000);
const root = resolve(process.cwd(), "out");
const rootPrefix = root.endsWith(sep) ? root : root + sep;

const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"],
  [".webp", "image/webp"],
  [".woff2", "font/woff2"],
  [".xml", "application/xml; charset=utf-8"],
]);

async function existingFile(candidate) {
  const absolute = resolve(candidate);
  if (absolute !== root && !absolute.startsWith(rootPrefix)) return null;
  try {
    return (await stat(absolute)).isFile() ? absolute : null;
  } catch {
    return null;
  }
}

async function resolveRequestPath(requestUrl) {
  const url = new URL(requestUrl ?? "/", `http://${host}:${port}`);
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return null;
  }

  const relative = pathname.replace(/^\/+/, "");
  const candidates = pathname.endsWith("/")
    ? [resolve(root, relative, "index.html")]
    : [
        resolve(root, relative),
        resolve(root, relative, "index.html"),
        resolve(root, `${relative}.html`),
      ];

  for (const candidate of candidates) {
    const file = await existingFile(candidate);
    if (file) return file;
  }
  return null;
}

const server = createServer(async (request, response) => {
  const requested = await resolveRequestPath(request.url);
  const file = requested ?? (await existingFile(resolve(root, "404.html")));

  if (!file) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const statusCode = requested ? 200 : 404;
  // Keep HTML fresh across builds. Shared, hashed Next chunks can be reused
  // across pages, and the full font is identical on every route.
  const cacheControl = file.startsWith(resolve(root, "_next/static") + sep)
    ? "public, max-age=31536000, immutable"
    : file === resolve(root, "fonts/zpix.woff2")
      ? "public, max-age=3600"
      : "no-store";
  const headers = {
    "cache-control": cacheControl,
    "content-type":
      contentTypes.get(extname(file).toLowerCase()) ??
      "application/octet-stream",
  };
  response.writeHead(statusCode, headers);
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  createReadStream(file).pipe(response);
});

server.listen(port, host, () => {
  console.log(`static export ready at http://${host}:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

if (typeof process.on === "function") {
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

export { server };
