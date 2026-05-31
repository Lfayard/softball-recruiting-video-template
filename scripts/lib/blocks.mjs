// Group clips into game blocks. Each block is a run of consecutive clips sharing gameSlug.
// scoreCards may appear on any clip in the block (or none at all):
//   - spring-break-trip-games starts with a team cover photo (no scoreCard); chyron arrives
//     on the next clip. The trip also has multiple sub-chyrons within one gameSlug.
//   - spring-pics-1/2/3 are undated April catch-alls with NO chyron at all.
// The chyron emitter (emit-chyron.mjs::computeChyronWindows) handles all these cases —
// it emits chyrons only where scoreCards exist, regardless of position within a block.

export function groupIntoBlocks(clips) {
  const blocks = [];
  let cur = null;
  for (const c of clips) {
    if (!cur || cur.gameSlug !== c.gameSlug) {
      cur = { gameSlug: c.gameSlug, clips: [c] };
      blocks.push(cur);
    } else {
      cur.clips.push(c);
    }
  }
  return blocks;
}
