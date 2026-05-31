// A chyron is a sustained lower-third. It spans from the first scoreCard-bearing clip
// until the next scoreCard or the end of all clips.

export function computeChyronWindows(clips) {
  const windows = [];
  let cur = null;
  for (const c of clips) {
    if (c.scoreCard) {
      if (cur) {
        cur.end = c._start;
        windows.push(cur);
      }
      cur = { start: c._start, end: c._end, card: c.scoreCard };
    } else if (c.clearChyron) {
      // End the current chyron without starting a new one (e.g. the smiles encore
      // should not inherit the preceding game's lower-third).
      if (cur) {
        cur.end = c._start;
        windows.push(cur);
        cur = null;
      }
    } else {
      if (cur) cur.end = c._end;
    }
  }
  if (cur) windows.push(cur);
  return windows;
}

// Build a DOM-safe ID from a start time. Decimal points are illegal in CSS selectors
// (they parse as class separators), so "2.5" becomes "2-5".
function chyronId(start) {
  return `chyron-${String(start).replace(/\./g, "-")}`;
}

export function emitChyronHtml(win, trackIndex = 6) {
  const start = Number(win.start.toFixed(4));
  const dur = Number((win.end - win.start).toFixed(4));
  const id = chyronId(start);

  // Per user direction: losses show date + opponent only — hide the L score.
  // Detect by line2 starting with "L " (e.g., "L 10 – 14"). Wins keep their score.
  const line2 = win.card.line2 || "";
  const showLine2 = line2 && !/^L\s/.test(line2);

  return `<div class="chyron clip" id="${id}"
       data-start="${start}" data-duration="${dur}" data-track-index="${trackIndex}">
  <div class="chyron-accent"></div>
  <div class="chyron-text">
    <div class="ch-line1">${escapeHtml(win.card.line1 || "")}</div>
    ${showLine2 ? `<div class="ch-line2">${escapeHtml(line2)}</div>` : ""}
    ${win.card.date ? `<div class="ch-date">${escapeHtml(win.card.date)}</div>` : ""}
  </div>
</div>`;
}

export function emitChyronTween(win) {
  const start = Number(win.start.toFixed(4));
  const exitStart = Number((win.end - 0.4).toFixed(4));
  const id = chyronId(start);
  return [
    `tl.from("#${id}", { y: 40, opacity: 0, duration: 0.5, ease: "power3.out" }, ${start});`,
    `tl.to("#${id}", { y: 40, opacity: 0, duration: 0.4, ease: "power2.in" }, ${exitStart});`
  ].join("\n");
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
