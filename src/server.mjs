import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequestHandler } from './api.mjs';
import { MemoryStore, SqliteStore } from './store.mjs';

export function startServer({
  rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  port = Number(process.env.PORT || 4321),
  host = process.env.HOST || '127.0.0.1'
} = {}) {
  const distDir = path.join(rootDir, 'dist');
  const sqlitePath = path.join(distDir, 'harness-index.sqlite');
  const bundlePath = path.join(distDir, 'bundle.json');
  const distApiDir = path.join(distDir, 'api', 'v1');
  const staticDir = path.join(distDir, 'web');

  const store = fs.existsSync(sqlitePath)
    ? SqliteStore.fromFiles(sqlitePath, bundlePath)
    : MemoryStore.fromFile(bundlePath);

  const handler = createRequestHandler(store, { distApiDir, staticDir });
  const server = http.createServer(handler);
  server.requestTimeout = 30_000;
  server.headersTimeout = 15_000;
  server.keepAliveTimeout = 5_000;

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, host, () => {
      const addr = server.address();
      resolve({ server, store, port: typeof addr === 'object' ? addr.port : port, host });
    });
  });
}

function isMainModule() {
  if (!process.argv[1]) return false;
  return fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  startServer()
    .then(({ server, host, port, store }) => {
      console.log(`harness-index listening on http://${host}:${port} (store=${store.kind})`);
      const shutdown = (signal) => {
        console.log(`Received ${signal}, shutting down harness-index cleanly...`);
        server.close(() => {
          store.close();
          process.exit(0);
        });
        setTimeout(() => process.exit(1), 5000).unref();
      };
      process.on('SIGINT', () => shutdown('SIGINT'));
      process.on('SIGTERM', () => shutdown('SIGTERM'));
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
