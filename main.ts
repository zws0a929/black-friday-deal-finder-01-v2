// Hands the Black Friday deal finder in: copies the static site (app/)
// and its screenshots into the output directory and writes dossier.json
// with the vendored make.fun library. Runs on Node 22 with the standard
// library only. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Directory this file lives in: the repository root.
const root = fileURLToPath(new URL(".", import.meta.url));

// Resolve the output directory: the grader writes to /output, while
// local runs stand in MAKEFUN_OUTPUT_DIR for it (see the header comment).
function resolveOutDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

const outDir = resolveOutDir();

// Fail fast before copying: the entry is only valid with its page and
// 3-4 screenshots (buildDossier would refuse otherwise, but catching it
// here keeps a bad source tree from producing a partial output dir).
const indexHtml = join(root, "app", "index.html");
if (!existsSync(indexHtml)) {
  throw new Error("app/index.html is missing: the app needs its page at its root");
}
const shotCount = existsSync(join(root, "screenshots"))
  ? readdirSync(join(root, "screenshots")).length
  : 0;
if (shotCount < 3 || shotCount > 4) {
  throw new Error(`screenshots/ holds ${shotCount} files, expected 3-4`);
}

// Make a stale output entry removable before deleting it: the copied
// trees inherit the source repo's read-only permissions, so a stale
// directory must regain write permission before its contents can be
// removed (otherwise the second run fails with EACCES).
function makeRemovable(path: string): void {
  const st = statSync(path);
  if (st.isDirectory()) {
    // Best effort: a stale entry owned by someone else cannot be
    // chmodded, but rmSync below still gets its chance (and throws
    // if the entry genuinely cannot be removed).
    try {
      chmodSync(path, 0o755);
    } catch {
      // Not ours to chmod; removal may still succeed.
    }
    for (const entry of readdirSync(path)) {
      makeRemovable(join(path, entry));
    }
  }
}

// Start from a clean output directory so stale files never leak in.
// Never delete outDir itself: the grader mounts it as a volume, so
// removing the mount point fails with EBUSY ("Device or resource busy").
// Instead create it if missing, then remove only its contents, one
// entry at a time (directories recursively), leaving the directory in
// place for the copies below.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  const stale = join(outDir, entry);
  makeRemovable(stale);
  rmSync(stale, { recursive: true, force: true });
}

// The whole static site, exactly as it ships.
cpSync(join(root, "app"), join(outDir, "app"), { recursive: true });

// The screenshots, when present.
const shotsDir = join(root, "screenshots");
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
}

// The dossier is byte for byte what the vendored library writes from
// app/ and screenshots/; the library enforces the entry's caps.
// Caps below come from the bounty's gate.json (see vendor/makefun-frontend.ts):
// text_max_bytes bounds the dossier text, screenshots caps the images,
// app_max_files / app_max_bytes bound the app tree. Passing them here makes
// this program fail exactly where the scorer would.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, DOSSIER_CAPS),
);
// The scorer reads dossier.json from the mounted volume as another
// user, so make it world-readable regardless of the process umask.
chmodSync(join(outDir, "dossier.json"), 0o644);

// Confirm the dossier was actually written, and report its size.
const dossierPath = join(outDir, "dossier.json");
const dossierBytes = statSync(dossierPath).size;
console.log(`Wrote ${dossierPath} (${dossierBytes} bytes)`);

console.log("Wrote " + outDir + "/app, " + outDir + "/screenshots and " + outDir + "/dossier.json");
