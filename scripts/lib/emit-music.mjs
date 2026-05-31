// Music segmentation: split the bed into multiple <audio> elements with different
// data-volume values. This is the workaround for Hyperframes' static data-volume
// (we can't tween it mid-clip).
//
// Strategy:
//   1. Walk video clips in order; emit a "full" segment between videos and a "ducked"
//      segment during each video.
//   2. Final fadeout: split the last fadeOutSeconds into N steps with decreasing volume.

export function computeMusicSegments(videoClips, opts) {
  const { totalDuration, baselineVolume, fadeOutSeconds = 0, fadeOutSteps = 8 } = opts;
  const fadeOutStart = totalDuration - fadeOutSeconds;
  const segments = [];
  let cursor = 0;

  const sorted = [...videoClips].sort((a, b) => a._start - b._start);

  for (const v of sorted) {
    // Skip videos in or past the fade-out region — those bypass ducking and ride the fade.
    if (v._start >= fadeOutStart) continue;
    if (v._start > cursor) {
      segments.push({ start: cursor, dur: v._start - cursor, volume: baselineVolume });
    }
    // Cap duck segment to fadeOutStart if it overlaps
    const duckEnd = Math.min(v._start + v._dur, fadeOutStart);
    const duckVol = v.duckMusicTo ?? 0.15;
    segments.push({ start: v._start, dur: duckEnd - v._start, volume: duckVol });
    cursor = duckEnd;
  }

  // Fill up to fadeOutStart at baseline
  if (cursor < fadeOutStart) {
    segments.push({ start: cursor, dur: fadeOutStart - cursor, volume: baselineVolume });
    cursor = fadeOutStart;
  }

  // Stepped fade-out
  if (fadeOutSeconds > 0) {
    const stepDur = fadeOutSeconds / fadeOutSteps;
    for (let i = 0; i < fadeOutSteps; i++) {
      const tFrac = (i + 1) / fadeOutSteps; // 1/N .. N/N
      const volume = baselineVolume * (1 - tFrac);
      segments.push({
        start: Number((fadeOutStart + i * stepDur).toFixed(4)),
        dur: Number(stepDur.toFixed(4)),
        volume: Number(volume.toFixed(4))
      });
    }
  }

  return segments;
}

export function emitMusicSegments(segments, url, trackIndex = 2) {
  return segments
    .map((s, i) => `<audio id="music-seg-${i}"
       data-start="${s.start}" data-duration="${s.dur}" data-media-start="${s.start}"
       data-track-index="${trackIndex}" data-volume="${s.volume}"
       src="${escapeHtml(url)}"></audio>`)
    .join("\n");
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
