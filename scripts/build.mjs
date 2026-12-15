import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(s, d);
    } else {
      await fs.copyFile(s, d);
    }
  }
}

async function build() {
  await fs.rm(DIST, { recursive: true, force: true });
  await fs.mkdir(DIST, { recursive: true });

  await fs.copyFile(path.join(ROOT, 'index.html'), path.join(DIST, 'index.html'));
  await fs.copyFile(path.join(ROOT, 'metadata.json'), path.join(DIST, 'metadata.json'));
  await copyDir(path.join(ROOT, 'css'), path.join(DIST, 'css'));
  await copyDir(path.join(ROOT, 'js'), path.join(DIST, 'js'));
  await copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));

  console.log('Pure HTML/CSS/JS build complete -> dist/');
}

build().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
