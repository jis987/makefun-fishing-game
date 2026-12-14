// Lantern Lake — The Dusk Catch. Game state, input and the cast/bite/reel loop.
// A lantern-lit lake at dusk in cross-section: charge a cast from the dock,
// watch fish shadows gather under the bobber, strike on the bite, then work
// the reel keeping line tension in the green until the fish is landed.
import { LakeAudio } from "./audio.js";
import { SPECIES, RARITY_NAMES, LakeFish, rollWeight } from "./fish.js";
import { drawScene } from "./render.js";

export const W = 1280, H = 800, SURFACE = 318, FLOOR = 762;
const DAY_SECONDS = 180;

function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas; this.ctx = canvas.getContext("2d");
    this.audio = new LakeAudio();
    this.rng = mulberry(20261214);
    this.resetDay();
    this.mode = "title"; // title|aim|charging|fly|wait|bite|reel|catch|over
    this.paused = false; this.showHelp = false; this.showLog = false;
    this.mouse = { x: 800, y: 300, down: false };
    this.keys = new Set();
    this.toast = ""; this.toastT = 0;
    this.bindInput();
    this.applyScene();
    this.last = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  }
  resetDay() {
    this.timeLeft = DAY_SECONDS; this.score = 0; this.caught = 0;
    this.combo = 0; this.bestCombo = 0; this.bestCatch = null;
    this.log = {}; for (const s of SPECIES) this.log[s.id] = { count: 0, bestKg: 0 };
    this.angle = -46; this.power = 0; this.chargeDir = 1;
    this.bobber = null; this.hooked = null; this.lastCatch = null;
    this.fish = Array.from({ length: 14 }, () => new LakeFish(this.rng, W, SURFACE, FLOOR));
    this.ripples = []; this.splashes = []; this.fireflies = Array.from({ length: 42 }, () => ({
      x: this.rng() * W, y: 90 + this.rng() * 240, p: this.rng() * 6.28, s: 0.5 + this.rng(),
    }));
    this.reel = null; this.waitT = 0; this.biteT = 0; this.nibbles = 0;
    this.casts = 0; this.escapes = 0;
  }
  rodTip() {
    const a = (this.angle * Math.PI) / 180;
    return { x: 238 + Math.cos(a) * 150, y: 252 + Math.sin(a) * 150 };
  }
  applyScene() {
    const scene = new URLSearchParams(location.hash.slice(1)).get("scene");
    if (!scene) return;
    this.demoScene = scene;
    if (scene === "title") { this.mode = "title"; }
    if (scene === "cast") {
      this.mode = "wait"; this.casts = 3; this.score = 640; this.caught = 2; this.combo = 2;
      this.timeLeft = 132; this.angle = -38;
      this.bobber = { x: 905, y: SURFACE, vx: 0, vy: 0, landed: true };
      this.ripples.push({ x: 905, y: SURFACE, r: 26, a: 0.7 }, { x: 905, y: SURFACE, r: 52, a: 0.4 });
      const f = this.fish[0]; f.x = 862; f.y = SURFACE + 74; f.dir = 1; f.state = "curious";
      const g = this.fish[1]; g.x = 985; g.y = SURFACE + 150; g.dir = -1;
    }
    if (scene === "reel") {
      this.mode = "reel"; this.score = 1280; this.caught = 4; this.combo = 3; this.timeLeft = 96;
      const sp = SPECIES[5];
      this.hooked = { sp, kg: 4.26, x: 820, y: SURFACE + 190, dir: -1, phase: 1.2, scale: 1.15, state: "hooked" };
      this.bobber = { x: 820, y: SURFACE + 8, vx: 0, vy: 0, landed: true };
      this.reel = { dist: 46, tension: 62, surge: 0.7, surgeT: 1.2, slackT: 0, dangerT: 0 };
      this.splashes.push({ x: 820, y: SURFACE, t: 0.4 });
    }
    if (scene === "catch") {
      this.mode = "catch"; this.score = 2140; this.caught = 6; this.combo = 4; this.bestCombo = 4; this.timeLeft = 74;
      const sp = SPECIES[4];
      this.lastCatch = { sp, kg: 2.48, pts: 1044, isNew: true, isBest: true };
      this.bestCatch = this.lastCatch;
      this.log[sp.id] = { count: 1, bestKg: 2.48 };
      this.log.perch = { count: 3, bestKg: 0.92 }; this.log.trout = { count: 2, bestKg: 1.87 };
      this.bobber = null;
    }
  }
  bindInput() {
    const pos = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
    };
    this.canvas.addEventListener("mousemove", (e) => {
      this.mouse = { ...this.mouse, ...pos(e) };
      if (this.mode === "aim" || this.mode === "charging") {
        const dx = this.mouse.x - 238, dy = this.mouse.y - 252;
        this.angle = Math.max(-72, Math.min(-12, Math.atan2(dy, Math.max(40, dx)) * 180 / Math.PI));
      }
    });
    this.canvas.addEventListener("mousedown", (e) => { this.mouse.down = true; this.press(); });
    window.addEventListener("mouseup", () => { if (this.mouse.down) { this.mouse.down = false; this.release(); } });
    window.addEventListener("keydown", (e) => {
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code);
      if (e.code === "KeyM") { this.audio.muted = !this.audio.muted; this.say(this.audio.muted ? "Sound off" : "Sound on"); }
      if (e.code === "KeyP" || e.code === "Escape") { this.paused = !this.paused; }
      if (e.code === "KeyH") this.showHelp = !this.showHelp;
      if (e.code === "KeyL" || e.code === "Tab") { e.preventDefault(); this.showLog = !this.showLog; }
      if (e.code === "KeyR" && (this.mode === "over" || this.mode === "aim")) this.startDay();
      if (e.code === "Space" || e.code === "Enter") this.press();
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
      if (e.code === "Space") this.release();
    });
  }
  say(text) { this.toast = text; this.toastT = 2.6; }
  startDay() { this.resetDay(); this.mode = "aim"; this.paused = false; this.showLog = false; this.say("Dusk is falling — cast far, cast deep!"); }
  press() {
    this.audio.ensure();
    if (this.paused || this.showHelp) { this.paused = false; this.showHelp = false; return; }
    if (this.showLog) { this.showLog = false; return; }
    if (this.mode === "title" || this.mode === "over") { this.startDay(); return; }
    if (this.mode === "catch") { this.mode = this.timeLeft > 0 ? "aim" : "over"; return; }
    if (this.mode === "aim") { this.mode = "charging"; this.power = 0; this.chargeDir = 1; return; }
    if (this.mode === "wait") { // struck too early
      this.audio.escape(); this.combo = 0; this.escapes++;
      this.say("Too soon! The shadow darts away…");
      this.scatterFish(); this.bobber = null; this.mode = "aim"; return;
    }
    if (this.mode === "bite") { this.hookFish(); return; }
    // reel: holding is read from keys/mouse each frame
  }
  release() {
    if (this.mode === "charging") this.castNow();
  }
  holding() { return this.mouse.down || this.keys.has("Space"); }
  castNow() {
    const tip = this.rodTip();
    const a = (this.angle * Math.PI) / 180;
    const speed = 330 + this.power * 6.4;
    this.bobber = { x: tip.x, y: tip.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, landed: false };
    this.mode = "fly"; this.casts++;
    this.audio.cast();
  }
  scatterFish() { for (const f of this.fish) if (f.state === "curious") { f.state = "flee"; f.dir = f.x < (this.bobber?.x ?? 600) ? -1 : 1; } }
  hookFish() {
    const f = this.curiousFish();
    const sp = f ? f.sp : SPECIES[0];
    this.hooked = { sp, kg: rollWeight(this.rng, sp), x: this.bobber.x, y: SURFACE + 90 + sp.rarity * 36, dir: -1, phase: 0, scale: 0.9 + sp.rarity * 0.12, state: "hooked" };
    if (f) { f.state = "flee"; }
    this.reel = { dist: 100, tension: 34, surge: 0, surgeT: 1.4 + this.rng(), slackT: 0, dangerT: 0 };
    this.mode = "reel";
    this.audio.splash(true);
    this.splashes.push({ x: this.bobber.x, y: SURFACE, t: 0 });
    this.say(`Hooked! Something ${RARITY_NAMES[sp.rarity].toLowerCase()} is on the line…`);
  }
  curiousFish() { return this.fish.find((f) => f.state === "curious") || null; }
  landFish() {
    const { sp, kg } = this.hooked;
    const weightFactor = 0.7 + (kg / sp.kg[1]) * 0.9;
    this.combo++; this.bestCombo = Math.max(this.bestCombo, this.combo);
    const pts = Math.round(sp.pts * weightFactor * (1 + (this.combo - 1) * 0.15));
    this.score += pts; this.caught++;
    const entry = this.log[sp.id];
    const isNew = entry.count === 0, isBest = kg > entry.bestKg;
    entry.count++; entry.bestKg = Math.max(entry.bestKg, kg);
    this.lastCatch = { sp, kg, pts, isNew, isBest };
    if (!this.bestCatch || pts > this.bestCatch.pts) this.bestCatch = this.lastCatch;
    this.hooked = null; this.bobber = null; this.reel = null;
    this.mode = "catch";
    this.audio.catchJingle(sp.rarity);
    // restock the lake a little
    this.fish.push(new LakeFish(this.rng, W, SURFACE, FLOOR));
    if (this.fish.length > 16) this.fish.shift();
  }
  loseFish(reason) {
    this.escapes++; this.combo = 0;
    this.say(reason);
    this.hooked = null; this.bobber = null; this.reel = null;
    this.mode = this.timeLeft > 0 ? "aim" : "over";
  }
  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    if (!this.paused && !this.showHelp && !this.showLog) this.update(dt, now / 1000);
    drawScene(this.ctx, this, now / 1000);
    requestAnimationFrame((t) => this.frame(t));
  }
  update(dt, t) {
    if (this.toastT > 0) this.toastT -= dt;
    for (const f of this.fish) f.update(dt, t, W);
    this.ripples = this.ripples.filter((r) => (r.r += dt * 46, r.a -= dt * 0.35, r.a > 0));
    this.splashes = this.splashes.filter((s) => (s.t += dt, s.t < 0.8));
    if (this.demoScene) return; // screenshot scenes hold their pose (fish still swim above)
    const playing = ["aim", "charging", "fly", "wait", "bite", "reel", "catch"].includes(this.mode);
    if (playing && !this.demoScene) {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        if (this.mode !== "reel" && this.mode !== "catch") { this.mode = "over"; this.bobber = null; }
      }
    }
    if (this.mode === "aim") {
      if (this.keys.has("ArrowUp") || this.keys.has("KeyW")) this.angle = Math.max(-72, this.angle - dt * 42);
      if (this.keys.has("ArrowDown") || this.keys.has("KeyS")) this.angle = Math.min(-12, this.angle + dt * 42);
    }
    if (this.mode === "charging") {
      this.power += this.chargeDir * dt * 95;
      if (this.power >= 100) { this.power = 100; this.chargeDir = -1; }
      if (this.power <= 0) { this.power = 0; this.chargeDir = 1; }
    }
    if (this.mode === "fly" && this.bobber) {
      const b = this.bobber;
      b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y >= SURFACE && b.vy > 0) {
        b.y = SURFACE; b.landed = true; this.mode = "wait";
        this.waitT = 1.6 + this.rng() * 2.8; this.nibbles = 0;
        this.audio.splash();
        this.ripples.push({ x: b.x, y: SURFACE, r: 10, a: 0.8 }, { x: b.x, y: SURFACE, r: 24, a: 0.5 });
        this.splashes.push({ x: b.x, y: SURFACE, t: 0 });
        // nearest suitable fish gets curious; far/deep casts draw rarer shadows
        const dist01 = Math.max(0, Math.min(1, (b.x - 380) / 820));
        const sorted = [...this.fish].sort((p, q) =>
          (Math.abs(p.x - b.x) - p.sp.rarity * dist01 * 160) - (Math.abs(q.x - b.x) - q.sp.rarity * dist01 * 160));
        if (sorted[0]) { sorted[0].state = "curious"; }
        this.say(b.x > 980 ? "A long cast into deep water…" : b.x > 700 ? "The bobber settles. Watch it…" : "A short cast. Something may still come.");
      }
      if (b.x > W - 24) { b.x = W - 24; b.vx = 0; }
    }
    if ((this.mode === "wait" || this.mode === "bite") && this.bobber) {
      const f = this.curiousFish();
      if (f) {
        const tx = this.bobber.x - 26, ty = SURFACE + 58;
        f.x += (tx - f.x) * Math.min(1, dt * 1.4);
        f.y += (ty - f.y) * Math.min(1, dt * 1.4);
        f.dir = tx >= f.x ? 1 : -1;
      }
      this.bobber.y = SURFACE + Math.sin(t * 2.4) * 3 + (this.mode === "bite" ? 7 : 0);
      if (this.mode === "wait") {
        this.waitT -= dt;
        if (this.waitT < 1.1 && this.nibbles === 0) { this.nibbles = 1; this.audio.nibble(); this.ripples.push({ x: this.bobber.x, y: SURFACE, r: 8, a: 0.7 }); }
        if (this.waitT <= 0) { this.mode = "bite"; this.biteT = 0.95; this.audio.bite(); }
      } else {
        this.biteT -= dt;
        if (this.biteT <= 0) {
          this.audio.escape(); this.combo = 0; this.escapes++;
          this.say("It spat the hook! Strike faster on the !");
          this.scatterFish(); this.bobber = null; this.mode = "aim";
        }
      }
    }
    if (this.mode === "reel" && this.reel && this.hooked) {
      const r = this.reel, hold = this.holding();
      r.surgeT -= dt;
      if (r.surgeT <= 0) { r.surge = 0.9 + this.rng() * 0.9; r.surgeT = 1.6 + this.rng() * 1.8; this.audio.strain(); }
      r.surge = Math.max(0, r.surge - dt);
      const strength = 0.75 + this.hooked.sp.rarity * 0.22 + this.hooked.kg * 0.05;
      if (hold) {
        r.tension += dt * (42 + r.surge * 52 * strength);
        r.dist -= dt * (r.tension > 88 ? 5 : 21);
        if (Math.random() < dt * 9) this.audio.reelClick();
      } else {
        r.tension -= dt * 58;
        r.dist += dt * (r.surge > 0 ? 5.5 * strength : 1.2);
      }
      r.tension = Math.max(0, Math.min(112, r.tension));
      r.dist = Math.max(0, Math.min(112, r.dist));
      // fish position follows distance: far right/deep -> dock shallows
      const fx = 330 + (r.dist / 100) * 640;
      this.hooked.x += (fx - this.hooked.x) * Math.min(1, dt * 2.2);
      this.hooked.y = SURFACE + 70 + (r.dist / 100) * 190 + Math.sin(t * 7) * 10;
      this.hooked.phase += dt * 16;
      if (this.bobber) { this.bobber.x = this.hooked.x; this.bobber.y = SURFACE + 6; }
      if (Math.random() < dt * 2.2) this.splashes.push({ x: this.hooked.x, y: SURFACE, t: 0 });
      if (r.tension >= 100) { r.dangerT += dt; if (r.dangerT > 0.35) { this.audio.snap(); this.loseFish("SNAP! The line parted under too much tension."); return; } }
      else r.dangerT = Math.max(0, r.dangerT - dt * 2);
      if (r.tension < 6) { r.slackT += dt; if (r.slackT > 1.6) { this.audio.escape(); this.loseFish("Too much slack — it shook the hook free."); return; } }
      else r.slackT = 0;
      if (r.dist <= 0) this.landFish();
      else if (r.dist >= 112) { this.audio.escape(); this.loseFish("It ran for the reeds and was gone."); }
    }
  }
}

const canvas = document.getElementById("game");
const game = new Game(canvas);
window.lanternLake = { game, SPECIES };
