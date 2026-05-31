#!/usr/bin/env node
// build-composition.mjs — read data/timeline.json and emit one monolithic HyperFrames
// composition (index.html) for a softball RECRUITING highlight video.
//
// Recruiting edit conventions (different from a banquet reel — see CLAUDE.md):
//   - lead with skills, best-first; keep it ~3-4 min
//   - open on a player-info card (name + grad year + positions + measurables + contact)
//   - group clips by skill with section cards; label each clip with the skill + a measurable
//   - close on a contact card
//   - royalty-free music only (these get uploaded publicly), ducked under clip audio
//
// The engine (Ken Burns, video sync, music ducking, transitions) is the proven build from
// the banquet project; this file is the recruiting-tuned composition layer on top of it.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateTimeline } from "./lib/schema.mjs";
import { computeTimings } from "./lib/timing.mjs";
import { emitPhotoHtml, emitPhotoTween } from "./lib/emit-photo.mjs";
import { emitVideoHtml, emitVideoNativeAudio, emitVideoVisibilityTween } from "./lib/emit-video.mjs";
import { computeMusicSegments, emitMusicSegments } from "./lib/emit-music.mjs";
import { emitTransitionScripts } from "./lib/emit-transitions.mjs";
import { preprocessImages } from "./lib/preprocess-images.mjs";
import { rootStyles } from "./lib/styles.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TIMELINE_PATH = path.resolve(ROOT, "data/timeline.json");
const INDEX_PATH = path.resolve(ROOT, "index.html");

const SKIP_PREPROCESS = process.env.SKIP_PREPROCESS === "1";
const SHOW_DEBUG_OVERLAY = process.env.SHOW_DEBUG_OVERLAY === "1";

function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function main() {
  console.log("[build] loading timeline.json");
  const timeline = JSON.parse(fs.readFileSync(TIMELINE_PATH, "utf8"));
  const { valid, errors } = validateTimeline(timeline);
  if (!valid) {
    console.error("[build] schema validation failed:");
    for (const e of errors) console.error("  -", e);
    process.exit(1);
  }

  // Verify media files resolve (card clips carry no url)
  for (const c of timeline.clips) {
    if (!c.url) continue;
    const abs = path.resolve(ROOT, c.url);
    if (!fs.existsSync(abs)) {
      console.error(`[build] missing file: ${c.url} (resolved to ${abs})`);
      console.error("        Add the clip to assets/ or fix the url in data/timeline.json.");
      process.exit(1);
    }
  }

  // Preprocess oversized images (downscale to 1080p-ish for fast render)
  const mediaClips = timeline.clips.filter(c => c.url && c.type === "photo");
  let urlMap = new Map(mediaClips.map(c => [c.url, c.url]));
  if (!SKIP_PREPROCESS && mediaClips.length) {
    console.log("[build] preprocessing images");
    urlMap = preprocessImages(mediaClips);
  }
  for (const c of timeline.clips) {
    if (c.url && urlMap.has(c.url)) c.url = urlMap.get(c.url);
  }

  console.log("[build] computing timings");
  computeTimings(timeline.clips, {
    target_seconds: timeline.target_seconds,
    intro_seconds: timeline.intro_seconds ?? 0,
    outro_seconds: timeline.outro_seconds ?? 0
  });

  timeline.clips.forEach((c, i) => { c._index = i + 1; c._showOverlay = SHOW_DEBUG_OVERLAY; });
  console.log(`[build] ${timeline.clips.length} clips` + (SHOW_DEBUG_OVERLAY ? " (debug overlay ON)" : ""));

  fs.writeFileSync(INDEX_PATH, emitRoot(timeline));
  console.log(`[build] wrote ${INDEX_PATH}`);
}

// ---- Recruiting cards (data-driven from timeline.player + clip fields) ----
function emitCardHtml(clip, player) {
  const start = Number(clip._start.toFixed(4));
  const dur = Number(clip._dur.toFixed(4));
  const open = `<div class="card-screen ${clip.card}-card clip" id="card-${clip.id}" data-start="${start}" data-duration="${dur}" data-track-index="60">`;

  if (clip.card === "player-info") {
    const facts = [
      player.gradYear && `CLASS OF ${player.gradYear}`,
      player.positions,
      player.batsThrows && `B/T ${player.batsThrows}`,
      player.height,
      player.gpa && `GPA ${player.gpa}`
    ].filter(Boolean).map(esc).join('<span class="pi-dot">&middot;</span>');
    const stats = (player.measurables || []).map(m =>
      `<div class="pi-stat"><span class="pi-v">${esc(m.value)}</span><span class="pi-l">${esc(m.label)}</span></div>`
    ).join("");
    const foot = [player.club, player.hs].filter(Boolean).map(esc).join('<span class="pi-dot">&middot;</span>');
    return `${open}
      <div class="pi-kicker">${esc(player.kicker || "SOFTBALL RECRUITING")}</div>
      <div class="pi-name">${esc(player.name || "PLAYER NAME")}</div>
      <div class="pi-facts">${facts}</div>
      ${stats ? `<div class="pi-stats">${stats}</div>` : ""}
      ${foot ? `<div class="pi-foot">${foot}</div>` : ""}
    </div>`;
  }

  if (clip.card === "skill-section") {
    return `${open}
      ${clip.kicker ? `<div class="sec-kicker">${esc(clip.kicker)}</div>` : ""}
      <div class="sec-title">${esc(clip.title || "")}</div>
      ${clip.subtitle ? `<div class="sec-sub">${esc(clip.subtitle)}</div>` : ""}
    </div>`;
  }

  if (clip.card === "contact") {
    const rows = [
      player.gradYear && ["GRAD YEAR", String(player.gradYear)],
      player.positions && ["POSITIONS", player.positions],
      (player.email) && ["EMAIL", player.email],
      (player.phone) && ["PHONE", player.phone],
      (player.club) && ["CLUB", player.club],
      (player.coach) && ["COACH", player.coach]
    ].filter(Boolean).map(([l, v]) =>
      `<div class="ct-row"><span class="ct-l">${esc(l)}</span><span class="ct-v">${esc(v)}</span></div>`
    ).join("");
    return `${open}
      <div class="ct-kicker">${esc(clip.kicker || "THANK YOU FOR WATCHING")}</div>
      <div class="ct-title">${esc(clip.title || (player.name || "PLAYER NAME"))}</div>
      <div class="ct-rows">${rows}</div>
    </div>`;
  }
  return "";
}

// Per-clip lower-third skill label (e.g. "HITTING" / "Live AB · Exit Velo 68 mph").
function emitClipLabelHtml(clip) {
  if (!clip.label) return "";
  const start = Number(clip._start.toFixed(4));
  const dur = Number(clip._dur.toFixed(4));
  return `<div class="clip-label" id="label-${clip.id}" data-start="${start}" data-duration="${dur}" data-track-index="8">
    <div class="cl-accent"></div>
    <div class="cl-text">
      <div class="cl-line">${esc(clip.label)}</div>
      ${clip.sublabel ? `<div class="cl-sub">${esc(clip.sublabel)}</div>` : ""}
    </div>
  </div>`;
}
function emitClipLabelTween(clip) {
  if (!clip.label) return "";
  const start = Number(clip._start.toFixed(4));
  const end = Number((clip._start + clip._dur).toFixed(4));
  const id = `#label-${clip.id}`;
  return [
    `tl.set("${id}", { opacity: 0 }, 0);`,
    `tl.from("${id}", { opacity: 0, y: 24, duration: 0.4, ease: "power2.out" }, ${start});`,
    `tl.to("${id}", { opacity: 0, duration: 0.3, ease: "power2.in" }, ${(end - 0.3).toFixed(4)});`
  ].join("\n    ");
}

function emitRoot(timeline) {
  const { target_seconds } = timeline;
  const player = timeline.player || {};

  const photoClips = timeline.clips.filter(c => c.type === "photo");
  const videoClips = timeline.clips.filter(c => c.type === "video");
  const cardClips = timeline.clips.filter(c => c.type === "card");
  const labeledClips = timeline.clips.filter(c => c.label);

  const photosHtml = photoClips.map(c => emitPhotoHtml(c, 0)).join("\n    ");
  const videosHtml = videoClips.map(c => emitVideoHtml(c, 0)).join("\n    ");
  const cardsHtml = cardClips.map(c => emitCardHtml(c, player)).join("\n    ");
  const clipLabelsHtml = labeledClips.map(c => emitClipLabelHtml(c)).join("\n    ");

  const cardTweens = cardClips.map(c => {
    const s = Number(c._start.toFixed(4));
    const e = Number((c._start + c._dur).toFixed(4));
    return `tl.set("#card-${c.id}", { opacity: 0 }, 0);
    tl.to("#card-${c.id}", { opacity: 1, duration: 0.5, ease: "power2.out" }, ${s});
    tl.to("#card-${c.id}", { opacity: 0, duration: 0.4, ease: "power2.in" }, ${(e - 0.4).toFixed(4)});`;
  }).join("\n    ");

  // Music: a single royalty-free bed, ducked under each video so clip audio is heard.
  const music = timeline.music || null;
  let musicHtml = "";
  if (music && music.url) {
    const musicSegs = computeMusicSegments(videoClips, {
      totalDuration: target_seconds,
      baselineVolume: music.baselineVolume ?? 0.45,
      fadeOutSeconds: music.fadeOutSeconds ?? 3,
      fadeOutSteps: 8
    });
    musicHtml = emitMusicSegments(musicSegs, music.url, 2);
  }
  const videoAudioHtml = videoClips.map(c => emitVideoNativeAudio(c, 3)).join("\n    ");

  const photoTweens = photoClips.map(c => emitPhotoTween(c)).join("\n\n    ");
  const videoVisibilityTweens = videoClips.map(c => emitVideoVisibilityTween(c)).join("\n    ");
  const clipLabelTweens = labeledClips.map(c => emitClipLabelTween(c)).join("\n    ");
  const overlayVisibilityTweens = SHOW_DEBUG_OVERLAY
    ? timeline.clips.filter(c => c.type !== "card").map(c => {
        const s = Number(c._start.toFixed(4));
        const e = Number((c._start + c._dur).toFixed(4));
        return `tl.set("#overlay-${c.id}", { opacity: 0 }, 0);
    tl.set("#overlay-${c.id}", { opacity: 1 }, ${s});
    tl.set("#overlay-${c.id}", { opacity: 0 }, ${e});`;
      }).join("\n    ")
    : "";

  const transitionScript = emitTransitionScripts(timeline.transitions ?? [], timeline.clips);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${esc(player.name || "Softball")} — Recruiting Video</title>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <style>${rootStyles()}</style>
</head>
<body>
  <div id="stage" class="stage"
       data-composition-id="reel" data-start="0"
       data-width="1920" data-height="1080" data-duration="${target_seconds}">

    <!-- PHOTOS -->
    ${photosHtml}

    <!-- VIDEOS -->
    ${videosHtml}

    <!-- CARDS (player-info / skill-section / contact) -->
    ${cardsHtml}

    <!-- PER-CLIP SKILL LABELS (lower-third) -->
    ${clipLabelsHtml}

    <!-- MUSIC BED (ducked under videos) -->
    ${musicHtml}

    <!-- NATIVE VIDEO AUDIO -->
    ${videoAudioHtml}

    <!-- VIGNETTE -->
    <div class="vignette"></div>
  </div>

  <script>
    const tl = gsap.timeline({ paused: true });

    // Photos (Ken Burns + entrance/exit crossfades)
    ${photoTweens}

    // Video visibility
    ${videoVisibilityTweens}

    // Cards
    ${cardTweens}

    // Clip labels
    ${clipLabelTweens}

    // Debug overlay (SHOW_DEBUG_OVERLAY=1)
    ${overlayVisibilityTweens}

    tl.set({}, {}, ${target_seconds});
    window.__timelines = window.__timelines || {};
    window.__timelines["reel"] = tl;

    ${transitionScript}
  </script>
</body>
</html>`;
}

main();
