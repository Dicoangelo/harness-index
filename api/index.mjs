import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequestHandler } from '../src/api.mjs';
import { MemoryStore } from '../src/store.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundlePath = path.join(rootDir, 'dist', 'bundle.json');
const distApiDir = path.join(rootDir, 'dist', 'api', 'v1');
const staticDir = path.join(rootDir, 'dist', 'web');

let cachedHandler = null;

function getHandler() {
  if (!cachedHandler) {
    const store = MemoryStore.fromFile(bundlePath);
    cachedHandler = createRequestHandler(store, { distApiDir, staticDir });
  }
  return cachedHandler;
}

export default function handler(req, res) {
  return getHandler()(req, res);
}
