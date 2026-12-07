// The Saltglass Beacon — make.fun "Make the best point and click game" entry (Node 22, stdlib only).
// Copies game/ and screenshots/ to /output (or MAKEFUN_OUTPUT_DIR locally) and writes /output/dossier.json
// using the unchanged kit library vendor/makefun-game.ts.
//
// Local verification:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  closeSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(formatRefusalReport(outputDir, 'game', caps, err));
  process.exitCode = 1;
}

function collectDossierRefusals(dir: string, root: 'game' | 'app', limits: DossierCaps): string[] {
  const issues: string[] = [];
  const fmt = (value: number): string => value.toLocaleString('en-US');
  const getCap = (key: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined =>
    (limits as unknown as Record<string, number | undefined>)[`${root}_${key}`];
  const isDir = (target: string): boolean => {
    try {
      return lstatSync(target).isDirectory();
    } catch {
      return false;
    }
  };
  const listDir = (target: string, label: string) => {
    try {
      return readdirSync(target, { withFileTypes: true });
    } catch {
      issues.push(`dossier: ${label} cannot be read`);
      return [];
    }
  };

  const treeDir = join(dir, root);
  const maxEntries = getCap('max_files') ?? Infinity;
  const maxTreeBytes = getCap('max_bytes') ?? Infinity;
  const maxPathBytes = getCap('path_max_bytes') ?? GAME_PATH_MAX_BYTES;

  if (!isDir(treeDir)) {
    issues.push(`dossier: ${root}/ is missing or not a directory`);
  } else {
    const files: { path: string; bytes: number }[] = [];
    const directories: string[] = [];
    const longPaths: string[] = [];
    const byTop = new Map<string, number>();
    let count = 0;
    const stack = [''];

    while (stack.length > 0) {
      const rel = stack.pop()!;
      const curPath = rel === '' ? treeDir : join(treeDir, rel);
      const curLabel = rel === '' ? `${root}/` : `${root}/${rel}/`;
      for (const entry of listDir(curPath, curLabel)) {
        const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
        const pathBytes = Buffer.byteLength(relPath);
        if (pathBytes > maxPathBytes) {
          longPaths.push(`dossier cap: ${root}/${relPath} is ${fmt(pathBytes)} bytes (max ${fmt(maxPathBytes)})`);
        }
        count++;
        const top = relPath.split('/')[0]!;
        const st = lstatSync(join(treeDir, relPath));
        if (st.isDirectory()) {
          directories.push(relPath);
          stack.push(relPath);
        } else if (st.isFile()) {
          files.push({ path: relPath, bytes: st.size });
        } else {
          issues.push(`dossier: ${root}/${relPath} must be a regular file or directory`);
        }
        if (rel !== '') byTop.set(top, (byTop.get(top) ?? 0) + 1);
      }
    }

    issues.push(...longPaths.slice(0, 5));
    if (longPaths.length > 5) {
      issues.push(`dossier cap: ... and ${fmt(longPaths.length - 5)} more paths over ${fmt(maxPathBytes)} bytes`);
    }
    if (count > maxEntries) {
      const busiest = [...byTop]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([top, n]) => `${root}/${top}/ (${fmt(n)})`);
      issues.push(
        `dossier cap: ${root}/ has ${fmt(count)} entries (max ${fmt(maxEntries)})${busiest.length ? `; top: ${busiest.join(', ')}` : ''}`,
      );
    }
    const totalBytes = files.reduce((acc, f) => acc + f.bytes, 0);
    if (totalBytes > maxTreeBytes) {
      const largest = [...files]
        .sort((a, b) => b.bytes - a.bytes)
        .slice(0, 3)
        .map((f) => `${root}/${f.path} (${fmt(f.bytes)} bytes)`);
      issues.push(`dossier cap: ${root}/ totals ${fmt(totalBytes)} bytes (max ${fmt(maxTreeBytes)}); largest: ${largest.join(', ')}`);
    }
    const indexEntry = files.find((f) => f.path === 'index.html');
    if (directories.includes('index.html')) {
      issues.push(`dossier: ${root}/index.html is a directory`);
    } else if (!indexEntry) {
      issues.push(`dossier: ${root}/index.html is missing`);
    } else if (indexEntry.bytes > INDEX_HTML_MAX_BYTES) {
      issues.push(`dossier cap: ${root}/index.html is ${fmt(indexEntry.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(limits.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(limits.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);

  if (!isDir(shotsDir)) {
    issues.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const names = listDir(shotsDir, 'screenshots/')
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (names.length === 0) issues.push('dossier: screenshots/ contains no images');
    if (names.length > maxShots) issues.push(`dossier cap: screenshots/ has ${fmt(names.length)} files (max ${fmt(maxShots)})`);
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of names) {
      const full = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        issues.push(`dossier: screenshots/${name} has an invalid filename`);
      }
      const bytes = lstatSync(full).size;
      if (bytes > maxShotBytes) {
        issues.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const head = Buffer.alloc(8);
      const fd = openSync(full, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isPng = head.equals(pngSig);
      const isJpg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpg) {
        issues.push(`dossier: screenshots/${name} is neither PNG nor JPEG`);
      }
    }
  }
  return issues;
}

function formatRefusalReport(dir: string, root: 'game' | 'app', limits: DossierCaps, err: Error): string {
  let issues: string[] = [];
  try {
    issues = collectDossierRefusals(dir, root, limits);
  } catch {
    // Fall back to the original DossierError message.
  }
  if (issues.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written (${issues.length} ${issues.length === 1 ? 'issue' : 'issues'}):`,
    ...issues.map((line) => `  ${line}`),
    `(first refusal: ${err.message})`,
  ].join('\n');
}
