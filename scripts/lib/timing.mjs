// Compute absolute start/end timings for each clip.
// Auto-scales clip durations so total = target_seconds - intro_seconds - outro_seconds.
// Mutates the input — returns the same array with _start, _end, _dur added.

export function computeTimings(clips, { target_seconds, intro_seconds, outro_seconds }) {
  const photoWindow = target_seconds - intro_seconds - outro_seconds;
  if (photoWindow <= 0) throw new Error(`photo window <= 0 (target=${target_seconds}, intro=${intro_seconds}, outro=${outro_seconds})`);

  // "card" clips (full-screen generated graphics) hold for a FIXED number of seconds
  // so a stats/standings table is readable regardless of how the photos scale. Their
  // duration is carved out of the window first; the remaining time scales the media clips.
  const isCard = (c) => c.type === "card";
  const fixedDur = clips.filter(isCard).reduce((s, c) => s + c.dur, 0);
  const scalableDur = clips.filter(c => !isCard(c)).reduce((s, c) => s + c.dur, 0);
  if (scalableDur <= 0) throw new Error("sum of scalable clip durations is 0");
  const scale = (photoWindow - fixedDur) / scalableDur;
  if (scale <= 0) throw new Error(`no time left for media clips after fixed cards (fixedDur=${fixedDur}, window=${photoWindow})`);

  let acc = intro_seconds;
  for (const c of clips) {
    c._dur = isCard(c) ? c.dur : c.dur * scale;
    c._start = acc;
    acc += c._dur;
    c._end = acc;
  }
  return clips;
}
