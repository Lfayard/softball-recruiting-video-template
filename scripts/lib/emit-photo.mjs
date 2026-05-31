import { getPreset } from "./presets.mjs";

const OBJECT_POSITION_MAP = {
  center:        "50% 42%",
  top:           "50% 18%",
  "top-edge":    "50% 0%",   // flush to the very top of the frame (e.g. to keep a hat/head in shot)
  bottom:        "50% 82%",
  "bottom-edge": "50% 100%"  // flush to the very bottom (e.g. a plaque/trophy held at waist level)
};

const FADE_DUR = 0.4;

export function emitPhotoHtml(clip, trackIndex = 0) {
  const op = OBJECT_POSITION_MAP[clip.objectPosition] ?? OBJECT_POSITION_MAP.center;
  const start = Number(clip._start.toFixed(4));
  const dur = Number(clip._dur.toFixed(4));

  // Per-photo review overlay — shows the index + path so the user can give
  // per-image feedback ("photo 47 should be top-aligned"). Toggleable via
  // SHOW_DEBUG_OVERLAY env var at build time.
  // IMPORTANT: overlay is its OWN Hyperframes clip (class="clip" +
  // data-start/duration on track 100) so visibility is managed independently
  // of the parent wrapper. Earlier attempt as a plain child div had overlays
  // from many photos stacking simultaneously in the render output.
  const overlay = clip._showOverlay
    ? `<div class="photo-overlay clip" id="overlay-${clip.id}"
         data-start="${start}" data-duration="${dur}" data-track-index="100">#${clip._index} ${escapeHtml(stripAssetPrefix(clip.url))}</div>`
    : "";

  if (clip.letterbox) {
    return `<div class="letterbox-wrap clip"
       data-clip-id="${clip.id}"
       data-start="${start}" data-duration="${dur}" data-track-index="${trackIndex}">
  <img class="letterbox-bg" src="${escapeHtml(clip.url)}" alt="" />
  <img class="letterbox-fg" src="${escapeHtml(clip.url)}" alt="" />
  ${overlay}
</div>`;
  }

  // flipH mirrors the photo horizontally. We mirror an inner wrapper (not the <img>
  // itself, whose transform GSAP owns for Ken Burns, and not the overlay, whose text
  // would read backwards).
  const flipStyle = clip.flipH ? ` style="transform: scaleX(-1)"` : "";
  return `<div class="ken-wrap ken-wrap-${clip.id} clip"
       data-start="${start}" data-duration="${dur}" data-track-index="${trackIndex}">
  <div class="ken-flip"${flipStyle}>
    <img class="ken-img ken-img-${clip.id}"
         src="${escapeHtml(clip.url)}" alt=""
         style="object-position: ${op}" />
  </div>
  ${titleOverlayHtml(clip)}
  ${overlay}
</div>`;
}

// A held title over a photo (e.g. "THIS IS COUGAR SOFTBALL" on the frozen celebration shot).
// Lives inside the ken-wrap so the wrap's exit crossfade dissolves photo + text together; the
// text itself fades IN slightly after the photo settles (tween in emitPhotoTween).
function titleOverlayHtml(clip) {
  if (!clip.titleOverlay) return "";
  const { kicker, line } = clip.titleOverlay;
  return `<div class="photo-title-wrap" id="title-${clip.id}">
    <div class="photo-title-scrim"></div>
    <div class="photo-title">
      ${kicker ? `<div class="pt-kicker">${escapeHtml(kicker)}</div>` : ""}
      <div class="pt-line">${escapeHtml(line)}</div>
    </div>
  </div>`;
}

function stripAssetPrefix(url) {
  return String(url).replace(/^assets\//, "");
}

export function emitPhotoTween(clip) {
  const preset = getPreset(clip.motion);
  const start = Number(clip._start.toFixed(4));
  const dur = Number(clip._dur.toFixed(4));

  // Selectors: ken-wrap photos have per-id classes; letterbox photos use [data-clip-id].
  // Use single-quoted attribute values so the emitted JS string (which is wrapped
  // in double quotes by GSAP calls) stays syntactically valid.
  const wrapSel = clip.letterbox
    ? `[data-clip-id='${clip.id}']`
    : `.ken-wrap-${clip.id}`;
  const imgSel = clip.letterbox
    ? `[data-clip-id='${clip.id}'] .letterbox-fg`
    : `.ken-img-${clip.id}`;

  const lines = [
    // Entrance crossfade on wrapper
    `tl.from("${wrapSel}", { opacity: 0, duration: ${FADE_DUR}, ease: "power2.out" }, ${start});`,
    // Exit crossfade on wrapper
    `tl.to  ("${wrapSel}", { opacity: 0, duration: ${FADE_DUR}, ease: "power2.in"  }, ${(start + dur - FADE_DUR).toFixed(4)});`
  ];

  // Ken Burns on inner image (skip for static motion)
  if (clip.motion !== "static") {
    lines.push(
      `tl.fromTo("${imgSel}",
        { scale: ${preset.fromScale}, x: ${preset.fromX}, y: ${preset.fromY} },
        { scale: ${preset.toScale}, x: ${preset.toX}, y: ${preset.toY}, duration: ${dur}, ease: "none" },
        ${start});`
    );
  }

  // Held title overlay (e.g. the freeze-frame "THIS IS COUGAR SOFTBALL"): fade the text in
  // after the photo settles; it exits with the wrap's crossfade into the next clip.
  if (clip.titleOverlay) {
    lines.push(`tl.set("#title-${clip.id}", { opacity: 0 }, 0);`);
    lines.push(`tl.to("#title-${clip.id}", { opacity: 1, duration: 0.8, ease: "power2.out" }, ${(start + 0.5).toFixed(4)});`);
  }
  return lines.join("\n");
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
