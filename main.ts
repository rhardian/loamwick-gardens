// Hand-in runner for Loamwick Gardens (Node 22, standard library only).
// Copies static game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (or /output)
// and emits deterministic dossier.json via the vendored makefun-game library.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryClean(src: string, dest: string): void {
  if (existsSync(dest)) {
    rmSync(dest, { recursive: true, force: true });
  }
  mkdirSync(dest, { recursive: true });
  if (!existsSync(src)) return;
  cpSync(src, dest, { recursive: true });
}

function summarizeDirectory(dir: string): { files: number; bytes: number } {
  if (!existsSync(dir)) return { files: 0, bytes: 0 };
  let files = 0;
  let bytes = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const fullPath = join(current, entry.name);
      const stat = lstatSync(fullPath);
      if (stat.isDirectory()) {
        stack.push(fullPath);
      } else if (stat.isFile()) {
        files += 1;
        bytes += stat.size;
      }
    }
  }
  return { files, bytes };
}

function runHandIn(): void {
  mkdirSync(outputDir, { recursive: true });
  copyDirectoryClean(join(repoRoot, 'game'), join(outputDir, 'game'));
  copyDirectoryClean(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

  try {
    const dossierBytes = buildDossier(outputDir, DOSSIER_CAPS);
    writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
  } catch (err) {
    if (err instanceof DossierError) {
      const gameStats = summarizeDirectory(join(outputDir, 'game'));
      const shotStats = summarizeDirectory(join(outputDir, 'screenshots'));
      console.error(
        `Loamwick Gardens hand-in refused (${err.limit ?? 'validation'}): ${err.message}`,
      );
      console.error(
        `  game/: ${gameStats.files} files (${gameStats.bytes} bytes); screenshots/: ${shotStats.files} files (${shotStats.bytes} bytes)`,
      );
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

runHandIn();
