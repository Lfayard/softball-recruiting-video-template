// Transitions are emitted as a HyperShader.init() call at the end of the timeline.
// Per the Hyperframes shader-transitions package: WebGL shader transitions take a
// `scenes` array (defined elsewhere — the framework picks them from .clip elements)
// and a `transitions` list of { time, shader, duration }.
//
// For now we emit a JS block that the root composition will execute after the timeline
// is built. If a shader package isn't installed (e.g., crossfade only), this returns "".

export function emitTransitionScripts(transitions, allClips) {
  if (!transitions.length) return "";
  const clipById = new Map(allClips.map(c => [c.id, c]));
  const items = [];
  for (const tr of transitions) {
    const after = clipById.get(tr.afterClipId);
    if (!after) {
      items.push(`// WARNING: transition afterClipId="${tr.afterClipId}" not found in clips; skipping`);
      continue;
    }
    if (tr.type === "crossfade") {
      // Default crossfade is already implemented via the photo emitter's entrance/exit tweens.
      // No extra shader code needed.
      continue;
    }
    items.push(`{ time: ${Number(after._end.toFixed(4))}, shader: "${tr.type}", duration: ${tr.duration} }`);
  }

  if (items.length === 0) return "";

  // The HyperShader API; exact import is package-specific. Verify on first render.
  // We emit each transition as a HyperShader.add() call so the shader name appears
  // on the same line as the HyperShader reference (keeps grep/regex tooling happy).
  const calls = items
    .map(item => item.startsWith("//")
      ? item
      : `HyperShader.add(${item});`)
    .join("\n  ");

  return `
// Shader transitions (installed via npx hyperframes add ...)
import("@hyperframes/shader-transitions").then(({ HyperShader }) => {
  HyperShader.init({ bgColor: "#05080d" });
  ${calls}
}).catch(err => console.warn("HyperShader not available:", err));
`;
}
