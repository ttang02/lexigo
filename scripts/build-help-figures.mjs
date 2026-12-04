// Builds the 5 isometric help figures shown in the "Comment jouer" guide.
//   node scripts/build-help-figures.mjs   ->  client/public/help/0N-*.svg
//
// Tiny isometric engine (solids = 3 shaded faces, painted back to front) in the
// spirit of the "anatomy" skill: every figure is a small physical object built
// from many parts, with exactly one amber (lit) subject. Dark card, site palette.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "client", "public", "help");
const W = 800, H = 450;
const CX = Math.cos(Math.PI / 6), SX = 0.5;
const r2 = (n) => Math.round(n * 100) / 100;

// ── colour helpers ─────────────────────────────────────────────────────────
const h2r = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const r2h = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const A = h2r(a), B = h2r(b); return r2h(A.map((v, i) => v + (B[i] - v) * t)); };
const shade = (c, t) => mix(c, "#000000", t);
const tint = (c, t) => mix(c, "#ffffff", t);
const tones = (base) => ({ top: tint(base, 0.14), left: shade(base, 0.2), right: shade(base, 0.42), edge: shade(base, 0.7) });

const C = {
  tile: "#2F2757", plate: "#1A1438", amber: "#F5B21B", green: "#10B981",
  violet: "#8B5CF6", ink: "#F4F1FF", amberInk: "#3B2A00",
  dl: "#3B82F6", tl: "#8B5CF6", dw: "#F97316", tw: "#DC2626",
};

// ── scene: projection + solids ─────────────────────────────────────────────
function makeScene(S) {
  const bb = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const out = [];
  const defs = [];
  let gid = 0;
  const grow = (x, y) => { bb.x0 = Math.min(bb.x0, x); bb.x1 = Math.max(bb.x1, x); bb.y0 = Math.min(bb.y0, y); bb.y1 = Math.max(bb.y1, y); };
  const P = (x, y, z = 0) => { const p = [(x - y) * CX * S, (x + y) * SX * S - z * S]; grow(...p); return p; };
  const pts = (a) => a.map((p) => p.map(r2).join(",")).join(" ");
  const sw = (k = 0.2) => r2(k * S);
  const add = (s) => out.push(s);

  function box(x, y, z, w, d, h, t, o = {}) {
    const A = P(x, y, z + h), B = P(x + w, y, z + h), Cc = P(x + w, y + d, z + h), D = P(x, y + d, z + h);
    const E = P(x, y + d, z), F = P(x + w, y + d, z), G = P(x + w, y, z);
    const st = `stroke="${t.edge}" stroke-width="${sw(0.16)}" stroke-linejoin="round"`;
    add(`<polygon points="${pts([E, F, Cc, D])}" fill="${t.left}" ${st}/>`);
    add(`<polygon points="${pts([G, F, Cc, B])}" fill="${t.right}" ${st}/>`);
    add(`<polygon points="${pts([A, B, Cc, D])}" fill="${t.top}" ${st}/>`);
    if (!o.flat && w > 6 && d > 6) { // bevel: light inner edge on the top face
      const i = 1.3;
      const a = P(x + i, y + i, z + h), b = P(x + w - i, y + i, z + h), c = P(x + w - i, y + d - i, z + h), e = P(x + i, y + d - i, z + h);
      add(`<polygon points="${pts([a, b, c, e])}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="${sw(0.12)}"/>`);
    }
  }

  // Vertical cylinder; shading by horizontal gradient (left light -> right dark).
  function cyl(x, y, z, r, h, t) {
    const T = P(x, y, z + h), B = P(x, y, z);
    const rx = CX * S * r * Math.SQRT2, ry = SX * S * r * Math.SQRT2;
    const id = `g${gid++}`;
    defs.push(`<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${t.left}"/><stop offset=".55" stop-color="${mix(t.left, t.right, 0.55)}"/><stop offset="1" stop-color="${t.right}"/></linearGradient>`);
    grow(T[0] - rx, T[1] - ry); grow(B[0] + rx, B[1] + ry);
    add(`<path d="M${r2(T[0] - rx)} ${r2(T[1])} L${r2(B[0] - rx)} ${r2(B[1])} A${r2(rx)} ${r2(ry)} 0 0 0 ${r2(B[0] + rx)} ${r2(B[1])} L${r2(T[0] + rx)} ${r2(T[1])} Z" fill="url(#${id})" stroke="${t.edge}" stroke-width="${sw(0.16)}"/>`);
    add(`<ellipse cx="${r2(T[0])}" cy="${r2(T[1])}" rx="${r2(rx)}" ry="${r2(ry)}" fill="${t.top}" stroke="${t.edge}" stroke-width="${sw(0.16)}"/>`);
  }

  const mat = (a, b, c, d, [e, f]) => `matrix(${[a, b, c, d, e, f].map((n) => r2(n * 1000) / 1000).join(" ")})`;
  // Content drawn in a horizontal plane at height z (u along x, v along y).
  const floorG = (x, y, z, inner, cls = "") => add(`<g ${cls ? `class="${cls}" ` : ""}transform="${mat(CX * S, SX * S, -CX * S, SX * S, P(x, y, z))}">${inner}</g>`);
  // Content drawn on the +y face (u along x, v up) and on the +x face (u along y, v up).
  const leftG = (x, y, z, inner) => add(`<g transform="${mat(CX * S, SX * S, 0, -S, P(x, y, z))}">${inner}</g>`);

  function tile(x, y, z, letter, base, o = {}) {
    const size = o.size ?? 20, h = o.h ?? 5;
    box(x, y, z, size, size, h, tones(base));
    const ink = o.ink ?? C.ink;
    floorG(x, y, z + h, `<text x="${size / 2}" y="${size / 2 + (o.dy ?? 0)}" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${size * 0.62}" fill="${ink}">${letter}</text>${o.extra ?? ""}`);
  }

  const shadow = (x, y, w, d) => {
    const c = P(x + w / 2, y + d / 2, -5.5);
    const rx = (w + d) * 0.5 * CX * S * 1.05, ry = (w + d) * 0.5 * SX * S * 1.05;
    add(`<ellipse cx="${r2(c[0])}" cy="${r2(c[1] + 3 * S)}" rx="${r2(rx)}" ry="${r2(ry)}" fill="#000" opacity=".2"/>`);
  };

  function sphere(x, y, z, r, col) {
    const c = P(x, y, z), R = (r * S) / 0.8165, id = `s${gid++}`;
    defs.push(`<radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${tint(col, 0.75)}"/><stop offset=".45" stop-color="${col}"/><stop offset="1" stop-color="${shade(col, 0.55)}"/></radialGradient>`);
    grow(c[0] - R, c[1] - R); grow(c[0] + R, c[1] + R);
    add(`<circle cx="${r2(c[0])}" cy="${r2(c[1])}" r="${r2(R)}" fill="url(#${id})" stroke="${shade(col, 0.7)}" stroke-width="${sw(0.14)}"/>`);
    return { c, R };
  }

  return { P, box, cyl, tile, sphere, floorG, leftG, shadow, add, sw, S, bb, out, defs, mat };
}

// Build twice: measure at S=1, then draw at the scale that fills the card.
function figure(title, build, extraCss = "") {
  const probe = makeScene(1); build(probe);
  const bw = probe.bb.x1 - probe.bb.x0, bh = probe.bb.y1 - probe.bb.y0;
  const S = Math.min(680 / bw, 340 / bh);
  const sc = makeScene(S); build(sc);
  const dx = W / 2 - (sc.bb.x0 + sc.bb.x1) / 2, dy = H / 2 + 6 - (sc.bb.y0 + sc.bb.y1) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}">
  <title>${title}</title>
  <defs>
    <radialGradient id="bg" cx=".5" cy="0" r="1.1"><stop offset="0" stop-color="#3A1F80"/><stop offset=".6" stop-color="#1B1240"/><stop offset="1" stop-color="#0F0B1F"/></radialGradient>
    ${sc.defs.join("\n    ")}
  </defs>
  <style>
    @media (prefers-reduced-motion: no-preference) {
      .dash { stroke-dasharray: 3 2.4; animation: flow 1.4s linear infinite; }
      @keyframes flow { to { stroke-dashoffset: -5.4; } }
      .bob { animation: bob 2.4s ease-in-out infinite; }
      @keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-${r2(1.6 * S)}px); } }
      .press { animation: press 1.8s ease-in-out infinite; }
      @keyframes press { 0%,60%,100% { transform: translateY(0); } 75% { transform: translateY(${r2(1.5 * S)}px); } }
      .spin { transform-box: fill-box; transform-origin: center; animation: spin 24s linear infinite; }
      @keyframes spin { to { transform: rotate(360deg); } }
      .blink { animation: blink 2.6s ease-in-out infinite; }
      @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: .55; } }
    }
    ${extraCss}
  </style>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <g transform="translate(${r2(dx)} ${r2(dy)})">
    ${sc.out.join("\n    ")}
  </g>
</svg>
`;
}

// ═══ 01 — Trace: letters linked on a 4x4 board ═════════════════════════════
const GRID = ["MELI", "AOTG", "RNCS", "DUPE"];
const PATH = [[0, 0], [1, 1], [1, 2], [2, 3]]; // M-O-T-S as (row, col)
const PITCH = 23;
function figTrace(sc) {
  sc.shadow(-4, -4, 97, 97);
  sc.box(-4, -4, -5, 97, 97, 5, tones(C.plate), { flat: true });
  const onPath = new Map(PATH.map(([r, c], i) => [r * 4 + c, i]));
  for (let s = 0; s <= 6; s++) {
    for (let r = 0; r < 4; r++) {
      const c = s - r; if (c < 0 || c > 3) continue;
      const hot = onPath.has(r * 4 + c);
      sc.tile(c * PITCH, r * PITCH, 0, GRID[r][c], hot ? C.amber : C.tile, { h: hot ? 10 : 5, ink: hot ? C.amberInk : C.ink });
    }
  }
  // Links stop short of each letter (radius 6.6) so the letters stay readable.
  const ctr = PATH.map(([r, c]) => [c * PITCH + 10, r * PITCH + 10]);
  const links = ctr.slice(1).map(([x1, y1], i) => {
    const [x0, y0] = ctr[i], len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len, k = 6.8;
    return [x0 + ux * k, y0 + uy * k, x1 - ux * k, y1 - uy * k].map((n) => r2(n));
  });
  const seg = (cls, stroke, w) => links.map(([a, b, c, d]) => `<line ${cls} x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`).join("");
  sc.floorG(0, 0, 10.15, `${seg("", "#4C1D95", 2.4)}${seg('class="dash"', "#FDE68A", 0.9)}`);
  // Stylus resting on the last tile of the word.
  const [lr, lc] = PATH[PATH.length - 1];
  const cx0 = lc * PITCH + 10, cy0 = lr * PITCH + 10;
  sc.floorG(0, 0, 10.2, `<circle cx="${cx0}" cy="${cy0}" r="7.6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".8" class="blink"/>`);
  sc.cyl(cx0 + 8.2, cy0 - 8.2, 10, 2.2, 20, tones("#E5E7EB"));
}

// ═══ 02 — Valide: word assembled, dictionary, green button ═════════════════
function figValidate(sc) {
  sc.shadow(-4, -50, 150, 80);
  // dictionary (behind): cover + paper block + spine band
  sc.box(6, -52, 0, 40, 30, 10, tones("#4C3A9A"));
  sc.box(8, -50, 1.4, 36, 26, 7.2, tones("#E9E4FA"), { flat: true });
  sc.leftG(8, -24, 1.4, `<g stroke="#B7AEDC" stroke-width=".5">${[1.6, 3.2, 4.8, 6.4].map((v) => `<line x1="1" y1="${v}" x2="35" y2="${v}"/>`).join("")}</g>`);
  sc.box(6, -52, 10, 40, 30, 1.6, tones("#6D55D6"), { flat: true });
  sc.floorG(6, -52, 11.6, `<text x="20" y="15" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="9" fill="#E9E4FA" opacity=".9">A-Z</text><rect x="3" y="3" width="34" height="24" fill="none" stroke="#E9E4FA" stroke-opacity=".35" stroke-width=".5"/>`);
  // base strip + the assembled word
  sc.box(-4, -4, -5, 97, 28, 5, tones(C.plate), { flat: true });
  "MOTS".split("").forEach((ch, i) => sc.tile(i * PITCH, 0, 0, ch, C.amber, { ink: C.amberInk }));
  // validate button: base ring + pushable cap + check mark
  sc.box(104, -12, -5, 34, 34, 5, tones(C.plate), { flat: true });
  sc.cyl(121, 5, 0, 14, 5, tones("#2A2250"));
  sc.add(`<g class="press">`);
  sc.cyl(121, 5, 5, 10.5, 6, tones(C.green));
  sc.floorG(121, 5, 11.1, `<polyline points="-4.6,0.2 -1.4,3.6 5,-4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`);
  sc.add(`</g>`);
}

// ═══ 03 — Bonus: letter chips (DL/TL) and word flags (DW/TW) ═══════════════
function figBonus(sc) {
  sc.shadow(-4, -4, 112, 28);
  sc.box(-4, -4, -5, 112, 28, 5, tones(C.plate), { flat: true });
  const defs = [["DL", C.dl, "A", "×2"], ["TL", C.tl, "I", "×3"], ["DW", C.dw, "R", "×2"], ["TW", C.tw, "E", "×3"]];
  defs.forEach(([code, col, ch, mul], i) => {
    const x = i * 27, word = i >= 2;
    const ink = code === "DW" ? "#2A1204" : "#fff";
    sc.tile(x, 0, 0, ch, col, { ink, dy: -2.2 });
    sc.floorG(x, 0, 5, `<text x="10" y="16.2" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="5" fill="${ink}" opacity=".95">${code}</text>`);
    if (!word) { // letter bonus: a small chip sitting on the letter
      sc.add(`<g class="bob">`);
      sc.cyl(x + 16.2, 3.8, 5, 3.5, 2.4, tones(tint(col, 0.25)));
      sc.floorG(x + 16.2, 3.8, 7.45, `<text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="3.8" fill="${ink}">${mul}</text>`);
      sc.add(`</g>`);
    } else { // word bonus: a flag planted on the tile
      const [fx, fy] = [x + 15, 3];
      sc.add(`<g class="bob">`);
      sc.box(fx, fy, 5, 1.6, 1.6, 17, tones("#D1D5DB"), { flat: true });
      const a = sc.P(fx + 1.6, fy + 0.8, 22), b = sc.P(fx + 1.6, fy + 0.8, 14.5), c = sc.P(fx + 1.6, fy + 12, 18.2);
      sc.add(`<polygon points="${[a, b, c].map((p) => p.map(r2).join(",")).join(" ")}" fill="${tint(col, 0.2)}" stroke="${shade(col, 0.6)}" stroke-width="${sc.sw(0.14)}" stroke-linejoin="round"/>`);
      sc.add(`</g>`);
    }
  });
}

// ═══ 04 — Chrono: stopwatch with the remaining time in amber ═══════════════
function figTimer(sc) {
  sc.shadow(-34, -34, 68, 68);
  // crown behind the body
  sc.box(-27, -27, 2, 7, 7, 11, tones("#6B5CC0"));
  sc.box(-28.6, -28.6, 12.5, 10.2, 10.2, 4, tones("#8E7BE6"));
  sc.cyl(0, 0, -3, 31, 3, tones("#1E1745"));            // foot ring
  sc.cyl(0, 0, 0, 29, 9, tones("#4B3A9E"));             // case
  // dial (plane at the top of the case)
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const a = (i / 60) * Math.PI * 2, major = i % 5 === 0, r0 = major ? 21.3 : 22.5;
    return `<line x1="${r2(Math.cos(a) * r0)}" y1="${r2(Math.sin(a) * r0)}" x2="${r2(Math.cos(a) * 24)}" y2="${r2(Math.sin(a) * 24)}" stroke="#2A2250" stroke-width="${major ? 0.9 : 0.4}"/>`;
  }).join("");
  const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * (2 / 3);
  const arc = (rO, rI) => `M${r2(Math.cos(a0) * rO)} ${r2(Math.sin(a0) * rO)} A${rO} ${rO} 0 1 1 ${r2(Math.cos(a1) * rO)} ${r2(Math.sin(a1) * rO)} L${r2(Math.cos(a1) * rI)} ${r2(Math.sin(a1) * rI)} A${rI} ${rI} 0 1 0 ${r2(Math.cos(a0) * rI)} ${r2(Math.sin(a0) * rI)} Z`;
  sc.floorG(0, 0, 9, `
    <circle r="25.5" fill="#6D5FD6"/>
    <circle r="24.6" fill="#F4F1FF"/>
    ${ticks}
    <path d="${arc(20, 15.5)}" fill="${C.amber}"/>
    <text x="0" y="8.2" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="6.2" fill="#2A2250">2:00</text>
    <g class="spin"><circle r="16" fill="none"/><path d="M0 4 L0 -16 L-1 -14 L1 -14 L0 -16" stroke="#DC2626" stroke-width="1.1" stroke-linecap="round" fill="none"/><path d="M-1.2 4 L0 -16 L1.2 4 Z" fill="#DC2626"/></g>
    <circle r="2.1" fill="#2A2250"/><circle r=".8" fill="#F4F1FF"/>`);
  // a few found letters lying around the watch
  [["M", 40, 14], ["O", 54, 34], ["T", 30, 40]].forEach(([ch, x, y]) => sc.tile(x, y, 0, ch, C.amber, { size: 13, h: 3.5, ink: C.amberInk }));
}

// ═══ 05 — Robots: four robots on podium steps, the player on top ═══════════
function robot(sc, x, y, z, col) {
  const body = tones(col), head = tones(tint(col, 0.18));
  sc.box(x + 1.5, y + 6, z + 3, 2.6, 3.2, 7, tones(shade(col, 0.2)), { flat: true }); // arm L
  sc.box(x + 15.9, y + 6, z + 3, 2.6, 3.2, 7, tones(shade(col, 0.2)), { flat: true }); // arm R
  sc.box(x + 4.5, y + 5, z, 11, 10, 11, body);
  sc.floorG(x + 4.5, y + 5, z + 11, `<rect x="2.6" y="2.4" width="5.8" height="5.2" rx="1" fill="${shade(col, 0.35)}" opacity=".8"/>`);
  sc.box(x + 9.2, y + 9.2, z + 19, 1.6, 1.6, 5, tones("#CBD5E1"), { flat: true });         // antenna
  sc.box(x + 5.5, y + 6, z + 11, 9, 8, 8, head);
  sc.leftG(x + 5.5, y + 14, z + 11, `<circle cx="2.9" cy="4.3" r="1.35" fill="#FDE68A"/><circle cx="6.1" cy="4.3" r="1.35" fill="#FDE68A"/><rect x="2.8" y="1.4" width="3.4" height=".8" rx=".4" fill="#1A1438" opacity=".7"/>`);
  const t = sc.P(x + 10, y + 10, z + 25);
  sc.add(`<circle cx="${r2(t[0])}" cy="${r2(t[1])}" r="${r2(1.6 * sc.S)}" fill="#FB7185"/>`);
}
function figRobots(sc) {
  const heights = [6, 12, 18, 24];
  sc.shadow(-4, -4, 160, 28);
  sc.box(-4, -4, -5, 160, 28, 5, tones(C.plate), { flat: true });
  const cols = ["#8B5CF6", "#3B82F6", "#14B8A6", "#EC4899"];
  heights.forEach((h, i) => {
    const x = i * 30;
    sc.box(x, 0, 0, 22, 22, h, tones("#2B2356"));
    sc.leftG(x, 22, 0, `<rect x="3" y="${h / 2 - 1.4}" width="16" height="2.8" rx="1" fill="#8B5CF6" opacity=".35"/>`);
    robot(sc, x + 1, 1, h, cols[i]);
  });
  // the player: amber tile on the tallest step, with a star
  const x = 4 * 30, h = 34;
  sc.box(x, 0, 0, 22, 22, h, tones("#2B2356"));
  sc.leftG(x, 22, 0, `<rect x="3" y="${h / 2 - 1.4}" width="16" height="2.8" rx="1" fill="${C.amber}" opacity=".7"/>`);
  sc.box(x + 1, 1, h, 20, 20, 5, tones(C.amber));
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 3.6 : 8;
    return `${r2(Math.cos(a) * r + 10)},${r2(Math.sin(a) * r + 10)}`;
  }).join(" ");
  sc.floorG(x + 1, 1, h + 5, `<polygon points="${star}" fill="#3B2A00" stroke="#3B2A00" stroke-width=".6" stroke-linejoin="round"/>`);
}


// ═══ Lettres: la hauteur de chaque tuile = sa valeur (règles de score.js) ═══
const VALUES = [["E", 1], ["M", 2], ["P", 3], ["F", 4], ["J", 8], ["X", 10]];
function figLetters(sc) {
  sc.shadow(-4, -4, 150, 28);
  sc.box(-4, -4, -5, 150, 28, 5, tones(C.plate), { flat: true });
  VALUES.forEach(([ch, v], i) => {
    const hot = ch === "X";
    sc.tile(i * 24, 0, 0, ch, hot ? C.amber : C.tile, {
      h: 3 + v * 1.7, ink: hot ? C.amberInk : C.ink, dy: -1.6,
      extra: `<text x="16.2" y="16.4" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="5.6" fill="${hot ? C.amberInk : "#FDE68A"}">${v}</text>`,
    });
  });
}

// ═══ Longueur: un escalier, chaque marche = le bonus de longueur ═══════════
const STEPS = [["4", 0], ["5", 5], ["6", 10], ["7", 15], ["8+", 20]];
function figLength(sc) {
  sc.shadow(-4, -4, 134, 34);
  sc.box(-4, -4, -5, 134, 34, 5, tones(C.plate), { flat: true });
  STEPS.forEach(([n, bonus], i) => {
    const hot = i === STEPS.length - 1, h = 4 + bonus * 0.95, x = i * 26;
    sc.box(x, 0, 0, 20, 26, h, tones(hot ? C.amber : C.tile));
    const ink = hot ? C.amberInk : C.ink;
    sc.floorG(x, 0, h, `
      <text x="8" y="8.5" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${n.length > 1 ? 8.5 : 10.5}" fill="${ink}">${n}</text>
      <text x="8" y="18.4" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="6" fill="${hot ? C.amberInk : "#FDE68A"}">+${bonus}</text>`);
  });
}

// ═══ Modes: cinq jetons, l'icône du menu posée sur chacun ═════════════════
const MODE_ICONS = {
  clock: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5M12 2.5v3.5"/>',
  bomb: '<circle cx="10.5" cy="14" r="7"/><path d="M15.5 9l2.5-2.5M18 6.5l1-1M19.5 3v1.5M21.5 5h-1.5M17 4l-1-1"/><path d="M7 12a4 4 0 0 1 2.5-2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/>',
  swords: '<path d="M20.5 3.5L10.5 13.5M8 12l4 4M10 14.5L5.5 19"/><path d="M3.5 3.5l10 10M16 12l-4 4M14 14.5l4.5 4.5"/><circle cx="4.6" cy="20" r="0.9"/><circle cx="19.4" cy="20" r="0.9"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  ruler: '<path d="M3.5 16.5l13-13 4 4-13 13z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
};
const MODES = [
  ["clock", C.violet, "2:00"], ["bomb", "#DC2626", "1:00"], ["calendar", C.amber, "2:00"],
  ["swords", "#3B82F6", "2:00"], ["target", "#14B8A6", "5:00"], ["ruler", "#EC4899", "2:00"],
];
function figModes(sc) {
  sc.shadow(-4, -4, 179, 44);
  sc.box(-4, -4, -5, 179, 44, 5, tones(C.plate), { flat: true });
  MODES.forEach(([icon, col, time], i) => {
    const x = i * 29, cx = x + 11, cy = 12, hot = icon === "calendar";
    sc.cyl(cx, cy, 0, 11, 6, tones(col));
    sc.floorG(cx, cy, 6, `<g transform="translate(-7 -7) scale(.58)" fill="none" stroke="${hot ? C.amberInk : "#fff"}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${MODE_ICONS[icon]}</g>`);
    sc.floorG(x, 0, 0, `<text x="11" y="31" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="7" fill="#F4F1FF" opacity=".9">${time}</text>`);
  });
}

// ═══ Indice: l'ampoule éclaire un mot, ça coûte 50 points ═════════════════
function figHint(sc) {
  sc.shadow(-8, -4, 150, 34);
  sc.box(-8, -4, -5, 150, 34, 5, tones(C.plate), { flat: true });
  // lamp: foot, neck, glass bulb, rays
  sc.cyl(4, 13, 0, 6.5, 3, tones("#3B3566"));
  sc.cyl(4, 13, 3, 3.4, 5, tones("#6B5CC0"));
  const { c, R } = sc.sphere(4, 13, 14, 7.2, C.amber);
  const rays = [-150, -110, -70, -30, 10].map((a) => {
    const t = (a * Math.PI) / 180, [x0, y0] = [c[0] + Math.cos(t) * R * 1.25, c[1] + Math.sin(t) * R * 1.25], [x1, y1] = [c[0] + Math.cos(t) * R * 1.75, c[1] + Math.sin(t) * R * 1.75];
    return `<line x1="${r2(x0)}" y1="${r2(y0)}" x2="${r2(x1)}" y2="${r2(y1)}"/>`;
  }).join("");
  sc.add(`<g class="blink" stroke="#FDE68A" stroke-width="${sc.sw(0.35)}" stroke-linecap="round">${rays}</g>`);
  // the revealed word
  "CHAT".split("").forEach((ch, i) => sc.tile(26 + i * 23, 3, 0, ch, C.tile));
  sc.floorG(26, 3, 5, `<g class="blink" fill="none" stroke="${C.amber}" stroke-width="1.6" stroke-linejoin="round">${[0, 1, 2, 3].map((i) => `<rect x="${i * 23 + 1}" y="1" width="18" height="18" rx="3"/>`).join("")}</g>`);
  // the price: a coin
  sc.cyl(126, 13, 0, 10, 2.6, tones("#C8921A"));
  sc.floorG(126, 13, 2.6, `<circle r="8.4" fill="none" stroke="#FDE68A" stroke-opacity=".7" stroke-width=".7"/><text x="0" y="0.3" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="8" fill="#3B2A00">-50</text>`);
}


// ═══ Robot: un traceur à portique parcourt la grille et dessine le mot ═════
function figSolver(sc) {
  const PITCH = 17, SIZE = 15, K = 5.8;
  const path = [[2, 0], [1, 0], [0, 0], [0, 1]]; // R-A-M-E: ends on the back row so the gantry hides nothing
  const hot = new Set(path.map(([r, c]) => r * 4 + c));
  const ctr = ([r, c]) => [c * PITCH + SIZE / 2, r * PITCH + SIZE / 2];
  const [sx, sy] = ctr(path[path.length - 1]);
  sc.shadow(-16, -6, 120, 86);
  sc.box(-16, -6, -9, 120, 86, 4, tones("#1E1745"), { flat: true });
  sc.box(-12, sy - 4, -5, 7, 8, 31, tones("#6B5CC0"), { flat: true });          // left post (behind the board)
  sc.box(-3, -3, -5, 72, 72, 5, tones(C.plate), { flat: true });
  for (let s = 0; s <= 6; s++) for (let r = 0; r < 4; r++) {
    const c = s - r; if (c < 0 || c > 3) continue;
    const on = hot.has(r * 4 + c);
    sc.tile(c * PITCH, r * PITCH, 0, GRID[r][c], on ? C.amber : C.tile, { size: SIZE, h: on ? 10 : 5, ink: on ? C.amberInk : C.ink });
  }
  const links = path.slice(1).map((q, i) => {
    const [x0, y0] = ctr(path[i]), [x1, y1] = ctr(q), len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    return [x0 + ux * K, y0 + uy * K, x1 - ux * K, y1 - uy * K].map((n) => r2(n));
  });
  const seg = (cls, stroke, w) => links.map(([a, b, c, d]) => `<line ${cls} x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`).join("");
  sc.floorG(0, 0, 10.15, `${seg("", "#4C1D95", 2.2)}${seg('class="dash"', "#FDE68A", 0.8)}`);
  sc.box(70, sy - 4, -5, 7, 8, 31, tones("#6B5CC0"), { flat: true });             // right post
  sc.box(-12, sy - 2, 26, 89, 4, 4, tones("#8E7BE6"), { flat: true });            // beam
  sc.box(sx - 5.5, sy - 5, 23, 11, 10, 9, tones("#3B3566"));                      // carriage
  sc.cyl(sx + 4.8, sy + 4.8, 10, 1.6, 13.5, tones("#E5E7EB"));                                  // stylus
  robot(sc, 80, 50, -5, "#8B5CF6");                                                // the robot watching its plotter
}

// ═══ Dictionnaire: un meuble à tiroirs par lettre, un tiroir ouvert mène au suivant ═══
const CABINETS = [["A", "C", "M", "T"], ["A", "E", "O", "R"], ["E", "L", "T", "U"], ["E", "I", "S", "X"]];
function figTrie(sc) {
  const W = 24, D = 13, H = 28, PX = 34, OPEN = 2;
  sc.shadow(-8, -6, 3 * PX + W + 16, 40);
  sc.box(-8, -6, -5, 3 * PX + W + 16, 40, 5, tones(C.plate), { flat: true });
  CABINETS.forEach((letters, i) => {
    const x = i * PX, last = i === CABINETS.length - 1;
    sc.box(x, 0, 0, W, D, H, tones("#2B2356"));
    letters.forEach((ch, k) => {
      if (k === OPEN) return;
      const z = 2 + k * 6.5;
      sc.leftG(x, D, z, `<rect x="1.5" y="0" width="${W - 3}" height="5.4" rx="1" fill="#3A2F66" stroke="#120C2A" stroke-width=".3"/><text transform="translate(5.2 2.9) scale(1 -1)" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="3.8" fill="#F4F1FF">${ch}</text><circle cx="${W - 6}" cy="2.7" r=".9" fill="#C8B8FF"/>`);
    });
  });
  const z = 2 + OPEN * 6.5;
  // the amber trail on the floor runs through the open drawers, then the drawers are drawn over it
  const y0 = D + 5;
  sc.floorG(0, 0, 0, `<line class="dash" x1="${W / 2}" y1="${y0}" x2="${3 * PX + W / 2}" y2="${y0}" stroke="${C.amber}" stroke-width="1.3" stroke-linecap="round"/>`);
  CABINETS.forEach((letters, i) => {
    const x = i * PX, last = i === CABINETS.length - 1;
    sc.box(x + 1.5, D, z, W - 3, 9, 5.4, tones(last ? C.amber : "#5B4BB0"));
    sc.floorG(x + 1.5, D, z + 5.4, `<text x="${(W - 3) / 2}" y="4.5" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="6.4" fill="${last ? C.amberInk : "#F4F1FF"}">${letters[OPEN]}</text>`);
  });
  // green lamp on the last cabinet: the word ends here
  const lx = 3 * PX + W / 2;
  sc.cyl(lx, D / 2, H, 3.2, 2, tones("#3B3566"));
  sc.sphere(lx, D / 2, H + 5.2, 3.4, C.green);
}

const FIGURES = [
  ["01-tracer.svg", "Relier des lettres voisines sur la grille pour former un mot", figTrace],
  ["02-valider.svg", "Le mot assemblé est validé avec le bouton vert si le dictionnaire le connaît", figValidate],
  ["03-lettres.svg", "Plus une lettre est rare, plus sa tuile est haute : E vaut 1 point, X en vaut 10", figLetters],
  ["04-bonus.svg", "Cases bonus : jetons de lettre (DL, TL) et drapeaux de mot (DW, TW)", figBonus],
  ["05-longueur.svg", "Un escalier de bonus : +5 à 5 lettres, +10 à 6, +15 à 7, +20 à 8 et plus", figLength],
  ["06-chrono.svg", "Un chronomètre de 2 minutes : la part orange est le temps qui reste", figTimer],
  ["07-modes.svg", "Six modes : normal, bombe, défi du jour, 1 contre 1, entraînement et mot le plus long", figModes],
  ["08-indice.svg", "L'ampoule révèle un mot non trouvé, pour 50 points", figHint],
  ["09-robots.svg", "Quatre robots sur un podium, le joueur sur la plus haute marche", figRobots],
  ["10-robot-solveur.svg", "Un traceur à portique repasse la solution du robot, tuile par tuile", figSolver],
  ["11-dictionnaire.svg", "Le dictionnaire est un meuble à tiroirs : chaque lettre ouvre le tiroir suivant", figTrie],
];

mkdirSync(OUT, { recursive: true });
for (const [file, title, build] of FIGURES) {
  writeFileSync(join(OUT, file), figure(title, build));
  console.log("wrote", file);
}
