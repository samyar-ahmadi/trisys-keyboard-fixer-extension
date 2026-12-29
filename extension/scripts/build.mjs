import { mkdir, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { build as viteBuild } from 'vite';
import { build as esbuild } from 'esbuild';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');

// Clear the output folder file by file. Windows may keep the folder handle
// busy (for example when a static server serves dist/), so do not require
// removing dist/ itself.
async function cleanDist(dir) {
  await mkdir(dir, { recursive: true });
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    await rm(resolve(dir, entry.name), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}
await cleanDist(dist);

// 1) Popup and options pages (public/ is copied to dist/).
await viteBuild({
  root,
  configFile: false,
  base: '/',
  logLevel: 'info',
  publicDir: resolve(root, 'public'),
  build: {
    outDir: dist,
    emptyOutDir: false,
    rollupOptions: {
      input: {
        popup: resolve(root, 'popup.html'),
        options: resolve(root, 'options.html'),
      },
    },
  },
});

// 2) Content script (classic script) and service worker (ES module).
//    Fixed file names so manifest.json can point to them.
const shared = {
  bundle: true,
  minify: true,
  sourcemap: false,
  target: ['chrome102'],
  alias: {
    '@keyboard-fixer/core': resolve(root, '..', 'packages', 'keyboard-core', 'src', 'index.ts'),
  },
  logLevel: 'info',
};

await esbuild({
  ...shared,
  entryPoints: [resolve(root, 'src', 'content.ts')],
  outfile: resolve(dist, 'content.js'),
  format: 'iife',
});

await esbuild({
  ...shared,
  entryPoints: [resolve(root, 'src', 'background.ts')],
  outfile: resolve(dist, 'background.js'),
  format: 'esm',
});

console.log('Extension built ->', dist);
