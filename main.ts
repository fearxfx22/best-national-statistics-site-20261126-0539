/* NusaStat entry program (Node 22, standard library only).
 *
 * The site is plain static files under app/ (HTML, CSS, vanilla JS, no build
 * step, nothing loaded over the network). This program hands the entry in:
 * it copies app/ and screenshots/ from beside this file into the output
 * directory and writes output/dossier.json with the vendored make.fun
 * library, so the scorer can rebuild the same dossier byte for byte.
 *
 * Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
 *   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
 *
 * vendor/makefun-frontend.ts is the kit's copy, unchanged — the scorer
 * requires the dossier to match what its own copy of the library writes.
 */

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

/* The repository root: the directory this file lives in. */
const repoRoot = fileURLToPath(new URL('.', import.meta.url));

/* The grader gives us /output; locally MAKEFUN_OUTPUT_DIR stands in. */
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/* Copy the whole site, then the screenshots beside it. */
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

/* The gate's caps, as the scorer states them: at most 4 screenshots, each at
 * most 256 KiB; app/ at most 993 files and directories and 16 MiB in all;
 * the dossier text at most 160 KiB. An entry past any of these is refused
 * here with the library's own words, exactly as the scorer would refuse it. */
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

writeFileSync(join(outputDir, 'dossier.json'), dossier);
