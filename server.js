import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const STARTED_AT = Date.now();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'",
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function sendNotFound(res, method) {
  const body = '404 · Esta página se fue a pensar a otro lado.';
  res.writeHead(404, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(method === 'HEAD' ? undefined : body);
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const method = req.method || 'GET';

    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { ...SECURITY_HEADERS, Allow: 'GET, HEAD' });
      res.end();
      return;
    }

    let url;
    try {
      url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    } catch {
      res.writeHead(400, { ...SECURITY_HEADERS });
      res.end();
      return;
    }

    if (url.pathname === '/healthz') {
      sendJson(res, 200, {
        status: 'ok',
        service: 'enigma-3000',
        uptimeSeconds: Math.round((Date.now() - STARTED_AT) / 1000),
      });
      return;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      res.writeHead(400, { ...SECURITY_HEADERS });
      res.end();
      return;
    }

    if (pathname === '/') pathname = '/index.html';
    if (pathname.includes('\0')) {
      sendNotFound(res, method);
      return;
    }

    const filePath = path.resolve(PUBLIC_DIR, `.${pathname}`);
    const relativeToPublic = path.relative(PUBLIC_DIR, filePath);
    if (relativeToPublic.startsWith('..') || path.isAbsolute(relativeToPublic)) {
      sendNotFound(res, method);
      return;
    }

    try {
      const info = await stat(filePath);
      if (!info.isFile()) {
        sendNotFound(res, method);
        return;
      }

      const body = await readFile(filePath);
      const extension = path.extname(filePath).toLowerCase();
      const isHtml = extension === '.html';
      const isFont = extension === '.woff2';

      res.writeHead(200, {
        ...SECURITY_HEADERS,
        'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
        'Content-Length': body.length,
        'Cache-Control': isHtml
          ? 'no-cache'
          : isFont
            ? 'public, max-age=31536000, immutable'
            : 'public, max-age=3600',
      });
      res.end(method === 'HEAD' ? undefined : body);
    } catch {
      sendNotFound(res, method);
    }
  });
}

const isEntryPoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntryPoint) {
  const server = createServer();
  server.listen(PORT, HOST, () => {
    console.log(`Enigma 3000 escuchando en http://${HOST}:${PORT}`);
  });
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
