// Hand-in program: copies game/ + screenshots/ to the output directory and
// writes dossier.json with the vendored buildDossier. Deterministic: sorted
// walks, no timestamps, byte-identical on every run.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(from: string, to: string): number {
  let files = 0;
  mkdirSync(to, { recursive: true });
  const entries = readdirSync(from, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) files += copyTree(src, dst);
    else if (entry.isFile()) { copyFileSync(src, dst); files += 1; }
    else throw new Error(`not a plain file or directory: ${src}`);
  }
  return files;
}

for (const name of ['game', 'screenshots']) {
  const target = join(out, name);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}
mkdirSync(out, { recursive: true });
const gameFiles = copyTree(join(root, 'game'), join(out, 'game'));
const shots = copyTree(join(root, 'screenshots'), join(out, 'screenshots'));

const dossier = buildDossier(root, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`game files: ${gameFiles}, screenshots: ${shots}, dossier bytes: ${statSync(join(out, 'dossier.json')).size}`);
