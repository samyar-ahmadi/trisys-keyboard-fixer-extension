import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const manifest = JSON.parse(readFileSync(join(root, 'public', 'manifest.json'), 'utf8'));
const storeDir = join(root, 'store');
const out = join(storeDir, `keyboard-fixer-v${manifest.version}.zip`);

if (!existsSync(join(dist, 'manifest.json'))) {
  console.error('dist/ is missing. Run "npm run build" first.');
  process.exit(1);
}
mkdirSync(storeDir, { recursive: true });
if (existsSync(out)) rmSync(out);

if (process.platform === 'win32') {
  execFileSync('powershell.exe', [
    '-NoProfile',
    '-Command',
    `Compress-Archive -Path '${dist}\\*' -DestinationPath '${out}' -Force`,
  ]);
} else {
  execFileSync('zip', ['-r', out, '.'], { cwd: dist });
}
console.log('Store zip ->', out);
