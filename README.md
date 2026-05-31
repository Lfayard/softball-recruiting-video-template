# Softball Recruiting Video — Template

Build a college softball **recruiting highlight video** with the help of Claude. Drop in your
clips, tell Claude about yourself, and iterate to a polished 1080p MP4 — **no video-editing
software and no coding required.** Built on [HyperFrames](https://www.npmjs.com/package/hyperframes).

---

## 🚀 Start here — just ask Claude

You don't need to know any code. The whole thing is a conversation:

1. **Install the basics** (one time): [Claude Code](https://claude.com/claude-code),
   [Node.js 22+](https://nodejs.org), and [git](https://git-scm.com). *(If anything's missing,
   Claude will tell you how to get it.)*
2. **Make an empty folder, open it in your terminal, and run `claude`** to start Claude Code.
3. **Copy–paste this message to Claude:**

   > I want to make a college softball recruiting video using this template:
   > **https://github.com/Lfayard/softball-recruiting-video-template**
   >
   > Please clone it into this folder, install it (`npm install`), read its `CLAUDE.md`, and then
   > walk me through adding my clips and building my video.

4. **Answer Claude's questions** — your grad year, position(s), bats/throws, height, GPA,
   measurables (exit velo, INF/OF velo, 60-yard time, pitching velo…), and which clips are your
   best.
5. **Drop your clips into the `assets/clips/` folder** when Claude asks. Name them by skill so
   they're easy to spot, e.g. `Hitting_LiveAB_01.mp4`, `Fielding_INF_DP.mp4`,
   `Pitching_Fastball_62.mp4`.
6. **Watch the draft and tell Claude what to change** — "make clip 3 shorter," "put fielding
   first," "fix my exit velo number." Repeat until it's right, then Claude renders the final MP4.

That's it. Claude follows the built-in playbook in [`CLAUDE.md`](CLAUDE.md), which knows how a
recruiting video should be made: **short, skills-first, with you clearly identified, an info card
up front and a contact card at the end, and royalty-free music.**

> 💡 Tip: after Claude clones the template, you can close Claude Code and re-open it **inside the
> new folder** so it automatically loads the instructions — or just keep going; Claude will read
> them either way.

---

## What you'll end up with

`Player-info card` (name, grad year, positions, measurables, contact) → your **best skills,
grouped** (Hitting → Fielding → Throwing / Pitching → Speed), each clip labeled with the skill +
a measurable → `Contact card`. About **3–4 minutes**, built to how college coaches actually watch
(they pause the info card and watch the first 30–60 seconds, so your best clips go first).

The template ships with a tiny placeholder demo, so right after setup you can run
`npm run render:review` and watch the structure before adding your own clips.

## The two commands you'll use

```bash
npm run render:review   # quick draft to review (adds a label on each clip) -> out/review.mp4
npm run render:final    # the final 1080p video                            -> out/recruiting-video.mp4
```

Claude runs these for you — you mostly just watch and give feedback.

## Want your own GitHub copy?

You **don't need a GitHub account** to make the video — letting Claude clone it (above) is enough.
If you'd like your own copy on GitHub to save your work: click **"Use this template"** at the top
of [the repo](https://github.com/Lfayard/softball-recruiting-video-template), then point Claude at
*your* new repo's URL instead.

## What's in the box

```
data/timeline.json          ← your video, top to bottom (Claude edits this for you)
assets/clips|photos|music/  ← your media goes here
CLAUDE.md                   ← the instructions Claude follows
scripts/                    ← the engine (you don't touch this)
```

## A few important notes

- **Royalty-free music only, or none.** These videos get uploaded publicly (YouTube,
  SportsRecruits, etc.); commercial songs get muted or taken down. Honestly, the clip audio (the
  crack of the bat) carries it great on its own.
- **Keep it short and lead with your best.** Fewer, stronger clips beat more clips.
- Want a **circle/arrow that points you out** in each clip, slow-mo on a swing, or a velo overlay?
  Just ask Claude — `CLAUDE.md` explains how it can add them.

## For the repo owner (one-time setup)

Push this folder to a GitHub repo, then **Settings → General → ✓ Template repository** so anyone
can use it. Licensed MIT — free to use, copy, and adapt.
