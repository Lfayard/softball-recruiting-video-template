// All CSS for the reel. Inlined into the root index.html.

export function rootStyles() {
  return `
    body { margin: 0; background: #05080d; font-family: Impact, "Helvetica Neue", sans-serif; }
    .stage { position: relative; width: 1920px; height: 1080px; overflow: hidden; }

    /* Photo Ken Burns wrapper + image */
    .ken-wrap { position: absolute; inset: 0; overflow: hidden; opacity: 1; }
    .ken-flip { position: absolute; inset: 0; }  /* mirror target for flipH photos */
    .ken-wrap img.ken-img {
      position: absolute; inset: 0; width: 100%; height: 100%;
      object-fit: cover;
      will-change: transform;
    }

    /* Letterbox (portrait) photos */
    .letterbox-wrap { position: absolute; inset: 0; overflow: hidden; background: #05080d; }
    .letterbox-wrap .letterbox-bg {
      position: absolute; inset: 0; width: 100%; height: 100%;
      object-fit: cover; filter: blur(24px) brightness(0.85);
    }
    .letterbox-wrap .letterbox-fg {
      position: absolute; inset: 0; width: 100%; height: 100%;
      object-fit: contain;
    }

    /* Video wrapper — transparent so the 12 wrappers don't cover the stage
       when their <video> children are outside their data-start/data-duration
       window (Hyperframes only hides the <video>, not the styling wrapper). */
    .video-wrap {
      position: absolute; inset: 0; overflow: hidden; background: transparent;
    }
    .video-wrap video {
      width: 100%; height: 100%; object-fit: cover;
    }

    /* Letterbox (portrait/vertical) video — blurred cover bg + contained fg,
       mirrors the photo letterbox. Wrapper is TRANSPARENT (same reason as
       .video-wrap): Hyperframes only hides the <video>, not the wrapper, so an
       opaque wrapper would cover the stage for the whole reel. The blurred bg
       <video> fills the side gaps left by the contained fg. */
    .video-letterbox-wrap {
      position: absolute; inset: 0; overflow: hidden; background: transparent;
    }
    .video-letterbox-wrap .video-letterbox-bg {
      position: absolute; inset: 0; width: 100%; height: 100%;
      object-fit: cover; filter: blur(24px) brightness(0.85); z-index: 0;
    }
    .video-letterbox-wrap .video-letterbox-fg {
      position: absolute; inset: 0; width: 100%; height: 100%;
      object-fit: contain; z-index: 1;
    }

    /* Chyron (sustained lower-third) — narrower to leave room for player tag at bottom-right.
       z-index 30 keeps it above letterbox <video> elements, whose explicit z-index:1
       (which escapes into the root stacking context) otherwise buries the chyron — that
       was why the chyron was barely visible over the regional-championship video. */
    .chyron {
      position: absolute; left: 80px; bottom: 80px;
      width: 620px;
      background: rgba(8, 29, 45, 0.85);
      padding: 22px 28px;
      display: flex; align-items: flex-start; gap: 16px;
      color: #f1f5fa;
      border-radius: 4px;
      z-index: 30;
      will-change: transform, opacity;
    }
    .chyron .chyron-accent {
      flex: 0 0 6px;
      background: #1e6ec2;
      align-self: stretch;
    }
    .chyron .ch-line1 { font-size: 36px; line-height: 1.05; letter-spacing: 1px; }
    .chyron .ch-line2 { font-size: 52px; color: #1e6ec2; line-height: 1.0; margin-top: 8px; }
    .chyron .ch-date  { font-size: 16px; color: rgba(201, 211, 220, 0.7); margin-top: 12px; letter-spacing: 2px; }

    /* Player tag (bottom-right, appears over video clips with player attribution) */
    .player-tag {
      position: absolute; right: 80px; bottom: 80px;
      background: rgba(8, 29, 45, 0.85);
      padding: 22px 28px 22px 22px;
      display: flex; align-items: stretch; gap: 16px;
      color: #f1f5fa;
      border-radius: 4px;
      text-align: right;
      z-index: 30;
      will-change: opacity;
    }
    .player-tag .pt-accent { flex: 0 0 6px; background: #1e6ec2; }
    .player-tag .pt-text { display: flex; flex-direction: column; align-items: flex-end; }
    .player-tag .pt-num { font-size: 22px; color: #1e6ec2; letter-spacing: 2px; }
    .player-tag .pt-name { font-size: 38px; line-height: 1.0; letter-spacing: 1px; margin-top: 4px; }
    .player-tag .pt-hit { font-size: 16px; color: rgba(201, 211, 220, 0.85); margin-top: 8px; letter-spacing: 2px; }

    /* Full-screen stat/standings cards — above chyrons (z-index 30) and videos. */
    .team-stats, .card-screen {
      position: absolute; inset: 0;
      background: #05080d;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      color: #f1f5fa;
      padding: 48px 100px;
      gap: 20px;
      z-index: 50;
    }
    .team-stats .ts-title { font-size: 80px; letter-spacing: 6px; color: #f1f5fa; line-height: 1.0; }
    .team-stats .ts-sub   { font-size: 26px; letter-spacing: 4px; color: #1e6ec2; }
    .team-stats .ts-section { width: 1300px; }
    .team-stats .ts-section-label {
      font-size: 22px; letter-spacing: 6px; color: rgba(30, 110, 194, 0.95);
      text-align: center; padding: 14px 0 6px;
      border-top: 1px solid rgba(30, 110, 194, 0.4);
    }
    .team-stats .ts-big-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 14px 60px;
      margin-top: 18px;
    }
    .team-stats .ts-big-grid .ts-row .ts-val { font-size: 60px; }
    .team-stats .ts-big-grid .ts-row .ts-label { font-size: 22px; }
    .team-stats .ts-small-grid {
      display: grid; grid-template-columns: 1fr 1fr 1fr;
      gap: 10px 50px; margin-top: 12px;
    }
    .team-stats .ts-row {
      display: flex; justify-content: space-between; align-items: baseline;
      padding: 8px 0; border-bottom: 1px solid rgba(30, 110, 194, 0.25);
    }
    .team-stats .ts-label { font-size: 20px; letter-spacing: 2px; color: rgba(241, 245, 250, 0.85); }
    .team-stats .ts-val   { font-size: 38px; color: #1e6ec2; }

    /* Conference standings card — full ranked table (matches the league standings
       screenshot). Vernon Hills (us) highlighted as the top row. */
    .conf-standings .cs-kicker { font-size: 24px; letter-spacing: 5px; color: #1e6ec2; }
    .conf-standings .cs-title  { font-size: 76px; letter-spacing: 5px; line-height: 1; margin-top: 4px; }
    .conf-standings .cs-label  {
      font-size: 22px; letter-spacing: 6px; color: rgba(30, 110, 194, 0.95);
      width: 1180px; text-align: center; padding-top: 14px; margin: 20px 0 4px;
      border-top: 1px solid rgba(30, 110, 194, 0.4);
    }
    .conf-standings .cs-table { width: 1180px; }
    .conf-standings .cs-row {
      display: grid; grid-template-columns: 64px 1fr 200px 150px 120px 120px;
      align-items: center; padding: 13px 20px;
      border-bottom: 1px solid rgba(30, 110, 194, 0.18);
    }
    .conf-standings .cs-row.cs-head {
      font-size: 20px; letter-spacing: 3px; color: rgba(201, 211, 220, 0.65);
      border-bottom: 1px solid rgba(30, 110, 194, 0.45); padding-bottom: 8px;
    }
    .conf-standings .cs-rank { font-size: 28px; color: rgba(201, 211, 220, 0.55); }
    .conf-standings .cs-team { font-size: 32px; letter-spacing: 2px; text-align: left; }
    .conf-standings .cs-c    { font-size: 30px; text-align: right; color: #cdd6df; }
    .conf-standings .cs-row.cs-me {
      background: rgba(30, 110, 194, 0.18); border-radius: 4px;
      border-bottom-color: rgba(30, 110, 194, 0.45);
    }
    .conf-standings .cs-row.cs-me .cs-rank { color: #1e6ec2; }
    .conf-standings .cs-row.cs-me .cs-team { color: #ffffff; }
    .conf-standings .cs-row.cs-me .cs-c    { color: #1e6ec2; }
    .conf-standings .cs-foot {
      margin-top: 20px; font-size: 24px; letter-spacing: 4px; color: rgba(201, 211, 220, 0.85);
    }

    /* Broadcast title cards — Season Opener + 10-Game Win Streak. Radial spotlight on the
       deep-navy field, blue accent, oversized Impact numerals — matches the reel's look. */
    .so-card, .ws-card { background: radial-gradient(circle at 50% 40%, #0d2236 0%, #05080d 72%); gap: 0; }
    .so-card .so-kicker, .ws-card .ws-kicker {
      font-size: 26px; letter-spacing: 8px; color: #1e6ec2;
    }
    .so-card .so-title {
      font-size: 132px; letter-spacing: 6px; line-height: 1; color: #f1f5fa;
      margin-top: 20px; padding-bottom: 26px; border-bottom: 4px solid #1e6ec2;
    }
    .so-card .so-meta {
      font-size: 34px; letter-spacing: 5px; color: rgba(241, 245, 250, 0.92); margin-top: 30px;
    }
    .so-card .so-meta span { color: #1e6ec2; margin: 0 20px; }
    .ws-card .ws-kicker { margin-bottom: 30px; }
    .ws-card .ws-num {
      font-size: 320px; line-height: 0.8; color: #1e6ec2; letter-spacing: 2px;
      margin: 0 0 6px; text-shadow: 0 0 80px rgba(30, 110, 194, 0.5);
    }
    .ws-card .ws-label { font-size: 72px; letter-spacing: 12px; color: #f1f5fa; }

    /* IHSA Playoffs results card — checklist of the postseason run, broadcast style. */
    .ihsa-card { background: radial-gradient(circle at 50% 36%, #0d2236 0%, #05080d 72%); gap: 0; }
    .ihsa-card .ihsa-kicker { font-size: 24px; letter-spacing: 7px; color: #1e6ec2; }
    .ihsa-card .ihsa-title { font-size: 96px; letter-spacing: 5px; color: #f1f5fa; margin: 14px 0 40px; }
    .ihsa-card .ihsa-list { display: flex; flex-direction: column; gap: 22px; width: 1180px; }
    .ihsa-card .ihsa-row {
      display: grid; grid-template-columns: 90px 1fr auto; align-items: center; gap: 28px;
      font-size: 42px; letter-spacing: 2px; padding-bottom: 18px;
      border-bottom: 1px solid rgba(30, 110, 194, 0.3);
    }
    .ihsa-card .ihsa-row .ck { font-size: 50px; color: #5fd38a; text-align: center; }
    .ihsa-card .ihsa-row .rnd { color: #f1f5fa; text-align: left; }
    .ihsa-card .ihsa-row .opp { color: rgba(201, 211, 220, 0.8); font-size: 30px; letter-spacing: 3px; }
    .ihsa-card .ihsa-row.fin { border-bottom: none; }
    .ihsa-card .ihsa-row.fin .ck, .ihsa-card .ihsa-row.fin .rnd { color: #ffd34d; }

    /* Held title over a photo (the freeze-frame "THIS IS COUGAR SOFTBALL" celebration card).
       Matches the broadcast cards: Impact, off-white, blue accent rule. */
    .photo-title-wrap {
      position: absolute; inset: 0; display: flex; flex-direction: column;
      align-items: center; justify-content: flex-end; padding-bottom: 132px;
      z-index: 8; pointer-events: none;
    }
    /* Gradient darkens toward the bottom only — faces stay bright up top, words anchor below. */
    .photo-title-scrim {
      position: absolute; inset: 0;
      background: linear-gradient(to top, rgba(5, 8, 13, 0.90) 0%, rgba(5, 8, 13, 0.60) 24%, rgba(5, 8, 13, 0.12) 50%, transparent 66%);
    }
    .photo-title { position: relative; text-align: center; padding: 0 60px; }
    .photo-title .pt-kicker {
      font-size: 36px; letter-spacing: 14px; color: #f1f5fa; text-indent: 14px;
      text-shadow: 0 2px 16px rgba(0, 0, 0, 0.9); margin-bottom: 24px;
    }
    .photo-title .pt-line {
      font-size: 124px; line-height: 1; letter-spacing: 6px; color: #f1f5fa; white-space: nowrap;
      text-shadow: 0 4px 30px rgba(0, 0, 0, 0.92); padding-bottom: 26px; border-bottom: 5px solid #1e6ec2;
    }

    /* Intro / outro logo screens */
    .intro-stage, .outro-stage {
      position: absolute; inset: 0;
      background: #05080d;
      color: #f1f5fa;
    }
    /* Intro — two logos side by side, blue Cougar then the alternate. */
    .intro-stage {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
    }
    .intro-stage .intro-logo-row { display: flex; flex-direction: row; align-items: center; gap: 72px; }
    .intro-stage .intro-logo { width: 380px; height: auto; }
    .intro-stage .intro-alt-logo { width: 340px; height: auto; border-radius: 10px; }

    /* Outro — absolutely-positioned bands so the thank-you lines crossfade in the
       center without shifting the logo row (top) or the wordmark (bottom). */
    .outro-stage .outro-logo-row {
      position: absolute; left: 0; right: 0; top: 12%;
      display: flex; flex-direction: row; align-items: center; justify-content: center; gap: 64px;
    }
    .outro-stage .outro-logo { width: 300px; height: auto; }
    .outro-stage .outro-alt-logo { width: 270px; height: auto; border-radius: 10px; }
    .outro-stage .outro-line {
      position: absolute; left: 0; right: 0; top: 57%; transform: translateY(-50%);
      text-align: center; padding: 0 140px;
      font-size: 62px; letter-spacing: 3px; line-height: 1.15; color: #f1f5fa; opacity: 0;
    }
    .outro-stage .outro-line.ot-season { color: #1e6ec2; }
    .outro-stage .outro-wordmark { position: absolute; left: 0; right: 0; bottom: 13%; text-align: center; }
    .outro-stage .wm-1 { font-size: 44px; letter-spacing: 6px; }
    .outro-stage .wm-2 { font-size: 112px; color: #1e6ec2; letter-spacing: 4px; }

    /* Vignette + grain (optional, gives the film feel) */
    .vignette {
      position: absolute; inset: 0; pointer-events: none;
      box-shadow: inset 0 0 240px rgba(0, 0, 0, 0.6);
    }

    /* Fade-to-black overlay — a full-screen black plane (opacity 0 by default) that
       GSAP ramps to opaque as the post-outro ending tag finishes, then holds. Plain
       element like .vignette (NOT a Hyperframes .clip), driven entirely by the GSAP
       opacity tween, so its visibility isn't tied to a data-start window. */
    .fade-black {
      position: absolute; inset: 0; background: #000; opacity: 0;
      pointer-events: none; z-index: 2000;
    }

    /* Per-photo debug overlay — shows clip index + path so user can give
       per-image feedback ("photo 47 should be top-aligned"). Toggleable
       at build time via SHOW_DEBUG_OVERLAY env var. */
    .photo-overlay {
      position: absolute; top: 16px; right: 16px;
      padding: 8px 12px;
      background: rgba(0, 0, 0, 0.78);
      color: #f1f5fa;
      font-family: ui-monospace, "Menlo", monospace;
      font-size: 20px;
      letter-spacing: 0.5px;
      border-radius: 4px;
      pointer-events: none;
      z-index: 1000;
      max-width: 70%;
      word-break: break-all;
    }
    .photo-overlay.video-overlay {
      background: rgba(140, 32, 32, 0.85);  /* red-ish for videos */
    }

    /* ============ Recruiting cards + per-clip labels ============
       Accent color is #1e6ec2 — search/replace it to recolor for a school/club. */
    .player-info-card .pi-kicker { font-size: 30px; letter-spacing: 10px; color: #1e6ec2; }
    .player-info-card .pi-name { font-size: 132px; line-height: 1; letter-spacing: 4px; color: #f1f5fa; margin: 14px 0 22px; }
    .player-info-card .pi-facts { font-size: 34px; letter-spacing: 3px; color: rgba(241,245,250,0.92); display: flex; align-items: center; }
    .player-info-card .pi-dot { color: #1e6ec2; margin: 0 18px; }
    .player-info-card .pi-stats { display: flex; margin-top: 46px; }
    .player-info-card .pi-stat { display: flex; flex-direction: column; align-items: center; padding: 0 44px; border-right: 1px solid rgba(30,110,194,0.35); }
    .player-info-card .pi-stat:last-child { border-right: none; }
    .player-info-card .pi-v { font-size: 76px; line-height: 1; color: #1e6ec2; }
    .player-info-card .pi-l { font-size: 22px; letter-spacing: 3px; color: rgba(201,211,220,0.85); margin-top: 12px; }
    .player-info-card .pi-foot { margin-top: 46px; font-size: 28px; letter-spacing: 5px; color: rgba(201,211,220,0.85); display: flex; align-items: center; }

    .skill-section-card .sec-kicker { font-size: 28px; letter-spacing: 10px; color: #1e6ec2; margin-bottom: 16px; }
    .skill-section-card .sec-title { font-size: 150px; line-height: 1; letter-spacing: 5px; color: #f1f5fa; padding-bottom: 26px; border-bottom: 5px solid #1e6ec2; }
    .skill-section-card .sec-sub { font-size: 32px; letter-spacing: 4px; color: rgba(201,211,220,0.85); margin-top: 28px; }

    .contact-card .ct-kicker { font-size: 28px; letter-spacing: 9px; color: #1e6ec2; }
    .contact-card .ct-title { font-size: 104px; line-height: 1; letter-spacing: 3px; color: #f1f5fa; margin: 14px 0 40px; }
    .contact-card .ct-rows { display: flex; flex-direction: column; gap: 16px; min-width: 820px; }
    .contact-card .ct-row { display: grid; grid-template-columns: 240px 1fr; gap: 30px; align-items: center; font-size: 38px; letter-spacing: 2px; padding-bottom: 14px; border-bottom: 1px solid rgba(30,110,194,0.3); text-align: left; }
    .contact-card .ct-l { color: #1e6ec2; letter-spacing: 4px; font-size: 24px; }
    .contact-card .ct-v { color: #f1f5fa; }

    /* Per-clip lower-third skill label */
    .clip-label { position: absolute; left: 90px; bottom: 96px; display: flex; align-items: stretch; z-index: 8; pointer-events: none; }
    .clip-label .cl-accent { width: 8px; background: #1e6ec2; border-radius: 4px; margin-right: 22px; }
    .clip-label .cl-line { font-size: 56px; line-height: 1; letter-spacing: 3px; color: #f1f5fa; text-shadow: 0 2px 16px rgba(0,0,0,0.85); }
    .clip-label .cl-sub { font-size: 30px; letter-spacing: 3px; color: rgba(241,245,250,0.94); margin-top: 12px; text-shadow: 0 2px 14px rgba(0,0,0,0.9); }
  `;
}
