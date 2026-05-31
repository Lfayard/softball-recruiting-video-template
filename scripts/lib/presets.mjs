// Ken Burns presets — match scripts/render_mp4.py::KB_PRESETS exactly.
// Tuple meaning: (fromScale, toScale, fromX, toX, fromY, toY).
// fromX/toX/fromY/toY are pixel translate values applied to the inner <img>.

export const PRESETS = {
  "static":                       { fromScale: 1.0,  toScale: 1.0,  fromX:   0, toX:   0, fromY:   0, toY:   0 },
  "kenburns-zoom-in-right":       { fromScale: 1.00, toScale: 1.12, fromX: -30, toX:  30, fromY: -12, toY:  12 },
  "kenburns-zoom-in-left":        { fromScale: 1.00, toScale: 1.10, fromX:  30, toX: -30, fromY:  12, toY: -12 },
  "kenburns-zoom-in-up":          { fromScale: 1.02, toScale: 1.13, fromX:   0, toX:   0, fromY:  10, toY: -10 },
  "kenburns-zoom-out-right":      { fromScale: 1.12, toScale: 1.00, fromX: -30, toX:  30, fromY:   0, toY:   0 },
  "kenburns-zoom-out-up":         { fromScale: 1.10, toScale: 1.00, fromX:   0, toX:   0, fromY:  10, toY: -10 },
  "kenburns-zoom-in-down-right":  { fromScale: 1.00, toScale: 1.10, fromX: -20, toX:  20, fromY: -16, toY:  16 },
  "kenburns-zoom-in-centered":    { fromScale: 1.03, toScale: 1.11, fromX:   0, toX:   0, fromY:   0, toY:   0 },
  "kenburns-zoom-out-down-left":  { fromScale: 1.11, toScale: 1.00, fromX:  20, toX: -20, fromY: -16, toY:  16 }
};

export function getPreset(name) {
  if (!(name in PRESETS)) throw new Error(`unknown preset: ${name}`);
  return PRESETS[name];
}
