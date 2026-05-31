// Timeline schema validation for the recruiting-video template.
// Looser than a game reel: no per-game `gameSlug`, music + intro/outro are optional.

const MOTION_PRESETS = new Set([
  "static",
  "kenburns-zoom-in-right",
  "kenburns-zoom-in-left",
  "kenburns-zoom-in-up",
  "kenburns-zoom-out-right",
  "kenburns-zoom-out-up",
  "kenburns-zoom-in-down-right",
  "kenburns-zoom-in-centered",
  "kenburns-zoom-out-down-left"
]);

const OBJECT_POSITIONS = new Set(["center", "top", "top-edge", "bottom", "bottom-edge"]);
const CARD_NAMES = new Set(["player-info", "skill-section", "contact"]);

export function validateTimeline(t) {
  const errors = [];

  if (typeof t.target_seconds !== "number") errors.push("target_seconds must be a number");
  for (const f of ["intro_seconds", "outro_seconds"]) {
    if (t[f] !== undefined && typeof t[f] !== "number") errors.push(`${f} must be a number if present`);
  }

  // Music is optional (a recruiting video can run silent or over one royalty-free track).
  if (t.music !== undefined && t.music !== null) {
    if (typeof t.music !== "object") errors.push("music must be an object");
    else if (t.music.url && String(t.music.url).startsWith("http"))
      errors.push(`music.url must be local, got http URL: ${t.music.url}`);
  }

  if (!Array.isArray(t.clips)) {
    errors.push("clips must be an array");
  } else if (t.clips.length === 0) {
    errors.push("clips array is empty — add at least one clip");
  } else {
    t.clips.forEach((c, i) => {
      const where = `clips[${i}] (id=${c.id ?? "?"})`;
      if (!c.id) errors.push(`${where}: id is required`);
      if (typeof c.dur !== "number") errors.push(`${where}: dur must be a number`);

      if (c.type === "photo" || c.type === "video") {
        if (!c.url) errors.push(`${where}: url is required`);
        else if (String(c.url).startsWith("http")) errors.push(`${where}: url must be local, got http URL: ${c.url}`);
      }

      if (c.type === "photo") {
        if (!OBJECT_POSITIONS.has(c.objectPosition))
          errors.push(`${where}: objectPosition must be one of ${[...OBJECT_POSITIONS].join(", ")}`);
        if (!MOTION_PRESETS.has(c.motion))
          errors.push(`${where}: motion must be one of ${[...MOTION_PRESETS].join(", ")}, got ${c.motion}`);
      } else if (c.type === "video") {
        if (typeof c.mediaStart !== "number")
          errors.push(`${where}: mediaStart (number) is required for video clips`);
      } else if (c.type === "card") {
        if (!c.card) errors.push(`${where}: card name is required for card clips`);
        else if (!CARD_NAMES.has(c.card))
          errors.push(`${where}: card must be one of ${[...CARD_NAMES].join(", ")}, got ${c.card}`);
      } else {
        errors.push(`${where}: type must be "photo", "video", or "card", got ${c.type}`);
      }
    });
  }

  return { valid: errors.length === 0, errors };
}

export { MOTION_PRESETS, OBJECT_POSITIONS, CARD_NAMES };
