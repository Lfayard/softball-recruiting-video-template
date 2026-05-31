# Softball Recruiting Video — Template

A reusable, **Claude-assisted** template for building a college softball **recruiting highlight
video**. Drop in your clips, tell Claude about yourself and which clips are best, and iterate to a
polished 1080p MP4. Built on [HyperFrames](https://www.npmjs.com/package/hyperframes) (an
HTML/GSAP → MP4 renderer) — the same engine used for a full season banquet reel, retuned for
recruiting.

> **Recruiting videos are their own thing.** Coaches watch the first 30–60 seconds, want to find
> you fast, and care about skills + measurables — not flashy editing. This template is built around
> those rules (info card first, skills best-first, clips labeled, royalty-free music). The details
> live in [`CLAUDE.md`](CLAUDE.md).

## Quick start (for the player)

1. **Get the repo** — click **"Use this template"** on GitHub (or clone it), then:
   ```bash
   cd softball-recruiting-video
   npm install
   ```
2. **Add your clips** to `assets/`:
   - `assets/clips/` — your video clips (hitting, fielding, throwing, pitching, speed)
   - `assets/photos/` — optional action photos
   - `assets/music/` — optional **royalty-free** track (these videos get uploaded publicly)
   Name clips by skill so they're easy to find, e.g. `Hitting_LiveAB_01.mp4`,
   `Fielding_INF_DP.mp4`, `Pitching_Fastball_62.mp4`.
3. **Open Claude Code** in this folder and tell it about yourself:
   > "I'm a 2027 SS/2B, R/R, 5'7", 4.0 GPA. Exit velo 68, INF velo 62, 60 in 7.9. Here are my
   > clips — feature the hitting first."
   Claude reads `CLAUDE.md`, updates your info card, and assembles `data/timeline.json`.
4. **Preview + iterate:**
   ```bash
   npm run render:review   # draft render with a clip-by-clip overlay -> out/review.mp4
   ```
   Watch it, tell Claude what to change ("clip 5 is too long," "swap the order"), repeat.
5. **Render the final:**
   ```bash
   npm run render:final    # 1080p/30 -> out/recruiting-video.mp4
   ```

The template ships with a **working demo** (placeholder clips + `JANE DOE` info) so you can run
`npm install && npm run render:review` immediately and see the structure before adding your own.

## What's in the box

```
data/timeline.json     ← the edit list (your video, top to bottom). The source of truth.
scripts/               ← the engine (build + HyperFrames libs). You rarely touch these.
assets/clips|photos|music|logo/   ← your media goes here
CLAUDE.md              ← how Claude should help you (the recruiting rules + the schema)
```

## The structure it builds

`Player-info card` → `HITTING` (section card + your best hitting clips) → `FIELDING` → `THROWING /
PITCHING` → `SPEED` → `Contact card`. Each clip gets a lower-third skill label (e.g. "HITTING ·
Exit Velo 68 mph"). You and Claude decide the order and what to feature.

## Setting this up as a GitHub template (one time, for whoever owns the repo)

1. Push this folder to a new GitHub repo.
2. In the repo: **Settings → General → ✓ Template repository**.
3. Now anyone (your daughter, a teammate) can click **"Use this template"** to spin up their own
   clean copy, drop in their clips, and build their own video.

## Notes

- **Royalty-free music only.** Commercial songs get muted/removed on upload. Omit music entirely
  and the clip audio carries the video — that's perfectly normal for recruiting.
- Keep it **short** (3–4 min) and lead with your **best** clips.
- Want a circle/arrow that points you out in each clip, slow-mo on a swing, or a velo overlay?
  Ask Claude — `CLAUDE.md` explains how it can add them.
