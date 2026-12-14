// Species table and fish behaviour for Lantern Lake.
// Each species has a depth band (0 surface .. 1 deep), a rarity tier,
// a weight range in kg, points, and the colours used to draw it.
export const SPECIES = [
  { id: "minnow",  name: "Ember Minnow",    rarity: 0, depth: [0.08, 0.35], kg: [0.05, 0.3],  pts: 40,  body: "#e8a24b", fin: "#c96f2e", belly: "#ffe3ae", size: 34, speed: 46 },
  { id: "perch",   name: "Lantern Perch",   rarity: 0, depth: [0.2, 0.5],   kg: [0.3, 1.1],   pts: 90,  body: "#d9b84a", fin: "#8a6d2f", belly: "#fff0bd", size: 52, speed: 38 },
  { id: "trout",   name: "Dusk Trout",      rarity: 1, depth: [0.3, 0.62],  kg: [0.6, 2.4],   pts: 180, body: "#7fa8b8", fin: "#e07a5f", belly: "#f4e3d0", size: 68, speed: 44 },
  { id: "catfish", name: "Mudwhisker",      rarity: 1, depth: [0.72, 0.97], kg: [1.2, 4.5],   pts: 240, body: "#5d6b7a", fin: "#3d4754", belly: "#c9cfd4", size: 84, speed: 26 },
  { id: "koi",     name: "Paper Koi",       rarity: 2, depth: [0.15, 0.45], kg: [0.8, 3.0],   pts: 420, body: "#f2ede2", fin: "#d94f3d", belly: "#ffffff", size: 76, speed: 34 },
  { id: "pike",    name: "Reed Pike",       rarity: 2, depth: [0.45, 0.78], kg: [1.5, 5.5],   pts: 520, body: "#5f8f5a", fin: "#3e6b3a", belly: "#e6efc8", size: 96, speed: 52 },
  { id: "eel",     name: "Moon Eel",        rarity: 3, depth: [0.6, 0.95],  kg: [0.9, 3.2],   pts: 850, body: "#8f7fd4", fin: "#5d4fa3", belly: "#e4dcff", size: 104, speed: 40 },
  { id: "king",    name: "Old Lantern King",rarity: 4, depth: [0.5, 0.9],   kg: [6.0, 12.0],  pts: 2000,body: "#c98a2d", fin: "#8a5a14", belly: "#ffe9b0", size: 128, speed: 30 },
];
export const RARITY_NAMES = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];
export const RARITY_COLORS = ["#cfd8dc", "#8fd18b", "#6fc3df", "#c39bd3", "#ffd54f"];

// Weighted pick: deeper casts and longer casts favour rarer fish.
export function pickSpecies(rng, depth01, dist01) {
  const weights = SPECIES.map((s) => {
    const mid = (s.depth[0] + s.depth[1]) / 2;
    const depthFit = Math.max(0.05, 1 - Math.abs(mid - depth01) * 1.7);
    const rarityBase = [46, 30, 13, 6, 2.2][s.rarity];
    const farBonus = 1 + dist01 * s.rarity * 0.55;
    return rarityBase * depthFit * farBonus;
  });
  let total = weights.reduce((a, b) => a + b, 0), roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) { roll -= weights[i]; if (roll <= 0) return SPECIES[i]; }
  return SPECIES[0];
}

export function rollWeight(rng, sp) {
  const t = Math.pow(rng(), 1.6); // most fish modest, a few lunkers
  return +(sp.kg[0] + (sp.kg[1] - sp.kg[0]) * t).toFixed(2);
}

// A free-swimming fish shadow in the lake cross-section.
export class LakeFish {
  constructor(rng, W, surfaceY, floorY) {
    this.sp = pickSpecies(rng, rng(), rng() * 0.6);
    this.x = 340 + rng() * (W - 420);
    const d = this.sp.depth[0] + rng() * (this.sp.depth[1] - this.sp.depth[0]);
    this.y = surfaceY + 26 + d * (floorY - surfaceY - 60);
    this.dir = rng() < 0.5 ? -1 : 1;
    this.phase = rng() * Math.PI * 2;
    this.scale = 0.55 + rng() * 0.4;
    this.state = "swim"; // swim | curious | hooked | flee
    this.curiosity = 0;
  }
  update(dt, t, W) {
    this.phase += dt * (this.state === "hooked" ? 14 : 5);
    if (this.state === "swim" || this.state === "flee") {
      const v = this.sp.speed * (this.state === "flee" ? 3.2 : 1);
      this.x += this.dir * v * dt;
      this.y += Math.sin(t * 1.3 + this.phase) * 6 * dt;
      if (this.x < 330) { this.x = 330; this.dir = 1; }
      if (this.x > W - 60) { this.x = W - 60; this.dir = -1; }
      if (this.state === "flee") this.curiosity = Math.max(0, this.curiosity - dt);
    }
  }
}
