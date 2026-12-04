import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const sourceDir = path.join(rootDir, 'node_modules', 'pyodide');
const targetDir = path.join(rootDir, 'public', 'pyodide');

// Copy python_stdlib.zip as python_stdlib.pystdlib so Windows download managers (e.g. IDM)
// do not intercept `.zip` or `.bin` XHR/fetch requests and prompt the user to download the file.
const FILE_MAPPINGS = [
  { src: 'pyodide.asm.mjs', dest: 'pyodide.asm.mjs' },
  { src: 'pyodide.asm.wasm', dest: 'pyodide.asm.wasm' },
  { src: 'pyodide.mjs', dest: 'pyodide.mjs' },
  { src: 'pyodide-lock.json', dest: 'pyodide-lock.json' },
  { src: 'python_stdlib.zip', dest: 'python_stdlib.pystdlib' },
];

if (!fs.existsSync(sourceDir)) {
  console.warn('[sync-pyodide] node_modules/pyodide not found, skipping copy.');
  process.exit(0);
}

fs.mkdirSync(targetDir, { recursive: true });

// Remove legacy .zip / .bin copies if present so they are never served or requested.
for (const legacyName of ['python_stdlib.zip', 'python_stdlib.bin']) {
  const legacyPath = path.join(targetDir, legacyName);
  if (fs.existsSync(legacyPath)) {
    fs.unlinkSync(legacyPath);
    console.log(`[sync-pyodide] Removed legacy public/pyodide/${legacyName}`);
  }
}

for (const { src: srcName, dest: destName } of FILE_MAPPINGS) {
  const src = path.join(sourceDir, srcName);
  const dest = path.join(targetDir, destName);
  if (!fs.existsSync(src)) {
    throw new Error(`[sync-pyodide] Missing required Pyodide asset: ${src}`);
  }
  const srcStat = fs.statSync(src);
  const destExists = fs.existsSync(dest);
  const destStat = destExists ? fs.statSync(dest) : null;
  if (!destExists || srcStat.size !== destStat.size) {
    fs.copyFileSync(src, dest);
    console.log(`[sync-pyodide] Copied ${srcName} -> public/pyodide/${destName}`);
  }
}
