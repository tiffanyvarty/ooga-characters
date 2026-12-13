(() => {
  "use strict";
  const BL = window.BL;
  const { box, lathe, merge, cached, torus, turnedX, turnedZ, moved } = BL.models;
  const { createNode, addChild } = BL.scene;
  const height = 1.06;
  const gem = (h, x, y, z, s, color) => {
    const g = lathe({ profile: [[0, 0.75 * s], [s, 0.2 * s], [0.7 * s, -0.1 * s], [0, -s]], segments: 6, color, emissive: 0.9 });
    const v = g.verts;
    for (let i = 0; i < v.length; i += 3) { v[i] += x; v[i + 1] += y; v[i + 2] += z; }
    return g;
  };
  const club = (h) => {
    const u = h / 16, metal = "#e9c6d8", shine = "#fdf3fa", stone = "#c9f6ff";
    const parts = [
      lathe({ profile: [[0.5 * u, -2 * u], [0.55 * u, -1.6 * u], [0.55 * u, 1.6 * u], [0.5 * u, 2 * u]], segments: 8, color: "#7a4a8c" }),
      lathe({ profile: [[0.42 * u, 2 * u], [0.6 * u, 6 * u], [0.9 * u, 8.5 * u]], segments: 10, color: metal }),
      lathe({ profile: [[0.9 * u, 8.5 * u], [1.7 * u, 9.8 * u], [1.9 * u, 11.2 * u], [1.5 * u, 12.6 * u], [0.6 * u, 13.4 * u], [0, 13.6 * u]], segments: 12, color: metal }),
      box({ w: 0.25 * u, h: 3 * u, d: 0.2 * u, color: shine, emissive: 0.5, offset: { x: 0.9 * u, y: 11 * u, z: 1.4 * u } }),
      gem(h, 0, 14.4 * u, 0, 1 * u, stone)
    ];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2, b = a + Math.PI / 6;
      parts.push(gem(h, Math.cos(a) * 1.95 * u, 10.4 * u, Math.sin(a) * 1.95 * u, 0.45 * u, stone));
      parts.push(gem(h, Math.cos(b) * 1.75 * u, 12.1 * u, Math.sin(b) * 1.75 * u, 0.38 * u, stone));
    }
    for (const y of [3.5, 5.2, 6.9]) parts.push(gem(h, 0, y * u, 0.62 * u, 0.28 * u, stone));
    return merge(...parts);
  };
  const clubGeometry = cached(() => club(height));
  const hash = (a, b) => { let n = Math.imul(a + 17, 73856093) ^ Math.imul(b + 5, 19349663); n = Math.imul(n ^ (n >>> 15), 0x85ebca6b); return ((n ^ (n >>> 13)) >>> 0) / 4294967296; };
  const FUR = ["#c97f45", "#d48d52", "#bd7440", "#dc9c63", "#b06a3a"];
  const puff = (q, x, y, z, rx, ry, rz, color, sides = 7) => {
    const g = lathe({ profile: [[0, -1], [0.62, -0.78], [0.97, -0.24], [0.94, 0.32], [0.58, 0.82], [0, 1]], segments: sides, color });
    const v = g.verts;
    for (let i = 0; i < v.length; i += 3) { v[i] = (x + v[i] * rx) * q; v[i + 1] = (y + v[i + 1] * ry) * q; v[i + 2] = (z + v[i + 2] * rz) * q; }
    return g;
  };
  const fluff = (q, seed, cx, cy, cz, rx, ry, rz, n, size = 0.42) => {
    const parts = [puff(q, cx, cy, cz, rx * 0.86, ry * 0.86, rz * 0.86, FUR[0])], m = Math.min(rx, ry, rz);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, y = 1 - 2 * t, r = Math.sqrt(1 - y * y), a = i * 2.39996 + seed, j = hash(seed, i);
      const s = m * size * (0.8 + 0.4 * j);
      parts.push(puff(q, cx + Math.cos(a) * r * rx * 0.82, cy + y * ry * 0.82, cz + Math.sin(a) * r * rz * 0.82, s, s * 0.9, s, FUR[1 + Math.floor(j * 4)], 6));
    }
    return merge(...parts);
  };
  const pupGeometry = (u, part) => {
    const q = u / 4;
    if (part === "leg") return merge(fluff(q, 3, 0, -3.6, 0, 1.45, 3.6, 1.45, 16, 0.45), fluff(q, 4, 0, -7, 0.3, 1.75, 1.2, 1.95, 12, 0.45), puff(q, 0, -7.9, 0.4, 1.3, 0.35, 1.5, "#8c4e2a"));
    if (part === "tail") return merge(puff(q, 0, 1.2, 0, 0.55, 1.4, 0.55, FUR[4]), fluff(q, 9, 0, 3.8, -0.4, 2, 2, 2, 18, 0.42));
    const parts = [
      fluff(q, 1, 0, 11, 0, 4.3, 3.9, 7, 60, 0.3),
      fluff(q, 2, 0, 15.5, 6, 3.4, 5, 3.4, 32, 0.32),
      fluff(q, 5, 0, 22, 8.6, 4.4, 4.2, 4.1, 44, 0.3),
      fluff(q, 6, 0, 26.6, 8.2, 3.6, 2.6, 3.4, 26, 0.36),
      puff(q, 0, 19.7, 12.4, 1.9, 1.6, 2.4, "#dea06a", 8),
      puff(q, 0, 20.3, 14.6, 0.75, 0.6, 0.45, "#161213", 7)
    ];
    for (const s of [-1, 1]) {
      parts.push(fluff(q, 7 + s, 4.9 * s, 18, 8.3, 1.6, 5.2, 2.2, 22, 0.42));
      parts.push(puff(q, 1.95 * s, 23, 12.2, 0.58, 0.6, 0.35, "#1f1512", 7));
      parts.push(puff(q, 2.15 * s, 23.25, 12.48, 0.16, 0.16, 0.1, "#ffffff", 5));
    }
    const gem = (x, y, z, r, color) => moved(lathe({ profile: [[0, -1.3 * r * q], [r * q, 0], [0.7 * r * q, 0.45 * r * q], [0, 0.55 * r * q]], segments: 6, color, emissive: 0.9 }), x * q, y * q, z * q);
    const band = [torus(4.7 * q, 0.6 * q, "#e8b25a", 0, 24, 6)];
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2 + 0.11;
      band.push(puff(q, Math.cos(a) * 5.2, (hash(i, 8) - 0.5) * 0.5, Math.sin(a) * 5.2, 0.3 + 0.16 * hash(i, 3), 0.26, 0.3, "#1a1410", 5));
      if (i % 3 === 1 && Math.sin(a) > -0.3) band.push(gem(Math.cos(a) * 5.35, 0.25, Math.sin(a) * 5.35, 0.36, i % 2 ? "#9fe3ff" : "#f4fbff"));
    }
    band.push(gem(0, -1.25, 5.45, 0.75, "#f4fbff"), puff(q, 0, -0.3, 5.4, 0.22, 0.35, 0.22, "#e8b25a", 5));
    const cap = lathe({ profile: [[3 * q, 0], [2.6 * q, 1.6 * q], [1.8 * q, 3.4 * q], [1 * q, 4.8 * q], [0.4 * q, 5.8 * q], [0, 6.3 * q]], segments: 10, color: "#d8213a" });
    const tip = cap.verts;
    for (let i = 0; i < tip.length; i += 3) { const t = tip[i + 1] / (6.3 * q); tip[i] += t * t * 2.2 * q; tip[i + 1] -= t * t * t * 1.2 * q; }
    const santa = merge(cap, torus(3 * q, 0.75 * q, "#f7f4ef", 0, 16, 6), puff(q, 2.2, 5.1, 0, 0.95, 0.95, 0.95, "#fbf9f5", 7));
    turnedZ(santa, -0.28); turnedX(santa, -0.15); moved(santa, 0.4 * q, 28.4 * q, 8 * q);
    parts.push(santa);
    const collar = merge(...band);
    turnedX(collar, 0.3); moved(collar, 0, 16.6 * q, 7 * q);
    parts.push(collar);
    return merge(...parts);
  };
  BL.characters.add({
    handle: "tiffanyvarty",
    joined: 1793927094,
    lastCommit: 1793927094,
    look: { height, build: "slim", face: "nose", noBrow: true, skin: "#f6d2b8", hair: "#f26a1b", fur: "#1b1b1f" },
    voice: {
      poke: "Hands off, I'm on a mission.",
      idle: ["Mission log: stack sats, save the island.", "No villain outruns a Lightning payment.", "Diamond hands, diamond club.", "Call me when the mempool clears."]
    },
    dress: {
      model(k) {
        const H = BL.heroBody, { makeVox, voxelGeometry, geometry } = BL.models, u = k.u, F = H.FRONT;
        const top = "#1b1b1f", topDk = "#2a2a31", pink = "#e23a72", pinkDk = "#c42f62", skin = "#f6d2b8", skinDk = "#e6bca0", red = "#d3122b", redDk = "#a50d22", bow = "#ec2a3e";
        const body = H.build(k, {
          slim: true, skin, torso: [red, red, top, top, top, top, top, top, top, top, top, topDk, null], sleeve: top,
          belt: { color: "#7a4a26", gold: "#ffc23c", goldDark: "#c98a1b", goldLight: "#ffe08a" },
          skirt: [[1.5, red, redDk, 0.12], [2, redDk, null, 0.02]],
          emblem: (g, chestZ, y0, y1) => {
            const z = chestZ(y0) + 0.02, at = (x, t) => [x, y0 + (y1 - y0) * t, z - (chestZ(y0) - chestZ(y0 + (y1 - y0) * t))];
            H.slab(g, [at(0.5, 0.98), at(0.05, 0.56), at(0.62, 0.56), at(-0.4, 0.02), at(-0.02, 0.46), at(-0.58, 0.46)], F, 0.08, 1, "#ffc23c", "#c98a1b");
          },
          boot: { color: "#17171a", sole: "#2f2f34", detail: (g, B) => {
            const z = B.foot[0][5] + B.foot[0][2] - 0.6, y = B.foot[1][0] + 0.1, n = [0, 0.8, 0.6];
            for (const side of [-1, 1]) H.slab(g, [[0.12 * side, y - 0.2, z], [0.85 * side, y - 0.42, z], [0.85 * side, y + 0.42, z], [0.12 * side, y + 0.2, z]], n, 0.22, 0.85, bow, red);
            H.slab(g, H.rect(-0.2, 0.2, y - 0.22, y + 0.22, z), n, 0.3, 0.8, redDk);
          } }
        });
        const armL = merge(body.arm), ink = "#3a2350", high = [0.95 / body.armScale, -2.05, -0.25], low = [0.85 / body.armScale, -6.1, -0.75];
        const span = Math.hypot(low[0] - high[0], low[1] - high[1], low[2] - high[2]), down = high.map((v, i) => (low[i] - v) / span);
        const outLength = Math.hypot(down[1], down[0]), out = [-down[1] / outLength, down[0] / outLength, 0];
        const lean = down[2], sideLength = Math.sqrt(1 - lean * lean), side = [-lean * down[0] / sideLength, -lean * down[1] / sideLength, (1 - lean * lean) / sideLength];
        const P = (across, along) => [(high[0] + down[0] * along + side[0] * across) * u, (high[1] + down[1] * along + side[1] * across) * u, (high[2] + down[2] * along + side[2] * across) * u];
        H.slab(armL, [P(-0.6, 0.3), P(0.6, 0.3), P(0.6, 0.65), P(-0.6, 0.65)], out, 0.02 * u, 1, ink);
        H.slab(armL, [P(-0.18, 0.65), P(0.18, 0.65), P(0.18, 1.8), P(-0.18, 1.8)], out, 0.02 * u, 1, ink);
        const skull = () => H.loft(geometry(), [[0, 2.1, 2.3, 0.8, 0, 0.3], [1.2, 3.05, 3, 0.9], [4.6, 3.25, 3, 0.9], [6.3, 3, 2.8, 1], [7, 2, 1.9, 0.8]], skin);
        const face = (shut) => {
          const g = skull(), z = 3.005;
          for (const side of [-1, 1]) {
            const X = (a, b) => [Math.min(a * side, b * side), Math.max(a * side, b * side)], cx = 1.6 * side;
            if (shut) {
              H.slab(g, H.rect(cx - 0.85, cx + 0.85, 3.05, 3.25, z, 0.08), F, 0.04, 1, "#2a1a14");
            } else {
              H.slab(g, H.rect(cx - 0.85, cx + 0.85, 2.6, 3.9, z, 0.32), F, 0.04, 1, "#fbf8f2", "#e3dccf");
              H.slab(g, H.rect(cx - 0.56, cx + 0.56, 2.64, 3.84, z + 0.04, 0.3), F, 0.03, 1, "#2a7d47");
              H.slab(g, H.rect(cx - 0.46, cx + 0.46, 2.72, 3.74, z + 0.07, 0.26), F, 0.02, 1, "#3fb065");
              H.slab(g, H.rect(cx - 0.22, cx + 0.22, 2.98, 3.46, z + 0.09, 0.08), F, 0.02, 1, "#15100d");
              H.slab(g, H.rect(cx - 0.36, cx - 0.1, 3.42, 3.68, z + 0.11), F, 0.02, 1, "#ffffff");
              H.slab(g, H.rect(cx - 0.95, cx + 0.95, 3.84, 4.04, z + 0.04, 0.06), F, 0.05, 1, "#2a1a14");
              const [fx0, fx1] = X(2.45, 2.95);
              H.slab(g, [[fx0, 3.86, z + 0.04], [fx1, 3.98, z + 0.04], [side > 0 ? fx1 : fx0, 4.3, z + 0.04]], F, 0.05, 1, "#2a1a14");
            }
            const [bx0, bx1] = X(0.75, 2.6);
            H.slab(g, H.rect(bx0, bx1, 4.34, 4.55, z, 0.06, 0.09 * side), F, 0.08, 1, "#b0500f");
            H.slab(g, H.rect(2.1 * side - 0.5, 2.1 * side + 0.5, 1.7, 2.25, z, 0.2), F, 0.012, 1, "#f5a3b1");
            H.slab(g, [[0, 1.2, z], [0.78 * side, 1.27, z], [0.3 * side, 1.47, z], [0, 1.38, z]], F, 0.07, 0.96, pink, pinkDk);
          }
          H.slab(g, [[-0.78, 1.27, z], [-0.42, 0.97, z], [0.42, 0.97, z], [0.78, 1.27, z], [0, 1.2, z]], F, 0.09, 0.94, "#ec4f83", pinkDk);
          H.slab(g, [[-0.3, 1.95, z], [0.3, 1.95, z], [0.17, 2.75, z], [-0.17, 2.75, z]], F, 0.32, 0.6, skin, skinDk);
          return g;
        };
        const hair = "#f26a1b", hairDk = "#d95a12", band = "#141416", v = makeVox();
        const tone = (x, y, z) => ((Math.imul(x + 3, 73856093) ^ Math.imul(y + 5, 19349663) ^ Math.imul(z + 7, 83492791)) >>> 0) % 100;
        const lock = (x, y, z) => v.set(x, y, z, tone(x, y, z) < 20 ? 1 : 0);
        for (let x = 0; x < 8; x++) for (let z = 0; z < 8; z++) {
          const rim = x === 0 || x === 7 || z === 0 || z === 7, corner = (x === 0 || x === 7) && (z === 0 || z === 7);
          if (!corner) lock(x, 7, z);
          if (!rim && z < 6) lock(x, 8, z);
          if (x >= 2 && x <= 5 && z >= 1 && z <= 3 && tone(x, 9, z) < 70) lock(x, 9, z);
          if (!rim || corner) continue;
          v.set(x, 6, z, 2);
          if (z === 0) for (let y = x >= 2 && x <= 5 ? 0 : 2; y <= 5; y++) lock(x, y, z);
          if ((x === 0 || x === 7) && z <= 5) for (let y = z <= 4 ? -1 - (tone(x, 0, z) % 3) : 1 + (x ? 1 : 0); y <= 5; y++) lock(x, y, z);
          if ((x === 0 || x === 7) && z === 6) for (let y = 3; y <= 5; y++) lock(x, y, z);
        }
        for (const x of [-1, 8]) for (let z = 1; z <= 4; z++) for (let y = 1; y <= 5; y++) if (tone(x, y, z) < 62 && !(y === 5 && (z === 1 || z === 4))) lock(x, y, z);
        for (let x = 1; x <= 5; x++) lock(x, 5, 7);
        for (let x = 1; x <= 2; x++) lock(x, 4, 7);
        lock(6, 5, 7);
        for (const x of [3, 4]) {
          v.set(x, 7, -1, 2);
          lock(x, 8, -1); lock(x, 6, -1);
          for (let y = 3; y <= 8; y++) lock(x, y, -2);
          for (let y = 0; y <= 5; y++) lock(x, y, -3);
        }
        lock(3, -1, -3);
        const blocks = voxelGeometry(v, { unit: u, palette: [hair, hairDk, band], origin: { x: -4 * u, y: 0, z: -4 * u } });
        const ribbon = (g, pts, w, color, back) => {
          for (let i = 0; i + 1 < pts.length; i++) {
            const [a, b] = [pts[i], pts[i + 1]], wa = w * (1 + i * 0.06), wb = w * (1 + (i + 1) * 0.06);
            const quad = [[a[0] - wa, a[1], a[2]], [a[0] + wa, a[1], a[2]], [b[0] + wb, b[1], b[2]], [b[0] - wb, b[1], b[2]]];
            if (i + 2 === pts.length) quad.splice(3, 0, [b[0], b[1] + wb * 0.9, b[2]]);
            H.both(g, quad, color, back);
          }
        };
        const bowGeo = () => {
          const g = geometry(), c = [0, 9.3, -5.7], ry = "#e8253a", rd = "#a80f22";
          const loop = (s) => lathe({ profile: [[0, -1], [0.7, -0.75], [1, 0], [0.7, 0.75], [0, 1]], segments: 8, color: ry });
          const parts = [];
          for (const s of [-1, 1]) {
            const L = loop(s), v = L.verts;
            for (let i = 0; i < v.length; i += 3) {
              const x = v[i] * 2.7, y = v[i + 1] * 4.5, z = v[i + 2] * 1.6, a = 1.25 * s;
              v[i] = c[0] + s * 4.1 + x * Math.cos(a) - y * Math.sin(a) * 0.55; v[i + 1] = c[1] + 0.9 + x * Math.sin(a) * 0.55 + y * Math.cos(a) * 0.62; v[i + 2] = c[2] + z - 0.3;
            }
            parts.push(L);
            const pts = [];
            for (let t = 0; t <= 1.0001; t += 0.125) pts.push([c[0] + s * (0.6 + 1.6 * t) + Math.sin(t * 8 + s) * 0.6, c[1] - 0.8 - t * 17, c[2] - 0.35 - Math.sin(t * 3.1) * 0.9 + t * 1.2]);
            ribbon(g, pts, 0.8, ry, rd);
          }
          parts.push(lathe({ profile: [[0, -1.6], [1.5, -1.05], [1.7, 1.05], [0, 1.6]], segments: 7, color: rd }));
          const kv = parts[parts.length - 1].verts;
          for (let i = 0; i < kv.length; i += 3) { const y = kv[i + 1]; kv[i + 1] = c[1] + kv[i] * 0; kv[i] = kv[i]; kv[i + 1] = c[1] + y; kv[i + 2] = c[2] - 0.2 + kv[i + 2] * 0.7; }
          return merge(g, ...parts);
        };
        const lights = () => {
          const T = H.trunk(true), geo = [], COLS = ["#ff2d3d", "#2fd655", "#2f8bff", "#ffd23a", "#ff8a1f", "#c45cff"], N = 64, pts = [];
          for (let i = 0; i < N; i++) {
            const a = i / N * Math.PI * 2, f = Math.max(0, Math.sin(a)), y = T.top - 0.05 - 1.15 * f * f;
            const [hx, hz, , cz] = T.ring(y);
            pts.push(T.lift([Math.cos(a) * hx, y, cz + Math.sin(a) * hz], [Math.cos(a), 0.2, Math.sin(a)], 0.12));
          }
          for (let i = 0; i < N; i++) {
            const a = pts[i], b = pts[(i + 1) % N], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d);
            geo.push(BL.models.along(lathe({ profile: [[0.06, 0], [0.06, l]], segments: 4, color: "#1d4a22" }), a[0], a[1], a[2], d[0], d[1], d[2]));
            if (i % 3 === 0) {
              const o = [a[0] - (pts[(i + N - 1) % N][0] + pts[(i + 1) % N][0]) / 2 + a[0], 0, 0], ang = i / N * Math.PI * 2, out = [Math.cos(ang), -0.9, Math.sin(ang)];
              const bulb = lathe({ profile: [[0, 0], [0.15, 0.07], [0.24, 0.3], [0.2, 0.58], [0, 0.76]], segments: 6, color: COLS[(i / 3) % COLS.length], emissive: 1 });
              geo.push(BL.models.along(bulb, a[0], a[1], a[2], out[0], out[1], out[2]));
            }
          }
          return merge(...geo);
        };
        const head = (shut) => merge(blocks, H.scaled(face(shut), u), H.scaled(bowGeo(), u));
        return { ...body, torso: merge(body.torso, H.scaled(lights(), u)), armL, headOpen: head(false), headClosed: head(true) };
      },
      torso(k, v) {
        const top = k.color("#1b1b1f"), topDk = k.color("#2a2a31"), shorts = k.color("#e23a72"), shortsDk = k.color("#c42f62");
        const belt = k.color("#7a4a26"), bolt = k.color("#ffc23c");
        v.fill(0, 8, 0, 2, 0, 5, shorts);
        v.fill(1, 7, 3, 7, 1, 4, top);
        v.fill(2, 6, 7, 7, 1, 4, topDk);
        v.fill(0, 8, 2, 2, 0, 5, belt);
        v.set(4, 2, 5, bolt);
        for (const [x, y] of [[5, 6], [4, 6], [4, 5], [3, 5], [4, 4], [3, 4]]) v.set(x, y, 4, bolt);
        k.loin = [shorts, shortsDk];
      },
      crown(k, v) {
        for (let y = -5; y <= 5; y++) for (let x = -1; x <= 7; x++) v.del(x, y, -2);
        const band = k.color("#141416");
        for (let x = -1; x <= 7; x++) v.set(x, 6, 6, band);
        for (let z = -1; z <= 5; z++) { v.set(-1, 6, z, band); v.set(7, 6, z, band); }
        for (let y = 5; y <= 9; y++) for (let x = 2; x <= 4; x++) v.set(x, y, -2, k.hairJ());
        for (let y = -1; y <= 7; y++) for (let x = 3 - (y < 2 ? 0 : 1); x <= 3 + (y < 2 ? 0 : 1); x++) v.set(x, y, -3, k.hairJ());
        for (let x = 0; x <= 3; x++) v.set(x, 5, 6, k.hairJ());
      },
      eyes(k, v) {
        const green = k.color("#3fb065"), spark = k.P.white;
        for (const [x0, x1] of [[0, 1], [5, 6]]) for (let x = x0; x <= x1; x++) for (let y = 2; y <= 4; y++) {
          v.set(x, y, 5, y === 4 && (x === 0 || x === 6) ? spark : green);
          k.eyeCells.push([x, y]);
        }
        return true;
      },
      mark(k, v) {
        const P = k.P, lip = k.color("#e23a72"), blush = k.color("#f5a3b1");
        v.set(1, 2, 5, k.color("#3fb065"));
        v.set(5, 2, 5, k.color("#3fb065"));
        v.set(1, 3, 5, P.black);
        v.set(5, 3, 5, P.black);
        v.set(0, 5, 6, P.black);
        v.set(6, 5, 6, P.black);
        v.del(3, 3, 6);
        v.fill(2, 4, 0, 0, 6, 6, lip);
        v.set(1, 1, 6, lip);
        v.set(5, 1, 6, lip);
        v.set(0, 1, 5, blush);
        v.set(6, 1, 5, blush);
      },
      club: () => ({ default: clubGeometry() }),
      extras(k) {
        const pu = k.u, pup = k.parts.dog = createNode({ position: { x: 0.55 * k.h, y: -k.legH, z: -0.2 * k.h }, geometry: pupGeometry(pu) });
        const limb = (part, x, y, z) => { const n = createNode({ position: { x: x * pu, y: y * pu, z: z * pu }, geometry: pupGeometry(pu, part) }); addChild(pup, n); return n; };
        pup.legs = [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.4], [0.85, -1.4]].map(([x, z]) => limb("leg", x, 2, z));
        pup.tail = limb("tail", 0, 3.6, -1.85);
        pup.packAt = { y: 4.2 * pu, z: -1 * pu, scale: 0.25 };
        addChild(k.root, pup);
        if (BL.models.STYLE === "R") return;
        const u = k.u, boot = "#141416", sole = "#2a2a2e";
        const bow = "#ff6fa8", knot = "#e23a72";
        const bootGeo = merge(
          box({ w: 4.3 * u, h: 2.2 * u, d: 7.4 * u, color: boot, offset: { y: -3.9 * u, z: 1 * u } }),
          box({ w: 4.4 * u, h: 0.4 * u, d: 7.5 * u, color: sole, offset: { y: -4.9 * u, z: 1 * u } }),
          box({ w: 1.3 * u, h: 1.1 * u, d: 0.4 * u, color: bow, offset: { x: -0.85 * u, y: -3.2 * u, z: 4.85 * u } }),
          box({ w: 1.3 * u, h: 1.1 * u, d: 0.4 * u, color: bow, offset: { x: 0.85 * u, y: -3.2 * u, z: 4.85 * u } }),
          box({ w: 0.6 * u, h: 0.6 * u, d: 0.55 * u, color: knot, offset: { y: -3.2 * u, z: 4.9 * u } }),
          box({ w: 0.35 * u, h: 0.8 * u, d: 0.35 * u, color: bow, offset: { x: -0.4 * u, y: -3.85 * u, z: 4.9 * u } }),
          box({ w: 0.35 * u, h: 0.8 * u, d: 0.35 * u, color: bow, offset: { x: 0.4 * u, y: -3.85 * u, z: 4.9 * u } })
        );
        addChild(k.parts.legR, createNode({ geometry: bootGeo }));
        addChild(k.parts.legL, createNode({ geometry: bootGeo }));
        const ink = "#3a2350", tx = 1.52 * u;
        const tattoo = merge(
          box({ w: 0.06 * u, h: 0.4 * u, d: 1.8 * u, color: ink, offset: { x: tx, y: -4.4 * u } }),
          box({ w: 0.06 * u, h: 1.8 * u, d: 0.4 * u, color: ink, offset: { x: tx, y: -5.5 * u } })
        );
        addChild(k.parts.armL, createNode({ geometry: tattoo }));
      }
    }
  });
})();
