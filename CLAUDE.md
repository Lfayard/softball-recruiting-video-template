# CLAUDE.md — Softball Recruiting Video

You are helping a high-school softball player build a **college recruiting highlight video**.
This repo is the editing engine; the player drops her clips into `assets/` and works with you to
assemble and fine-tune the video. Read this file fully, then read `data/timeline.json` before
making changes.

## What a recruiting video must do (this is NOT a hype/banquet reel)

College coaches watch these very differently from a highlight reel. Optimize for **them**:

1. **Lead with skills, best-first.** Coaches often watch only the first 30–60 seconds. Put the
   strongest clips first within each section. No slow emotional build, no long intro.
2. **Keep it short** — 3–4 minutes max. Fewer, better clips beat more clips.
3. **Open with an info card** (name, grad year, positions, bats/throws, height, GPA, key
   measurables, club/HS) and **close with a contact card** (email, phone, club, coach). Coaches
   pause these.
4. **Identify the player in every clip.** She must be findable: a consistent jersey #, a skill
   label on each clip, and ideally a **spotlight** (circle/arrow) on her at the clip's start
   (see "Extending" below — offer to add it).
5. **Organize by skill,** not chronologically: Hitting → Fielding → Throwing/Arm → Pitching (if
   she pitches) → Speed (60-yd). Use a section card before each.
6. **Show measurables.** Exit velo, bat speed, INF/OF throw velo, pop time (catchers), 60-yd
   dash, pitching velocities/movement. Label clips with the relevant number.
7. **Let the clip audio breathe** — coaches like hearing the bat. The music ducks under videos.
8. **Royalty-free music only, or none.** These get uploaded publicly (YouTube, SportsRecruits,
   etc.); commercial songs get muted/taken down. NEVER add a commercial track.

When she gives you raw clips, **ask**: her grad year, positions, bats/throws, measurables,
whether she pitches, and which clips are her strongest. Then propose a structure and build it.

## How the engine works

- **`data/timeline.json` is the single source of truth.** You assemble the video by editing it,
  not by editing the renderer. It has a `player` object (the info/contact card data), an optional
  `music` object, and an ordered `clips` array.
- `scripts/build-composition.mjs` reads it and emits `index.html` (a HyperFrames composition).
- HyperFrames renders `index.html` to MP4.

### `clips` array — one object per item, in play order

| Field | Applies to | Meaning |
|---|---|---|
| `type` | all | `"video"`, `"photo"`, or `"card"` |
| `id` | all | unique string |
| `dur` | all | videos/photos: a **relative weight** (auto-scaled so the total = `target_seconds`). Cards: a **fixed** number of seconds. |
| `url` | video/photo | local path, e.g. `assets/clips/Hitting_LiveAB_01.mp4` |
| `mediaStart` | video | seconds into the source clip to start (trim the lead-in) |
| `label` / `sublabel` | video/photo | lower-third skill label, e.g. `"HITTING"` / `"Live AB · Exit Velo 68 mph"` |
| `objectPosition` | photo | crop anchor: `center`, `top`, `top-edge`, `bottom`, `bottom-edge` |
| `motion` | photo | a Ken Burns preset or `"static"` |
| `card` | card | `"player-info"`, `"skill-section"`, or `"contact"` |
| `title`/`subtitle`/`kicker` | skill-section card | the section text |

### Cards (data-driven)

- **`player-info`** and **`contact`** pull from the top-level `player` object (name, gradYear,
  positions, batsThrows, height, gpa, club, hs, email, phone, coach, and a `measurables` array of
  `{label, value}`). Edit `player`, not the renderer.
- **`skill-section`** uses the clip's own `kicker`/`title`/`subtitle`.

### Music (optional)

Add `"music": { "url": "assets/music/track.mp3", "baselineVolume": 0.4, "fadeOutSeconds": 3 }`.
It auto-ducks under each video so clip audio is heard. **Royalty-free only.** Omit the key for no music.

## Workflow

```bash
npm install                 # first time (installs hyperframes)
npm run render:review       # build + draft render WITH a per-clip index/label overlay -> out/review.mp4
# ...watch out/review.mp4, tell Claude what to change, repeat...
npm run render:final        # high-quality 1080p/30 -> out/recruiting-video.mp4
```

`npm run build` just regenerates `index.html` (fast, no render). The `:review` overlay shows each
clip's index + filename so the player can say "clip 7 is too long / mislabeled."

## Common requests + how to handle them

- **"Add my clips"** — confirm her info, then write `clips` (cards + labeled video clips by skill).
  Use her real filenames under `assets/clips/`. Replace the `SAMPLE_*` placeholders.
- **"Reorder / drop / trim a clip"** — edit the `clips` array; use `mediaStart` + `dur` to trim.
- **"Fix the info card"** — edit the `player` object.
- **"It's too long"** — cut weaker clips; tighten `dur`.
- **"Recolor it"** — the accent is `#1e6ec2` in `scripts/lib/styles.mjs`; search/replace it.

## Extending (offer these when relevant)

- **Player spotlight** — a circle/arrow that identifies her in each clip (the #1 recruiting
  need). Not built in yet; you can add it as a per-clip overlay (`spotlight: {x, y, r}` in
  percent) drawn on a top track, fading in at the clip start. Add it to `emit` + `styles` +
  `schema`, mirroring how the clip label is emitted in `build-composition.mjs`.
- **Slow-motion** on a key mechanic, **multiple angles** of the same rep, a **radar/velo overlay**.

## Gotchas

- Photos require both `objectPosition` and `motion`; videos require `mediaStart`.
- `target_seconds` controls length — videos/photos scale to fill it; cards hold fixed `dur`.
- Always do a `render:review` (draft) before `render:final` — drafts are much faster to iterate.
- Keep the player **identifiable** and the video **short**. When in doubt, cut.
