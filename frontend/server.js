import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const PORT = Number(process.env.PORT || 3000);
const API_BASE = process.env.API_BASE || "http://localhost:5000";
const PUBLIC_DIR = join(process.cwd(), "public");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function sendJson(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

async function proxyApi(request, response) {
  const target = new URL(request.url.replace(/^\/api/, ""), API_BASE);
  const headers = { ...request.headers };
  delete headers.host;

  try {
    const apiResponse = await fetch(target, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : request,
      duplex: "half"
    });

    const body = await apiResponse.arrayBuffer();
    response.writeHead(apiResponse.status, {
      "Content-Type": apiResponse.headers.get("content-type") || "application/json; charset=utf-8"
    });
    response.end(Buffer.from(body));
  } catch (error) {
    sendJson(response, 502, {
      message: "Nao foi possivel conectar na API Flask.",
      detail: error.message
    });
  }
}

async function serveStatic(request, response) {
  const url = new URL(request.url, `http://localhost:${PORT}`);
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const safePath = normalize(decodeURIComponent(requestedPath)).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(PUBLIC_DIR, safePath);

  try {
    const file = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream"
    });
    response.end(file);
  } catch {
    const fallback = await readFile(join(PUBLIC_DIR, "index.html"));
    response.writeHead(200, { "Content-Type": mimeTypes[".html"] });
    response.end(fallback);
  }
}

createServer((request, response) => {
  if (request.url.startsWith("/api/")) {
    proxyApi(request, response);
    return;
  }

  serveStatic(request, response);
}).listen(PORT, () => {
  console.log(`Front rodando em http://localhost:${PORT}`);
  console.log(`Proxy apontando para ${API_BASE}`);
});
