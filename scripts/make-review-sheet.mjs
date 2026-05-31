#!/usr/bin/env node
// Generate review-images.html — a numbered contact sheet of every clip, with the SAME
// #index + path shown by the in-render debug overlay, so photos can be reviewed and
// picked for removal WITHOUT waiting on a full render. Click a photo to toggle CUT;
// the marked numbers collect into a copyable list.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { computeTimings } from "./lib/timing.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HF_ROOT = path.resolve(__dirname, "..");
const t = JSON.parse(fs.readFileSync(path.resolve(HF_ROOT, "data/timeline.json"), "utf8"));
computeTimings(t.clips, { target_seconds: t.target_seconds, intro_seconds: t.intro_seconds, outro_seconds: t.outro_seconds + 9 });
t.clips.forEach((c, i) => { c._index = i + 1; });   // SAME numbering as the render overlay

const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = u => String(u).replace(/^assets\//, "");

const order = [], groups = {};
for (const c of t.clips) {
  if (!(c.gameSlug in groups)) { groups[c.gameSlug] = { clips: [], start: c._start, photos: 0 }; order.push(c.gameSlug); }
  groups[c.gameSlug].clips.push(c);
  if (c.type === "photo") groups[c.gameSlug].photos++;
}

let sections = "", gi = 0;
for (const slug of order) {
  const g = groups[slug]; gi++;
  let cards = "";
  for (const c of g.clips) {
    const lab = `<div class="lab"><span class="idx">#${c._index}</span> <span class="fn">${esc(strip(c.url || c.id))}</span></div>`;
    if (c.type === "photo") cards += `<div class="card" data-idx="${c._index}" onclick="tog(this)"><img loading="lazy" src="${esc(c.url)}" alt="">${lab}</div>`;
    else if (c.type === "video") cards += `<div class="card vid"><div class="ph">&#9654; VIDEO</div>${lab}</div>`;
    else cards += `<div class="card cardtype"><div class="ph">&#9638; ${esc(c.card || "CARD")}</div>${lab}</div>`;
  }
  sections += `<section class="game"><h2>#${gi}&nbsp;&nbsp;${esc(slug)}&nbsp;&nbsp;&mdash;&nbsp;&nbsp;${g.photos} pics&nbsp;&middot;&nbsp;@ ${fmt(g.start)}</h2><div class="grid">${cards}</div></section>\n`;
}

const totalPhotos = t.clips.filter(c => c.type === "photo").length;
const html = `<!doctype html><html><head><meta charset="utf8"><title>Review &mdash; pick images to cut</title>
<style>
 *{box-sizing:border-box} body{font-family:system-ui,Arial;margin:0;background:#0e1116;color:#e8edf2}
 header{position:sticky;top:0;background:#0b1320;padding:12px 16px;border-bottom:2px solid #1e6ec2;z-index:10}
 header h1{font-size:15px;margin:0 0 8px;font-weight:600}
 #bar{display:flex;gap:10px;align-items:center}
 #cutlist{flex:1;height:42px;resize:vertical;background:#000;color:#6fe3a8;border:1px solid #1e6ec2;border-radius:4px;font:13px/1.4 monospace;padding:6px}
 button{background:#1e6ec2;color:#fff;border:0;padding:9px 14px;border-radius:4px;cursor:pointer;font-size:13px}
 button.clear{background:#444}
 .count{color:#ffd34d;font-weight:700}
 section.game{padding:6px 16px 14px}
 section.game h2{font-size:13px;color:#9cc2ec;border-top:1px solid #283040;padding-top:12px;letter-spacing:.5px}
 .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
 .card{position:relative;background:#161b22;border:2px solid #283040;border-radius:6px;overflow:hidden;cursor:pointer;user-select:none}
 .card img,.card .ph{width:100%;height:140px;object-fit:cover;display:block}
 .card .ph{display:flex;align-items:center;justify-content:center;background:#241016;color:#f58ab5;font-weight:700;font-size:14px}
 .card.cardtype .ph{background:#10241a;color:#6fe3a8}
 .card .lab{padding:5px 7px;font-size:11px;line-height:1.3}
 .card .idx{font-weight:800;color:#ffd34d;font-size:14px}
 .card .fn{color:#9aa6b2;word-break:break-all}
 .card.vid,.card.cardtype{cursor:default}
 .card.cut{border-color:#ff4242}
 .card.cut img{filter:grayscale(1) brightness(.45)}
 .card.cut::after{content:"CUT";position:absolute;top:6px;right:6px;background:#ff4242;color:#fff;padding:2px 8px;border-radius:4px;font-weight:800;font-size:12px}
</style></head><body>
<header>
 <h1>Click a photo to mark it <b style="color:#ff6b6b">CUT</b>. &nbsp;<span class="count" id="cnt">0</span> marked of ${totalPhotos} photos.</h1>
 <div id="bar">
   <textarea id="cutlist" readonly placeholder="The numbers you mark collect here &mdash; hit Copy, then paste them back to me."></textarea>
   <button onclick="copyList()">Copy list</button>
   <button class="clear" onclick="clearAll()">Clear</button>
 </div>
</header>
${sections}
<script>
 const cut=new Set();
 function refresh(){const a=[...cut].sort((x,y)=>x-y);document.getElementById('cutlist').value=a.join(', ');document.getElementById('cnt').textContent=a.length;}
 function tog(el){const i=+el.dataset.idx;if(cut.has(i)){cut.delete(i);el.classList.remove('cut');}else{cut.add(i);el.classList.add('cut');}refresh();}
 function copyList(){const t=document.getElementById('cutlist');t.select();navigator.clipboard.writeText(t.value);}
 function clearAll(){cut.clear();document.querySelectorAll('.card.cut').forEach(e=>e.classList.remove('cut'));refresh();}
</script>
</body></html>`;
fs.writeFileSync(path.resolve(HF_ROOT, "review-images.html"), html);
console.log(`wrote review-images.html  (${t.clips.length} clips, ${totalPhotos} photos)`);
