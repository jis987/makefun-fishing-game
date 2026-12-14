// All canvas art for Lantern Lake: dusk sky, pine shore, lantern dock,
// cross-section water with fish shadows, HUD, tension gauge and screens.
import { SPECIES, RARITY_NAMES, RARITY_COLORS } from "./fish.js";

const W = 1280, H = 800, SURFACE = 318;
const INK = "#f6ead0", GOLD = "#ffd98a", DIM = "rgba(246,234,208,.72)";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(ctx, x, y, w, h, fill = "rgba(16,24,52,.82)") {
  rr(ctx, x, y, w, h, 16); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,.45)"; ctx.lineWidth = 1.5; ctx.stroke();
}
function text(ctx, s, x, y, size = 20, color = INK, align = "left", weight = "") {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillText(s, x, y);
}

function drawSky(ctx, g, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE);
  sky.addColorStop(0, "#1b2450"); sky.addColorStop(0.45, "#4a3a6e");
  sky.addColorStop(0.78, "#b45a4a"); sky.addColorStop(1, "#e8935a");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, SURFACE);
  // stars fading near horizon
  ctx.fillStyle = "rgba(255,246,220,.85)";
  for (let i = 0; i < 90; i++) {
    const x = (i * 173.3) % W, y = (i * 67.7) % 190;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + i));
    ctx.globalAlpha = tw * (1 - y / 230);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon + halo
  const halo = ctx.createRadialGradient(712, 86, 8, 1085, 92, 120);
  halo.addColorStop(0, "rgba(255,240,200,.5)"); halo.addColorStop(1, "rgba(255,240,200,0)");
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(712, 86, 120, 0, 7); ctx.fill();
  ctx.fillStyle = "#f7ead0"; ctx.beginPath(); ctx.arc(712, 86, 30, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(210,190,160,.5)";
  [[700, 75, 6], [722, 97, 5], [715, 72, 4]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
  // far mountains + pine shore
  ctx.fillStyle = "#3a3568";
  ctx.beginPath(); ctx.moveTo(0, SURFACE);
  [[0, 250], [180, 196], [340, 244], [520, 178], [700, 238], [880, 190], [1060, 242], [1280, 205], [1280, SURFACE]]
    .forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#232c52";
  ctx.beginPath(); ctx.moveTo(0, SURFACE);
  for (let x = 0; x <= W; x += 32) ctx.lineTo(x, SURFACE - 26 - 20 * Math.abs(Math.sin(x * 0.021)));
  ctx.lineTo(W, SURFACE); ctx.closePath(); ctx.fill();
  // pine silhouettes
  ctx.fillStyle = "#17203f";
  for (let i = 0; i < 46; i++) {
    const x = 300 + ((i * 211) % 960), hgt = 44 + ((i * 37) % 52), base = SURFACE - 4;
    ctx.beginPath();
    ctx.moveTo(x, base - hgt); ctx.lineTo(x - hgt * 0.24, base); ctx.lineTo(x + hgt * 0.24, base);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 2, base - 6, 4, 8);
  }
  // fireflies
  for (const f of g.fireflies) {
    const x = f.x + Math.sin(t * 0.6 * f.s + f.p) * 22;
    const y = f.y + Math.cos(t * 0.8 * f.s + f.p) * 12;
    const a = 0.25 + 0.75 * Math.abs(Math.sin(t * 1.7 + f.p * 3));
    ctx.fillStyle = `rgba(255,224,130,${a * 0.9})`;
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(255,224,130,${a * 0.18})`;
    ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
  }
}

function drawWater(ctx, g, t) {
  const water = ctx.createLinearGradient(0, SURFACE, 0, H);
  water.addColorStop(0, "#2e5f7a"); water.addColorStop(0.25, "#1d4468");
  water.addColorStop(0.7, "#122c4e"); water.addColorStop(1, "#0a1c38");
  ctx.fillStyle = water; ctx.fillRect(0, SURFACE, W, H - SURFACE);
  // sunset + moon reflection columns
  for (let i = 0; i < 46; i++) {
    const y = SURFACE + 8 + i * 10.5;
    const wob = Math.sin(t * 2 + i * 1.7) * (6 + i * 0.5);
    ctx.fillStyle = `rgba(255,${150 + (i % 5) * 12},90,${0.20 - i * 0.0035})`;
    ctx.fillRect(620 + wob - 70 + (i % 7) * 9, y, 90 - i, 3);
    ctx.fillStyle = `rgba(247,234,208,${0.16 - i * 0.003})`;
    ctx.fillRect(688 + Math.sin(t * 1.6 + i) * 14, y, 48 - i * 0.6, 3);
  }
  // god rays
  ctx.fillStyle = "rgba(255,190,120,.055)";
  for (const x of [480, 700, 940]) {
    ctx.beginPath(); ctx.moveTo(x, SURFACE); ctx.lineTo(x + 90, SURFACE);
    ctx.lineTo(x + 210, H); ctx.lineTo(x + 40, H); ctx.closePath(); ctx.fill();
  }
  // lake floor, rocks, weeds
  ctx.fillStyle = "#0d2340";
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 764 - 14 * Math.abs(Math.sin(x * 0.013 + 2)));
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,170,140,.55)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (let i = 0; i < 34; i++) {
    const x = 330 + ((i * 167) % 920), hgt = 40 + ((i * 53) % 90);
    ctx.beginPath(); ctx.moveTo(x, 772);
    ctx.quadraticCurveTo(x + Math.sin(t + i) * 9, 772 - hgt * 0.6, x + Math.sin(t * 0.8 + i * 2) * 14, 772 - hgt);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(70,95,125,.8)";
  [[420, 762, 34], [760, 770, 46], [1120, 758, 38], [590, 776, 26]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, 0, 7); ctx.fill();
  });
  // surface line + wavelets
  ctx.strokeStyle = "rgba(255,220,170,.75)"; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + Math.sin(x * 0.045 + t * 2.2) * 2.2;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = "rgba(190,225,245,.28)"; ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 197 + t * 26) % (W + 80)) - 40, y = SURFACE + 14 + (i % 6) * 22;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 + (i % 4) * 10, y); ctx.stroke();
  }
  // lily pads + lotus
  for (const [x, r] of [[520, 30], [585, 20], [1015, 34], [1085, 22], [735, 18]]) {
    const y = SURFACE + 4 + Math.sin(t * 1.8 + x) * 2;
    ctx.fillStyle = "#2e6b4f";
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0.35, 6.0); ctx.fill();
    ctx.fillStyle = "#3c8a66";
    ctx.beginPath(); ctx.ellipse(x - 3, y - 2, r * 0.7, r * 0.2, 0, 0.35, 6.0); ctx.fill();
  }
  ctx.fillStyle = "#f2a7bb";
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.ellipse(1015 + (i - 2) * 7, SURFACE - 6 - Math.abs(i - 2) * -2, 6, 11, (i - 2) * 0.4, 0, 7); ctx.fill();
  }
  // reeds at right shore
  ctx.strokeStyle = "#1d3a34"; ctx.lineWidth = 4;
  for (let i = 0; i < 16; i++) {
    const x = 1196 + i * 5.5, hgt = 90 + ((i * 41) % 70);
    ctx.beginPath(); ctx.moveTo(x, SURFACE + 26);
    ctx.quadraticCurveTo(x + Math.sin(t + i) * 6, SURFACE - hgt * 0.5, x + Math.sin(t * 0.7 + i) * 12, SURFACE - hgt);
    ctx.stroke();
  }
  // ripples + splashes
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(220,240,255,${Math.max(0, r.a)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, 7); ctx.stroke();
  }
  for (const s of g.splashes) {
    ctx.fillStyle = "rgba(225,245,255,.9)";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI, v = 46 + (i % 4) * 16;
      const x = s.x + Math.cos(a) * v * s.t, y = s.y - Math.sin(a) * v * s.t + 130 * s.t * s.t;
      ctx.beginPath(); ctx.arc(x, y, 2.6 - s.t * 1.6, 0, 7); ctx.fill();
    }
  }
}

export function drawFish(ctx, x, y, sp, dir, phase, scale = 1, alpha = 1, hooked = false) {
  const len = sp.size * scale, hgt = len * 0.27;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.globalAlpha = alpha;
  const wag = Math.sin(phase) * (hooked ? 0.34 : 0.2);
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.72, -hgt * 0.75 + wag * len * 0.3, -len * 0.78, -hgt * 0.8 + wag * len * 0.34);
  ctx.quadraticCurveTo(-len * 0.62, wag * len * 0.2, -len * 0.78, hgt * 0.8 + wag * len * 0.34);
  ctx.quadraticCurveTo(-len * 0.72, hgt * 0.75 + wag * len * 0.3, -len * 0.42, 0);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -hgt, 0, hgt);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.18, -hgt, -len * 0.3, -hgt * 0.62);
  ctx.quadraticCurveTo(-len * 0.5, 0, -len * 0.3, hgt * 0.62);
  ctx.quadraticCurveTo(len * 0.18, hgt, len * 0.52, 0);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.moveTo(-len * 0.12, -hgt * 0.72);
  ctx.quadraticCurveTo(len * 0.08, -hgt * 1.45, len * 0.24, -hgt * 0.66);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.5, -len * 0.12, -hgt * 0.72); ctx.fill();
  ctx.beginPath(); ctx.ellipse(len * 0.08, hgt * 0.42, len * 0.15, hgt * 0.34, 0.7 + wag, 0, 7); ctx.fill();
  // stripes / spots by species flavour
  ctx.strokeStyle = "rgba(20,30,50,.28)"; ctx.lineWidth = Math.max(2, len * 0.035);
  for (let i = 0; i < 3; i++) {
    const sx = len * (0.22 - i * 0.2);
    ctx.beginPath(); ctx.moveTo(sx, -hgt * 0.66);
    ctx.quadraticCurveTo(sx - len * 0.06, 0, sx, hgt * 0.66); ctx.stroke();
  }
  if (sp.id === "koi" || sp.id === "king") {
    ctx.fillStyle = sp.fin;
    [[0.24, -0.2, 0.13], [-0.08, 0.18, 0.16], [-0.3, -0.1, 0.1]].forEach(([fx, fy, fr]) => {
      ctx.beginPath(); ctx.ellipse(len * fx, hgt * fy, len * fr, hgt * fr * 1.5, 0.4, 0, 7); ctx.fill();
    });
  }
  if (sp.id === "catfish") { // whiskers
    ctx.strokeStyle = "rgba(230,235,240,.8)"; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(len * 0.48, hgt * 0.12 * s);
      ctx.quadraticCurveTo(len * 0.72, hgt * 0.4 * s, len * 0.86, hgt * 0.24 * s); ctx.stroke();
    }
  }
  if (sp.id === "king") { // lantern lure
    ctx.strokeStyle = "#8a5a14"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(len * 0.3, -hgt * 0.7);
    ctx.quadraticCurveTo(len * 0.55, -hgt * 1.7, len * 0.72, -hgt * 1.35); ctx.stroke();
    const glow = ctx.createRadialGradient(len * 0.72, -hgt * 1.25, 2, len * 0.72, -hgt * 1.25, 30);
    glow.addColorStop(0, "rgba(255,220,130,.95)"); glow.addColorStop(1, "rgba(255,220,130,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(len * 0.72, -hgt * 1.25, 30, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(len * 0.72, -hgt * 1.25, 6, 0, 7); ctx.fill();
  }
  // eye + mouth
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.18, Math.max(3, len * 0.055), 0, 7); ctx.fill();
  ctx.fillStyle = "#14213d"; ctx.beginPath(); ctx.arc(len * 0.38, -hgt * 0.18, Math.max(1.8, len * 0.03), 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(20,30,50,.55)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(len * 0.46, hgt * 0.14, len * 0.07, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function drawDock(ctx, g, t) {
  // wooden dock from the left
  ctx.fillStyle = "#4a3220"; ctx.fillRect(0, SURFACE - 6, 318, 16);
  ctx.fillStyle = "#5d4028";
  for (let x = 4; x < 312; x += 42) ctx.fillRect(x, SURFACE - 8, 38, 7);
  ctx.fillStyle = "#3a2718";
  for (const x of [36, 150, 286]) ctx.fillRect(x, SURFACE + 8, 14, 120);
  ctx.strokeStyle = "rgba(255,200,140,.25)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, SURFACE - 9); ctx.lineTo(318, SURFACE - 9); ctx.stroke();
  // lantern posts
  for (const x of [52, 292]) {
    ctx.fillStyle = "#2c1e12"; ctx.fillRect(x - 3, SURFACE - 96, 6, 90);
    const flick = 0.9 + 0.1 * Math.sin(t * 9 + x);
    const glow = ctx.createRadialGradient(x, SURFACE - 108, 4, x, SURFACE - 108, 74 * flick);
    glow.addColorStop(0, "rgba(255,205,110,.75)"); glow.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = glow; ctx.fillRect(x - 80, SURFACE - 190, 160, 170);
    ctx.fillStyle = "#241708"; rr(ctx, x - 13, SURFACE - 126, 26, 36, 6); ctx.fill();
    ctx.fillStyle = "#ffca6a"; rr(ctx, x - 9, SURFACE - 121, 18, 26, 4); ctx.fill();
    ctx.fillStyle = "#fff3cf"; ctx.beginPath(); ctx.ellipse(x, SURFACE - 108, 4.5, 8, 0, 0, 7); ctx.fill();
    // reflection
    ctx.fillStyle = "rgba(255,190,100,.20)";
    for (let i = 0; i < 7; i++) ctx.fillRect(x - 16 + Math.sin(t * 3 + i * 2) * 7, SURFACE + 14 + i * 17, 32 - i * 3, 3);
  }
  // bucket + tackle box
  ctx.fillStyle = "#7a4a2a"; rr(ctx, 108, SURFACE - 40, 44, 34, 5); ctx.fill();
  ctx.fillStyle = "#96603a"; ctx.fillRect(108, SURFACE - 40, 44, 8);
  ctx.fillStyle = "#31556e"; rr(ctx, 162, SURFACE - 34, 52, 28, 5); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(182, SURFACE - 26, 12, 6);
  // angler silhouette with hat, seated
  const ax = 232, ay = SURFACE - 10;
  const lean = g.mode === "reel" ? -7 : g.mode === "charging" ? 4 : 0;
  ctx.strokeStyle = "#1a1430"; ctx.lineCap = "round";
  ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(ax, ay - 58); ctx.lineTo(ax + lean, ay - 112); ctx.stroke(); // torso
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ax, ay - 56); ctx.lineTo(ax + 42, ay - 50); ctx.lineTo(ax + 48, ay - 6); ctx.stroke(); // leg
  ctx.beginPath(); ctx.moveTo(ax + lean, ay - 104); ctx.lineTo(ax + 34 + lean, ay - 82); ctx.stroke(); // arm to rod
  ctx.fillStyle = "#241a3e"; ctx.beginPath(); ctx.arc(ax + 3 + lean, ay - 128, 17, 0, 7); ctx.fill(); // head
  ctx.fillStyle = "#8a5a2a";
  ctx.beginPath(); ctx.ellipse(ax + 3 + lean, ay - 140, 30, 7, -0.06, 0, 7); ctx.fill(); // hat brim
  ctx.beginPath(); ctx.ellipse(ax + 3 + lean, ay - 146, 17, 11, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#c9553e"; ctx.fillRect(ax - 14 + lean, ay - 116, 30, 9); // scarf
  // rod
  const tip = g.rodTip();
  const bend = g.mode === "reel" ? (g.reel?.tension ?? 0) * 0.28 : g.mode === "charging" ? g.power * 0.12 : 4;
  ctx.strokeStyle = "#6e4a26"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(ax + 22, ay - 74);
  ctx.quadraticCurveTo((ax + tip.x) / 2, (ay - 74 + tip.y) / 2 - 8, tip.x, tip.y + bend * 0.4);
  ctx.stroke();
  ctx.fillStyle = "#c9a24b"; ctx.beginPath(); ctx.arc(ax + 40, ay - 66, 9, 0, 7); ctx.fill(); // reel
  ctx.fillStyle = "#8a6d2f"; ctx.beginPath(); ctx.arc(ax + 40, ay - 66, 4, 0, 7); ctx.fill();
  return { x: tip.x, y: tip.y + bend * 0.4 };
}

function drawLine(ctx, g, tip, t) {
  if (!g.bobber) return;
  const b = g.bobber;
  ctx.strokeStyle = "rgba(245,240,220,.85)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  if (g.mode === "fly") ctx.lineTo(b.x, b.y);
  else if (g.mode === "reel" && g.hooked) {
    ctx.quadraticCurveTo((tip.x + g.hooked.x) / 2, SURFACE - 30, g.hooked.x - g.hooked.dir * 10, g.hooked.y - 14);
  } else {
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) + 46, b.x, b.y - 8);
  }
  ctx.stroke();
  // bobber
  if (g.mode !== "reel") {
    ctx.fillStyle = "#e8e2d2"; ctx.beginPath(); ctx.arc(b.x, b.y, 9, 0, 7); ctx.fill();
    ctx.fillStyle = "#d94f3d"; ctx.beginPath(); ctx.arc(b.x, b.y - 2, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#ffd98a"; ctx.fillRect(b.x - 1.5, b.y - 20, 3, 11);
    ctx.beginPath(); ctx.arc(b.x, b.y - 22, 4, 0, 7); ctx.fill();
  }
  if (g.mode === "bite") {
    const s = 1 + Math.sin(t * 18) * 0.16;
    ctx.save(); ctx.translate(b.x, b.y - 74); ctx.scale(s, s);
    ctx.fillStyle = "#ffd54f"; ctx.strokeStyle = "#7a4a00"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); ctx.stroke();
    text(ctx, "!", 0, 3, 46, "#7a4a00", "center", "bold");
    ctx.restore();
    text(ctx, "STRIKE!", b.x, b.y - 122, 26, GOLD, "center", "bold");
  }
  if (g.mode === "wait") text(ctx, "…watch the bobber…", b.x, b.y - 52, 19, DIM, "center", "italic");
}

function drawAim(ctx, g, tip) {
  if (g.mode !== "aim" && g.mode !== "charging") return;
  // dotted trajectory preview
  const a = (g.angle * Math.PI) / 180;
  const speed = 330 + (g.mode === "charging" ? g.power : 55) * 6.4;
  let x = tip.x, y = tip.y, vx = Math.cos(a) * speed, vy = Math.sin(a) * speed;
  ctx.fillStyle = "rgba(255,230,170,.75)";
  for (let i = 0; i < 42; i++) {
    vy += 620 * 0.045; x += vx * 0.045; y += vy * 0.045;
    if (y > SURFACE) break;
    if (i % 2 === 0) { ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }
  }
  // landing ring
  ctx.strokeStyle = "rgba(255,217,138,.8)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(Math.min(x, W - 30), SURFACE + 3, 30, 8, 0, 0, 7); ctx.stroke();
  const depthWord = x > 980 ? "DEEP WATER — rare shadows" : x > 700 ? "mid-lake" : "the shallows";
  text(ctx, depthWord, Math.min(x, W - 130), SURFACE - 26, 18, GOLD, "center", "italic");
  if (g.mode === "charging") {
    panel(ctx, 470, 648, 340, 54);
    text(ctx, "CAST POWER", 640, 664, 16, DIM, "center", "bold");
    rr(ctx, 492, 678, 296, 14, 7); ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fill();
    const grad = ctx.createLinearGradient(492, 0, 788, 0);
    grad.addColorStop(0, "#8fd18b"); grad.addColorStop(0.65, "#ffd54f"); grad.addColorStop(1, "#e05a4a");
    rr(ctx, 492, 678, 296 * g.power / 100, 14, 7); ctx.fillStyle = grad; ctx.fill();
  } else {
    text(ctx, "Aim with mouse / ↑↓ — hold SPACE or mouse to charge", 640, 676, 21, INK, "center");
  }
}

function drawReelGauge(ctx, g) {
  if (g.mode !== "reel" || !g.reel || !g.hooked) return;
  const r = g.reel;
  panel(ctx, 390, 618, 500, 118);
  text(ctx, `REELING — ${g.hooked.sp.name} · ${g.hooked.kg.toFixed(2)} kg`, 640, 640, 21, GOLD, "center", "bold");
  // tension bar with green zone
  const bx = 430, bw = 420;
  rr(ctx, bx, 660, bw, 20, 9); ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fill();
  ctx.fillStyle = "rgba(224,90,74,.75)"; rr(ctx, bx + bw * 0.86, 660, bw * 0.14, 20, 9); ctx.fill();
  ctx.fillStyle = "rgba(143,209,139,.85)"; ctx.fillRect(bx + bw * 0.3, 660, bw * 0.52, 20);
  ctx.fillStyle = "rgba(111,195,223,.7)"; ctx.fillRect(bx, 660, bw * 0.12, 20);
  const tx = bx + bw * Math.min(100, r.tension) / 100;
  ctx.fillStyle = "#fff"; ctx.beginPath();
  ctx.moveTo(tx, 658); ctx.lineTo(tx - 7, 648); ctx.lineTo(tx + 7, 648); ctx.closePath(); ctx.fill();
  ctx.fillRect(tx - 2, 658, 4, 24);
  text(ctx, "slack", bx + 24, 694, 14, "#9fd4e8", "center");
  text(ctx, "TENSION — keep it in the green", 640, 694, 15, DIM, "center", "bold");
  text(ctx, "SNAP!", bx + bw - 26, 694, 14, "#ff9a8a", "center", "bold");
  // distance progress
  rr(ctx, bx, 708, bw, 12, 6); ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fill();
  rr(ctx, bx, 708, bw * (1 - r.dist / 100), 12, 6); ctx.fillStyle = GOLD; ctx.fill();
  text(ctx, r.surge > 0 ? "IT SURGES — ease off!" : "hold to reel · release to ease tension", 640, 734, 16, r.surge > 0 ? "#ff9a8a" : INK, "center", "italic");
}

function drawHUD(ctx, g) {
  panel(ctx, 18, 16, 430, 86);
  const mm = Math.floor(g.timeLeft / 60), ss = Math.floor(g.timeLeft % 60);
  text(ctx, "LANTERN LAKE", 38, 42, 24, GOLD, "left", "bold");
  text(ctx, `⏱ ${mm}:${String(ss).padStart(2, "0")}   🎣 ${g.caught} caught   ★ ${g.score.toLocaleString()}`, 38, 76, 21, INK);
  panel(ctx, 862, 16, 400, 86);
  text(ctx, g.combo > 1 ? `COMBO ×${g.combo}  🔥` : "combo —", 882, 42, 21, g.combo > 1 ? "#ffb36b" : DIM, "left", "bold");
  text(ctx, g.bestCatch ? `best: ${g.bestCatch.sp.name} ${g.bestCatch.kg.toFixed(2)} kg` : "best: —  (L = catch log)", 882, 76, 19, INK);
  if (g.toastT > 0 && g.toast) {
    ctx.font = "italic 22px Georgia, serif";
    const w = ctx.measureText(g.toast).width + 44;
    panel(ctx, 640 - w / 2, 118, w, 44, "rgba(16,24,52,.78)");
    text(ctx, g.toast, 640, 141, 22, INK, "center", "italic");
  }
}

function drawLog(ctx, g) {
  ctx.fillStyle = "rgba(6,10,28,.72)"; ctx.fillRect(0, 0, W, H);
  panel(ctx, 300, 96, 680, 600);
  text(ctx, "📒  THE DUSK CATCH LOG", 640, 140, 32, GOLD, "center", "bold");
  text(ctx, "what the evening was worth", 640, 172, 18, DIM, "center", "italic");
  let y = 222;
  for (const sp of SPECIES) {
    const e = g.log[sp.id];
    drawFish(ctx, 408, y, sp, 1, 1.2, 0.62, e.count ? 1 : 0.22);
    text(ctx, e.count ? sp.name : "— undiscovered —", 478, y - 12, 21, e.count ? INK : DIM, "left", "bold");
    text(ctx, RARITY_NAMES[sp.rarity], 478, y + 14, 16, RARITY_COLORS[sp.rarity]);
    text(ctx, e.count ? `×${e.count}   best ${e.bestKg.toFixed(2)} kg   ${sp.pts} pts base` : "still out there in the dark…",
      940, y, 19, e.count ? INK : DIM, "right");
    y += 56;
  }
  text(ctx, `Total  ★ ${g.score.toLocaleString()}   ·   ${g.caught} fish   ·   best combo ×${Math.max(1, g.bestCombo)}   ·   casts ${g.casts}   ·   lost ${g.escapes}`,
    640, y + 16, 20, GOLD, "center", "bold");
  text(ctx, "press L or click to return to the dock", 640, y + 48, 16, DIM, "center", "italic");
}

function drawCatchCard(ctx, g, t) {
  if (g.mode !== "catch" || !g.lastCatch) return;
  const c = g.lastCatch;
  ctx.fillStyle = "rgba(6,10,28,.45)"; ctx.fillRect(0, 0, W, H);
  panel(ctx, 390, 170, 500, 430, "rgba(18,26,56,.94)");
  text(ctx, c.isNew ? "✨ NEW SPECIES! ✨" : "🎣 CAUGHT!", 640, 216, 34, GOLD, "center", "bold");
  // sparkles
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4 + t * 1.4, rad = 120 + (i % 4) * 26;
    ctx.fillStyle = `rgba(255,220,140,${0.35 + 0.4 * Math.abs(Math.sin(t * 3 + i))})`;
    ctx.beginPath(); ctx.arc(640 + Math.cos(a) * rad, 330 + Math.sin(a) * rad * 0.55, 3, 0, 7); ctx.fill();
  }
  drawFish(ctx, 640, 332, c.sp, 1, t * 6, 1.9);
  text(ctx, c.sp.name, 640, 438, 38, INK, "center", "bold");
  text(ctx, `${RARITY_NAMES[c.sp.rarity]}  ·  ${c.kg.toFixed(2)} kg${c.isBest ? "  ·  personal best!" : ""}`,
    640, 476, 22, RARITY_COLORS[c.sp.rarity], "center");
  text(ctx, `+${c.pts.toLocaleString()} points${g.combo > 1 ? `   (combo ×${g.combo})` : ""}`, 640, 516, 26, GOLD, "center", "bold");
  text(ctx, `★ ${g.score.toLocaleString()}   ·   🎣 ${g.caught} in the log   ·   ⏱ ${Math.ceil(g.timeLeft)}s of dusk left`, 640, 552, 19, DIM, "center");
  text(ctx, "click / SPACE to cast again", 640, 580, 17, DIM, "center", "italic");
}

function drawTitle(ctx, g, t) {
  ctx.fillStyle = "rgba(8,12,34,.38)"; ctx.fillRect(0, 0, W, H);
  text(ctx, "🏮 LANTERN LAKE 🏮", 640, 148, 64, GOLD, "center", "bold");
  text(ctx, "— The Dusk Catch —", 640, 198, 30, INK, "center", "italic");
  panel(ctx, 340, 238, 600, 252);
  const lines = [
    ["🎣  Aim with the mouse, HOLD to charge, release to cast.", INK],
    ["🐟  Fish shadows gather under your bobber — deeper,", INK],
    ["      farther casts draw rarer shadows.", INK],
    ["❗  Strike the instant the ! flashes.", GOLD],
    ["🧵  Hold to reel, but keep tension in the GREEN:", INK],
    ["      too tight snaps the line, too slack shakes free.", INK],
    ["📒  Fill the catch log before dusk runs out (3:00).", INK],
  ];
  lines.forEach(([s, c], i) => text(ctx, s, 386, 272 + i * 31, 21, c));
  const pulse = 0.75 + 0.25 * Math.sin(t * 3.2);
  ctx.globalAlpha = pulse;
  text(ctx, "— click or press SPACE to begin —", 640, 540, 27, GOLD, "center", "bold");
  ctx.globalAlpha = 1;
  text(ctx, "H help · L catch log · P pause · M mute · R restart", 640, 584, 17, DIM, "center");
}

function drawOver(ctx, g) {
  ctx.fillStyle = "rgba(6,10,28,.62)"; ctx.fillRect(0, 0, W, H);
  panel(ctx, 330, 150, 620, 470);
  text(ctx, "🌙  NIGHT FALLS ON THE LAKE", 640, 204, 36, GOLD, "center", "bold");
  const found = SPECIES.filter((s) => g.log[s.id].count > 0).length;
  const grade = g.score >= 6000 ? "S — Legend of the Lake" : g.score >= 4000 ? "A — Master Angler"
    : g.score >= 2500 ? "B — Lantern Keeper" : g.score >= 1200 ? "C — Dusk Fisher" : "D — The fish send their regards";
  text(ctx, grade, 640, 256, 28, INK, "center", "bold");
  const rows = [
    `★ Score            ${g.score.toLocaleString()}`,
    `🎣 Fish landed     ${g.caught} of ${g.casts} casts`,
    `📒 Species found   ${found} / ${SPECIES.length}`,
    `🔥 Best combo      ×${Math.max(1, g.bestCombo)}`,
    g.bestCatch ? `🏆 Best catch      ${g.bestCatch.sp.name}, ${g.bestCatch.kg.toFixed(2)} kg` : "🏆 Best catch      —",
    `💨 Fish lost       ${g.escapes}`,
  ];
  rows.forEach((s, i) => text(ctx, s, 440, 312 + i * 40, 23, INK));
  text(ctx, "press R or click for another dusk", 640, 578, 20, GOLD, "center", "italic");
}

function drawHelp(ctx) {
  ctx.fillStyle = "rgba(6,10,28,.72)"; ctx.fillRect(0, 0, W, H);
  panel(ctx, 320, 140, 640, 500);
  text(ctx, "HOW TO FISH LANTERN LAKE", 640, 192, 30, GOLD, "center", "bold");
  const lines = [
    "Mouse / ↑ ↓ ....... aim the cast (farther = deeper = rarer)",
    "Hold SPACE / mouse  charge cast power, release to throw",
    "Wait .............. a shadow circles the bobber, nibbles…",
    "Press on ! ........ strike! Too early or too late loses it",
    "Hold to reel ...... tension rises; release to ease it",
    "Green zone ........ keep tension there; red snaps the line,",
    "                    slack lets the fish shake free",
    "Surges ............ the fish lunges — ease off or snap",
    "L catch log · P pause · M mute · R restart the dusk",
    "",
    "Eight species live here, from Ember Minnow to the",
    "legendary Old Lantern King. Combos multiply points.",
  ];
  lines.forEach((s, i) => text(ctx, s, 380, 244 + i * 32, 20, INK));
}

export function drawScene(ctx, g, t) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, g, t);
  drawWater(ctx, g, t);
  // free-swimming fish (shadows with colour), hooked fish brighter
  for (const f of g.fish) {
    if (f.state === "curious") drawFish(ctx, f.x, f.y, f.sp, f.dir, f.phase, f.scale, 0.95);
    else drawFish(ctx, f.x, f.y, f.sp, f.dir, f.phase, f.scale, 0.62);
  }
  if (g.hooked) drawFish(ctx, g.hooked.x, g.hooked.y, g.hooked.sp, g.hooked.dir, g.hooked.phase, g.hooked.scale, 1, true);
  const tip = drawDock(ctx, g, t);
  drawLine(ctx, g, tip, t);
  drawAim(ctx, g, tip);
  drawReelGauge(ctx, g);
  if (g.mode !== "title") drawHUD(ctx, g);
  drawCatchCard(ctx, g, t);
  if (g.mode === "title") drawTitle(ctx, g, t);
  if (g.mode === "over") drawOver(ctx, g);
  if (g.showLog) drawLog(ctx, g);
  if (g.showHelp) drawHelp(ctx);
  if (g.paused) {
    ctx.fillStyle = "rgba(6,10,28,.55)"; ctx.fillRect(0, 0, W, H);
    text(ctx, "⏸ PAUSED", 640, 380, 52, GOLD, "center", "bold");
    text(ctx, "press P or click to resume", 640, 436, 20, DIM, "center", "italic");
  }
}
