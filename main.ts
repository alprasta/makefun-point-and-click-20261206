// The Clockmaker's Last Key — entrypoint for make.fun's best point and click game.
// Node 22, standard library only, no network, no dependencies.
//
// What it does: copies this repository's game/ (the playable static files)
// and screenshots/ (the maker's own renders of the game) into the output
// directory, then writes /output/dossier.json with buildDossier from the
// vendored make.fun library, so the judge can read the game from one file.
//
// Run it locally the same way the grader runs it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The scorer's own caps for this bounty (reference/gate.json): the text cap
// shapes the dossier bytes; the others refuse an entry the scorer would
// refuse — more than 4 screenshots or one over 256 KiB, more than 993
// files in game/ or 48 MiB of game files in all, or a path under game/
// over 1000 bytes. game/ counts beside /output's own 1000-entry cap.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, DOSSIER_CAPS));
} catch (err) {
  if (err && err.name === 'DossierError') {
    console.error('dossier refused: ' + err.message + (err.limit ? ' (cap: ' + err.limit + ')' : ''));
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// Recursively copy a directory tree, files only (no symlinks, no devices),
// creating each destination directory as it goes. Deterministic: the walk
// order follows the filesystem listing, and the bytes copied are the bytes
// on disk, so two runs write identical output.
function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    const info = statSync(src);
    if (info.isDirectory()) {
      copyTree(src, dst);
    } else if (info.isFile()) {
      copyFileSync(src, dst);
    }
  }
}
