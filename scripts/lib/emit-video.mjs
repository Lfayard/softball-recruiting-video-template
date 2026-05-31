export function emitVideoHtml(clip, trackIndex = 0) {
  const start = Number(clip._start.toFixed(4));
  const dur = Number(clip._dur.toFixed(4));
  const mediaStart = Number((clip.mediaStart ?? 0).toFixed(4));

  const overlay = clip._showOverlay
    ? `<div class="photo-overlay video-overlay clip" id="overlay-${clip.id}"
         data-start="${start}" data-duration="${dur}" data-track-index="100">#${clip._index} VIDEO ${escapeHtml(stripAssetPrefix(clip.url))}</div>`
    : "";

  // Letterbox (portrait/vertical) video: blurred cover bg + contained fg, mirroring
  // the photo letterbox. Two <video> elements share one src; Hyperframes drives both
  // to the same currentTime, so they stay in sync (any sub-frame drift is hidden by
  // the 24px blur). The fg <video> keeps id="video-${id}" so native audio + the
  // primary visibility tween still target it. The wrapper stays TRANSPARENT for the
  // same reason .video-wrap does — Hyperframes only hides the <video>, not the
  // wrapper, so an opaque wrapper would cover the stage for the whole reel.
  if (clip.letterbox) {
    return `<div class="video-letterbox-wrap video-letterbox-wrap-${clip.id}">
  <video id="video-bg-${clip.id}" class="video-letterbox-bg clip" muted playsinline
         data-start="${start}" data-duration="${dur}" data-media-start="${mediaStart}"
         data-track-index="${trackIndex}"
         src="${escapeHtml(clip.url)}"></video>
  <video id="video-${clip.id}" class="video-letterbox-fg clip" muted playsinline
         data-start="${start}" data-duration="${dur}" data-media-start="${mediaStart}"
         data-track-index="${trackIndex + 1}"
         src="${escapeHtml(clip.url)}"></video>
  ${overlay}
</div>`;
  }

  // Wrapper carries class for styling only — timing attrs live on the <video>
  // itself so Hyperframes doesn't see a video nested inside another timed element
  // (which would freeze the video in renders).
  return `<div class="video-wrap video-wrap-${clip.id}">
  <video id="video-${clip.id}" class="clip" muted playsinline
         data-start="${start}" data-duration="${dur}" data-media-start="${mediaStart}"
         data-track-index="${trackIndex}"
         src="${escapeHtml(clip.url)}"></video>
  ${overlay}
</div>`;
}

function stripAssetPrefix(url) {
  return String(url).replace(/^assets\//, "");
}

// Hyperframes manages <video> playback (currentTime, play/pause) via data-start
// but does NOT hide <video> elements outside their window. We emit explicit
// GSAP set() calls to make each video invisible by default and reveal it only
// during its playback window.
export function emitVideoVisibilityTween(clip) {
  const start = Number(clip._start.toFixed(4));
  const end = Number((clip._start + clip._dur).toFixed(4));
  // Letterbox videos have a blurred bg <video> in addition to the fg <video>;
  // both need explicit opacity toggling so neither lingers outside the window.
  const ids = clip.letterbox
    ? [`#video-bg-${clip.id}`, `#video-${clip.id}`]
    : [`#video-${clip.id}`];
  const lines = [];
  for (const id of ids) {
    lines.push(`tl.set("${id}", { opacity: 0 }, 0);`);
    lines.push(`tl.set("${id}", { opacity: 1 }, ${start});`);
    lines.push(`tl.set("${id}", { opacity: 0 }, ${end});`);
  }
  return lines.join("\n    ");
}

// VHHS Cougar Softball 2026 roster. Player tags on video clips look up the player
// by the first name embedded in the video filename (Annie_HR_Libertyville.mov → "annie").
const ROSTER = {
  ashley:    { number:  2, lastName: "Fayard" },
  annie:     { number: 11, lastName: "Zbylut" },
  brooke:    { number:  6, lastName: "Gossett" },
  brynn:     { number: 12, lastName: "Gossett" },     // filename "Brynn" → roster "Brynne"
  brynne:    { number: 12, lastName: "Gossett" },     // playoff videos use the full "Brynne" spelling
  carolyn:   { number:  4, lastName: "Bernard" },     // filename "Carolyn" → roster "Carolynn"
  elizabeth: { number: 27, lastName: "Tsagalis" },
  gia:       { number:  8, lastName: "Gossett" },
  grace:     { number: 13, lastName: "DeYoung" },
  lila:      { number:  3, lastName: "Parker" },
  maiya:     { number:  7, lastName: "Andersen" },
  olivia:    { number:  1, lastName: "Lin" },
  ryley:     { number: 23, lastName: "Bautista" },
};

const HIT_LABEL = { HR: "HOME RUN", "1B": "SINGLE", "2B": "DOUBLE", "3B": "TRIPLE" };

// Parse a video filename into { firstName, hit }. Two filename forms are supported:
//   short: "Annie_HR_Libertyville.mov"
//   long:  "Brynn_Home_Run_vs._Niles_West_Varsity_Wolves.mov"
// We detect the hit by canonical short forms OR by word-pattern in the long form.
function parseVideoFilename(url) {
  const base = String(url).split("/").pop().replace(/\.[^.]+$/, "");
  const parts = base.split("_");
  if (parts.length < 2) return null;
  const firstName = parts[0].toLowerCase();
  let hit = null;
  const tok1 = parts[1];
  if (tok1 === "HR") hit = "HR";
  else if (tok1 === "1B") hit = "1B";
  else if (tok1 === "2B") hit = "2B";
  else if (tok1 === "3B") hit = "3B";
  else {
    const rest = parts.slice(1).join(" ").toLowerCase();
    if (/home\s*run/.test(rest)) hit = "HR";
    else if (/^triple\b/.test(rest)) hit = "3B";
    else if (/^double\b/.test(rest)) hit = "2B";
    else if (/^single\b/.test(rest)) hit = "1B";
  }
  return { firstName, hit };
}

export function emitPlayerTagHtml(clip) {
  const info = parseVideoFilename(clip.url);
  if (!info || !ROSTER[info.firstName]) return "";
  const player = ROSTER[info.firstName];
  const firstName = info.firstName.charAt(0).toUpperCase() + info.firstName.slice(1);
  // Normalize filename short forms to roster spelling
  const displayFirst = firstName === "Brynn" ? "Brynne" : (firstName === "Carolyn" ? "Carolynn" : firstName);
  const fullName = `${displayFirst.toUpperCase()} ${player.lastName.toUpperCase()}`;
  const hitLabel = HIT_LABEL[info.hit] || info.hit || "";
  const start = Number(clip._start.toFixed(4));
  const dur = Number(clip._dur.toFixed(4));
  // Per user: drop hit-type line, show only number + name
  return `<div class="player-tag" id="ptag-${clip.id}"
       data-start="${start}" data-duration="${dur}" data-track-index="7">
  <div class="pt-accent"></div>
  <div class="pt-text">
    <div class="pt-num">#${player.number}</div>
    <div class="pt-name">${fullName}</div>
  </div>
</div>`;
}

export function emitPlayerTagTween(clip) {
  const info = parseVideoFilename(clip.url);
  if (!info || !ROSTER[info.firstName]) return "";
  const start = Number(clip._start.toFixed(4));
  const end = Number((clip._start + clip._dur).toFixed(4));
  const id = `#ptag-${clip.id}`;
  return [
    `tl.set("${id}", { opacity: 0 }, 0);`,
    `tl.from("${id}", { opacity: 0, y: 30, duration: 0.4, ease: "power2.out" }, ${start});`,
    `tl.to("${id}", { opacity: 0, duration: 0.3, ease: "power2.in" }, ${(end - 0.3).toFixed(4)});`
  ].join("\n    ");
}

export function emitVideoNativeAudio(clip, trackIndex = 3) {
  const start = Number(clip._start.toFixed(4));
  const dur = Number(clip._dur.toFixed(4));
  const mediaStart = Number((clip.mediaStart ?? 0).toFixed(4));

  return `<audio id="audio-${clip.id}"
       data-start="${start}" data-duration="${dur}" data-media-start="${mediaStart}"
       data-track-index="${trackIndex}" data-volume="1"
       src="${escapeHtml(clip.url)}"></audio>`;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
