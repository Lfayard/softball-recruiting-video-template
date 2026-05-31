// Pre-downscale any image where max(width, height) > MAX_DIM.
// Uses macOS `sips` (built-in). Output goes to build/optimized/<basename>.
// Returns a Map from original URL → optimized URL (or same URL if no resize needed).

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "../../..");
const BUILD_DIR = path.resolve(__dirname, "../../build/optimized");
const MAX_DIM = 3840;

export function preprocessImages(photoClips) {
  fs.mkdirSync(BUILD_DIR, { recursive: true });
  const map = new Map();
  for (const c of photoClips) {
    if (c.type !== "photo") continue;
    const absSrc = path.join(PROJECT_ROOT, c.url.replace(/^\.\//, ""));
    if (!fs.existsSync(absSrc)) {
      console.warn(`[preprocess] missing: ${absSrc}`);
      map.set(c.url, c.url);
      continue;
    }
    let dims;
    try {
      const out = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", absSrc], { encoding: "utf8" });
      const w = parseInt(out.match(/pixelWidth:\s*(\d+)/)?.[1] ?? "0", 10);
      const h = parseInt(out.match(/pixelHeight:\s*(\d+)/)?.[1] ?? "0", 10);
      dims = { w, h };
    } catch (err) {
      console.warn(`[preprocess] sips failed on ${absSrc}: ${err.message}`);
      map.set(c.url, c.url);
      continue;
    }
    if (Math.max(dims.w, dims.h) <= MAX_DIM) {
      map.set(c.url, c.url);
      continue;
    }
    const basename = path.basename(absSrc);
    const optimized = path.join(BUILD_DIR, basename);
    if (!fs.existsSync(optimized)) {
      execFileSync("sips", ["-Z", String(MAX_DIM), absSrc, "--out", optimized]);
      console.log(`[preprocess] downscaled ${basename}: ${dims.w}x${dims.h} → ≤${MAX_DIM}`);
    }
    // Return URL relative to hyperframes/ root
    const relUrl = path.relative(path.resolve(__dirname, "../.."), optimized);
    map.set(c.url, relUrl);
  }
  return map;
}
