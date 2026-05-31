// Emit standalone HTML files for intro and outro sub-comps.

export function emitIntroHtml(introSeconds) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <style>
    body { margin: 0; background: #05080d; }
    .intro-stage { position: relative; width: 1920px; height: 1080px;
                   display: flex; align-items: center; justify-content: center; }
    .intro-stage img.logo { width: 420px; height: auto; opacity: 0; }
  </style>
</head>
<body>
  <template id="intro">
    <div class="intro-stage" data-composition-id="intro" data-start="0"
         data-width="1920" data-height="1080" data-duration="${introSeconds}">
      <img id="intro-logo" class="logo intro-logo clip" src="../assets/vhhs-logo.png"
           data-start="0" data-duration="${introSeconds}" data-track-index="0" />
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      tl.from(".intro-logo", { opacity: 0, scale: 0.92, duration: 0.5, ease: "power2.out" }, 0);
      tl.to  (".intro-logo", { opacity: 1, duration: 0 }, 0.5);
      tl.to  (".intro-logo", { opacity: 0, duration: 0.4, ease: "power2.in" }, ${introSeconds - 0.4});
      window.__timelines = window.__timelines || {};
      window.__timelines["intro"] = tl;
    </script>
  </template>
</body>
</html>`;
}

export function emitOutroHtml(outroSeconds) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <style>
    body { margin: 0; background: #05080d; }
    .outro-stage { position: relative; width: 1920px; height: 1080px;
                   display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .outro-stage img.logo { width: 300px; height: auto; opacity: 0; }
    .outro-stage .wordmark { margin-top: 40px; text-align: center; color: #f1f5fa;
                             font-family: Impact, sans-serif; opacity: 0; }
    .outro-stage .wm-1 { font-size: 84px; }
    .outro-stage .wm-2 { font-size: 160px; color: #1e6ec2; }
  </style>
</head>
<body>
  <template id="outro">
    <div class="outro-stage" data-composition-id="outro" data-start="0"
         data-width="1920" data-height="1080" data-duration="${outroSeconds}">
      <img id="outro-logo" class="logo outro-logo clip" src="../assets/vhhs-logo.png"
           data-start="0" data-duration="${outroSeconds}" data-track-index="0" />
      <div id="outro-wordmark" class="wordmark outro-wordmark clip"
           data-start="0" data-duration="${outroSeconds}" data-track-index="1">
        <div class="wm-1">COUGAR SOFTBALL</div>
        <div class="wm-2">2026</div>
      </div>
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      tl.from(".outro-logo",     { opacity: 0, scale: 0.92, duration: 0.6, ease: "power2.out" }, 0);
      tl.from(".outro-wordmark", { opacity: 0, y: 20, duration: 0.5, ease: "power3.out" }, 0.3);
      window.__timelines = window.__timelines || {};
      window.__timelines["outro"] = tl;
    </script>
  </template>
</body>
</html>`;
}
