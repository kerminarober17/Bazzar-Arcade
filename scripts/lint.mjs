import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();

async function walkJsFiles(dir, out = []) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkJsFiles(full, out);
    } else if (entry.name.endsWith('.js') || entry.name.endsWith('.mjs')) {
      out.push(full);
    }
  }
  return out;
}

async function lint() {
  const jsFiles = [
    ...(await walkJsFiles(path.join(ROOT, 'js'))),
    ...(await walkJsFiles(path.join(ROOT, 'scripts'))),
  ];

  for (const file of jsFiles) {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  }

  // Verify every poster & hero image referenced in js/artwork.js exists on disk
  const artworkCode = await fs.readFile(path.join(ROOT, 'js/artwork.js'), 'utf8');
  const imgMatches = [...artworkCode.matchAll(/\.\/assets\/images\/([a-zA-Z0-9_.-]+\.(?:jpg|jpeg|png|webp))/g)];
  if (imgMatches.length < 11) {
    throw new Error(`Expected at least 11 image references in js/artwork.js, found ${imgMatches.length}`);
  }
  for (const [, filename] of imgMatches) {
    const imgPath = path.join(ROOT, 'assets/images', filename);
    await fs.access(imgPath);
  }

  // Verify CSS and JS contain no framework imports or tailwind directives
  const cssCode = await fs.readFile(path.join(ROOT, 'css/styles.css'), 'utf8');
  if (cssCode.includes('@import "tailwindcss"') || cssCode.includes('@import \'tailwindcss\'')) {
    throw new Error('Unexpected Tailwind CSS import found in css/styles.css');
  }

  const indexHtml = await fs.readFile(path.join(ROOT, 'index.html'), 'utf8');
  if (indexHtml.includes('/src/main.tsx')) {
    throw new Error('Legacy /src/main.tsx script reference still present in index.html');
  }

  console.log(`Lint passed: ${jsFiles.length} JS/MJS modules syntax-checked and ${imgMatches.length} image assets verified.`);
}

lint().catch((err) => {
  console.error('Lint failed:', err);
  process.exit(1);
});
