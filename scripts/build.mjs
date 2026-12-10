import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const ROOT_FILES = [
  'index.html',
  'discipline.html',
  'issues.html',
  'manifest.json',
  'discipline-manifest.json',
  'sw.js',
  'discipline-sw.js',
];

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

for (const file of ROOT_FILES) {
  const src = path.join(rootDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(distDir, file));
  }
}

const assetsSrc = path.join(rootDir, 'assets');
if (fs.existsSync(assetsSrc)) {
  fs.cpSync(assetsSrc, path.join(distDir, 'assets'), { recursive: true, force: true });
}

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('Build failed: dist/index.html was not generated.');
}

console.log('Static site build complete -> dist/');
