// =====================================================================
// RC56 – In a town where every sneeze swaps you into the nearest painting (mailman lands in a giant fruit bowl, the mayor becomes a portrait with a huge mustache, grandma rides a painted horse; art student Pia, museum closes in five minutes, grumpy guard locks up; dust from a pirate painting – ACHOO – pirate ship in a storm, captain draws his sword, paintbrush duel, rope swing, captain falls into the painted sea; frame on the mast → giant sunflowers + bees → stormy ocean + huge wave → one last frame, she lands on the museum floor as the guard turns the key – twist: an empty frame behind the guard, he came out of a painting fifty years ago and never went back). Timed to rc56/words.json (voice atempo 1.22)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, checkerTex, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const arc = (a, b, h, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(Math.PI * clamp(u)) * h, lerp(a.z, b.z, u));
const pk = (T, ...ts) => { let r = ts[0]; ts.forEach(t => { if (T > t) r = t; }); return r; };

// ---------- painted textures ----------
function strokes(g, w, h, cols, n, seed, len = 30, lw = 7) {
  const r = rng(seed); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, a = r() * 7; g.strokeStyle = cols[i % cols.length]; g.lineWidth = lw * (.6 + r()); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * len, y + Math.sin(a) * len * .5, x + Math.cos(a + .8) * len * 1.6, y + Math.sin(a + .8) * len); g.stroke(); }
}
function swirl(g, x, y, r0, col, lw = 6) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let a = 0; a < 12; a += .2) { const r = r0 * (1 - a / 13); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * .8); } g.stroke(); }
const PAINT = {
  pirate(g, w, h) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d2a5a'); gr.addColorStop(.6, '#4a5fa8'); gr.addColorStop(1, '#16335a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    strokes(g, w, h * .6, ['#6f86d6', '#2a3a7a', '#f2e28a'], 60, 3, 22, 6); swirl(g, w * .25, h * .2, 28, '#f2e28a'); swirl(g, w * .7, h * .15, 22, '#9fb4ff');
    g.fillStyle = '#ffe14a'; g.beginPath(); g.moveTo(w * .82, h * .05); g.lineTo(w * .76, h * .25); g.lineTo(w * .8, h * .25); g.lineTo(w * .74, h * .42); g.lineTo(w * .86, h * .2); g.lineTo(w * .82, h * .2); g.fill();
    g.fillStyle = '#5a3218'; g.beginPath(); g.moveTo(w * .15, h * .68); g.lineTo(w * .85, h * .68); g.lineTo(w * .75, h * .8); g.lineTo(w * .25, h * .8); g.fill();
    g.fillStyle = '#3a2210'; g.fillRect(w * .48, h * .28, 6, h * .4); g.fillStyle = '#f4ecd8'; g.fillRect(w * .32, h * .32, w * .34, h * .14); g.fillRect(w * .36, h * .48, w * .28, h * .16); g.fillStyle = '#111'; g.fillRect(w * .5, h * .25, 26, 14);
    strokes(g, w, h, ['#2f6fb0', '#9fd2ff', '#16335a'], 70, 4, 26, 7); g.globalAlpha = 1; },
  sun(g, w, h) { g.fillStyle = '#3f8fd8'; g.fillRect(0, 0, w, h); strokes(g, w, h * .5, ['#7fc0ff', '#ffffff', '#2f6fb0'], 50, 8, 24, 6); swirl(g, w * .8, h * .14, 24, '#fff3a0', 7);
    g.fillStyle = '#7fbf3a'; g.fillRect(0, h * .55, w, h * .45); strokes(g, w, h, ['#5a9a2a', '#a8d84a'], 40, 9, 20, 6);
    const r = rng(5); for (let i = 0; i < 9; i++) { const x = w * (.1 + r() * .8), y = h * (.45 + r() * .4), s = 14 + r() * 14; g.strokeStyle = '#3f8a2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, h); g.stroke(); g.fillStyle = '#ffcc1a'; for (let k = 0; k < 12; k++) { const a = k / 12 * 7; g.beginPath(); g.ellipse(x + Math.cos(a) * s, y + Math.sin(a) * s, s * .5, s * .25, a, 0, 7); g.fill(); } g.fillStyle = '#6b3f12'; g.beginPath(); g.arc(x, y, s * .6, 0, 7); g.fill(); } },
  ocean(g, w, h) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#22284a'); gr.addColorStop(.45, '#3a5a8a'); gr.addColorStop(1, '#0d3a5a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    strokes(g, w, h * .45, ['#5a6aa0', '#9fb4ff', '#1a2040'], 50, 12, 24, 6);
    g.fillStyle = '#1f6f9a'; g.beginPath(); g.moveTo(0, h * .7); g.quadraticCurveTo(w * .3, h * .25, w * .62, h * .42); g.quadraticCurveTo(w * .5, h * .52, w * .66, h * .6); g.lineTo(w, h * .62); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.moveTo(w * .05, h * .6); g.quadraticCurveTo(w * .3, h * .24, w * .62, h * .42); g.stroke(); swirl(g, w * .55, h * .44, 16, '#ffffff', 6);
    strokes(g, w, h, ['#3fa0d0', '#ffffff', '#0d3a5a'], 60, 13, 22, 6); },
  fruit(g, w, h) { g.fillStyle = '#e8c98a'; g.fillRect(0, 0, w, h); strokes(g, w, h, ['#d8b070', '#f4dca8'], 40, 21, 26, 8); g.fillStyle = '#8a5a35'; g.fillRect(0, h * .72, w, h * .28);
    g.fillStyle = '#4f7fd9'; g.beginPath(); g.ellipse(w * .5, h * .66, w * .36, h * .12, 0, 0, Math.PI); g.fill(); [[.35, .55, '#e8203f'], [.5, .5, '#ff9a1a'], [.62, .56, '#7a3fb0'], [.44, .45, '#3fae4a']].forEach(([x, y, c]) => { g.fillStyle = c; g.beginPath(); g.arc(w * x, h * y, w * .1, 0, 7); g.fill(); }); },
  meadow(g, w, h) { g.fillStyle = '#8fd0ff'; g.fillRect(0, 0, w, h); strokes(g, w, h * .5, ['#ffffff', '#bfe6ff'], 40, 31, 24, 7); g.fillStyle = '#6fbf4a'; g.fillRect(0, h * .55, w, h); strokes(g, w, h, ['#4f9a3a', '#a8e05a', '#ff8fab'], 50, 32, 16, 6); },
  guardBg(g, w, h) { g.fillStyle = '#2f5a44'; g.fillRect(0, 0, w, h); strokes(g, w, h, ['#3f7a5a', '#244a38', '#5a8a6a'], 70, 41, 28, 9); },
  guard(g, w, h) { PAINT.guardBg(g, w, h); PAINT.guardFig(g, w, h, '#23314d', '#e8c6a0'); },
  empty(g, w, h) { PAINT.guardBg(g, w, h); PAINT.guardFig(g, w, h, '#f4ecd8', '#f4ecd8', true); },
  guardFig(g, w, h, body, skin, blank) { g.fillStyle = body; g.fillRect(w * .3, h * .42, w * .4, h * .58); g.fillRect(w * .18, h * .44, w * .12, h * .4); g.fillRect(w * .7, h * .44, w * .12, h * .4); g.fillStyle = skin; g.fillRect(w * .36, h * .18, w * .28, h * .24);
    if (blank) { g.fillRect(w * .33, h * .1, w * .34, h * .1); return; } g.fillStyle = '#1b2a6b'; g.fillRect(w * .33, h * .1, w * .34, h * .1); g.fillRect(w * .4, h * .2, w * .3, h * .03); g.fillStyle = '#111'; g.fillRect(w * .42, h * .26, 8, 8); g.fillRect(w * .54, h * .26, 8, 8); g.fillStyle = '#dddddd'; g.fillRect(w * .41, h * .34, w * .18, h * .03); g.fillStyle = '#ffd23a'; g.fillRect(w * .36, h * .5, 12, 12); },
  museum(g, w, h) { g.fillStyle = '#7a2633'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a070'; g.fillRect(0, h * .7, w, h * .3); [[.1, .2], [.55, .2]].forEach(([x, y]) => { g.fillStyle = '#d4a030'; g.fillRect(w * x, h * y, w * .35, h * .35); g.fillStyle = '#3f8fd8'; g.fillRect(w * x + 8, h * y + 8, w * .35 - 16, h * .35 - 16); }); strokes(g, w, h, ['#8a3040', '#5a1a24'], 30, 51, 20, 5); },
  street(g, w, h) { g.fillStyle = '#ffd9a0'; g.fillRect(0, 0, w, h); strokes(g, w, h, ['#ffb070', '#ffe8c0', '#ff8fab'], 50, 61, 24, 7); g.fillStyle = '#4f7fd9'; g.fillRect(w * .1, h * .3, w * .3, h * .5); g.fillStyle = '#e8503f'; g.fillRect(w * .55, h * .2, w * .35, h * .6); },
  streetMan(g, w, h) { PAINT.street(g, w, h); g.fillStyle = '#3fae6a'; g.fillRect(w * .4, h * .45, w * .2, h * .3); g.fillStyle = '#f3d2b0'; g.fillRect(w * .43, h * .3, w * .14, h * .14); g.fillStyle = '#111'; g.fillRect(w * .45, h * .35, 5, 5); g.fillRect(w * .52, h * .35, 5, 5); g.fillStyle = '#23314d'; g.fillRect(w * .41, h * .75, w * .08, h * .17); g.fillRect(w * .51, h * .75, w * .08, h * .17); },
};
const texCache = new Map();
function ptex(name, w = 256, h = 320) { const k = name + w + h; if (!texCache.has(k)) texCache.set(k, canvasTex(w, h, PAINT[name])); return texCache.get(k); }

// golden frame with a painting inside; faces +z
function frame(parent, w, h, name, o = {}) {
  const g = new THREE.Group(); parent.add(g); const gm = M(0xd4a030, { metalness: .45, roughness: .3, emissive: 0x5a3a00, emissiveIntensity: .35 }); const t = .7;
  box(g, w + t * 2, t, .6, gm, 0, h / 2 + t / 2, 0, .15); box(g, w + t * 2, t, .6, gm, 0, -h / 2 - t / 2, 0, .15); box(g, t, h, .6, gm, -w / 2 - t / 2, 0, 0, .15); box(g, t, h, .6, gm, w / 2 + t / 2, 0, 0, .15);
  const mat = new THREE.MeshStandardMaterial({ map: ptex(name), roughness: .8, emissive: 0xffffff, emissiveIntensity: 0, emissiveMap: ptex(name) });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); pl.position.z = .05; g.add(pl);
  if (o.back) { const b = box(g, w + t * 2, h + t * 2, .3, 0x6b4a2f, 0, 0, -.35, .05); }
  if (o.label) { const s = sign(o.label, Math.min(w, 6), 1.1, '#f4ecd8', '#2b2b2b', { border: '#d4a030' }); s.position.set(0, -h / 2 - 1.6, .1); g.add(s); }
  g.userData = { pl, mat, set(n) { mat.map = ptex(n); mat.emissiveMap = ptex(n); mat.needsUpdate = true; }, glow(k) { mat.emissiveIntensity = k; } };
  return g;
}
// painted sky dome
function paintSky(scene, top, mid, bot, cols, seed = 1, swirls = 6) {
  const t = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.5, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); strokes(g, w, h * .6, cols, 260, seed, 40, 9); const r = rng(seed + 1); for (let i = 0; i < swirls; i++) swirl(g, r() * w, 60 + r() * 160, 30 + r() * 40, cols[i % cols.length], 8); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false })); scene.add(m); return m;
}
// animated painted sea (vertex waves)
function paintSea(scene, base = '#1f5a8a', cols = ['#3f8fc8', '#bfe6ff', '#0d3a5a', '#ffffff'], amp = 1, seed = 5) {
  const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); strokes(g, w, h, cols, 240, seed, 34, 8); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(26, 26);
  const geo = new THREE.PlaneGeometry(900, 900, 70, 70); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: .55, flatShading: true })); m.rotation.x = -HALF; m.receiveShadow = true; scene.add(m);
  const pos = geo.attributes.position; const base0 = pos.array.slice();
  const h = (x, y, T, a) => (Math.sin(x * .09 + T * 1.6) * .6 + Math.cos(y * .11 - T * 1.2) * .5 + Math.sin((x + y) * .05 + T) * .4) * a;
  return { m, h: (x, z, T, a = amp) => h(x, -z, T, a), tick(T, a = amp) { for (let i = 0; i < pos.count; i++) { const x = base0[i * 3], y = base0[i * 3 + 1]; pos.array[i * 3 + 2] = h(x, y, T, a); } pos.needsUpdate = true; geo.computeVertexNormals(); t.offset.x = T * .02; } };
}
function rain(scene, n = 320, w = 70, top = 46) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, 1.5, .07), new THREE.MeshBasicMaterial({ color: 0xdcecff, transparent: true, opacity: .6 }), n); im.frustumCulled = false; scene.add(im);
  const r = rng(11); const ps = [...Array(n)].map(() => [r() * w - w / 2, r(), r() * w - w / 2, 34 + r() * 18]); const d = new THREE.Object3D();
  return (T, cx = 0, cy = 0, cz = 0, slant = .25) => { ps.forEach((p, i) => { const u = (T * p[3] / top + p[1]) % 1; d.position.set(cx + p[0] + slant * u * 12, cy + top * (1 - u) - top * .35, cz + p[2]); d.rotation.set(0, 0, slant); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; };
}
function sparkles(scene, n = 30, col = 0xfff36b) {
  const r = rng(4); const ps = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.2, 0), new THREE.MeshBasicMaterial({ color: col, transparent: true })); scene.add(m); ps.push({ m, a: r() * 7, r: .6 + r() * 1.8, sp: 1 + r() * 2, h: r() }); }
  return (T, x, y, z, k = 1, s = 1) => ps.forEach(p => { const a = p.a + T * p.sp; const u = (T * .7 + p.h) % 1; p.m.position.set(x + Math.cos(a) * p.r * s, y + u * 3 * s, z + Math.sin(a) * p.r * s); p.m.material.opacity = k * (1 - u); p.m.visible = k > .01; p.m.rotation.y = T * 4; p.m.scale.setScalar(s); });
}
function sneezeFX(scene, n = 16) {
  const r = rng(n + 3); const ps = [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.35, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return { m, s: V(r() - .5, r() - .5, r() - .5), v: .7 + r() * .6 }; });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .1, 8, 32), new THREE.MeshBasicMaterial({ color: 0xfff3a0, transparent: true })); ring.visible = false; scene.add(ring);
  return (T, t0, o, d, k = 1) => { const u = (T - t0) / .7; const on = u > 0 && u < 1;
    ps.forEach(p => { p.m.visible = on; if (!on) return; const dist = easeOut(u) * 7 * p.v * k; p.m.position.set(o.x + d.x * dist + p.s.x * u * 3 * k, o.y + d.y * dist + p.s.y * u * 3 * k, o.z + d.z * dist + p.s.z * u * 3 * k); p.m.scale.setScalar((.5 + u * 1.5) * k); p.m.material.opacity = 1 - u; });
    ring.visible = on; if (on) { ring.position.set(o.x + d.x * u * 3, o.y + d.y * u * 3, o.z + d.z * u * 3); ring.lookAt(ring.position.clone().add(d)); ring.scale.setScalar((.5 + u * 6) * k); ring.material.opacity = 1 - u; } };
}
// colourful paint swirl (the "swap" effect): spiral of paint blobs collapsing into a point
function paintSwirl(scene, n = 40) {
  const r = rng(77); const cs = [0xff4f7b, 0xffd23a, 0x4fc3ff, 0x7dff6a, 0xb57bff, 0xffffff];
  const ps = [...Array(n)].map((_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 0), new THREE.MeshBasicMaterial({ color: cs[i % cs.length], transparent: true })); m.visible = false; scene.add(m); return { m, a: r() * 7, r: 2 + r() * 3, h: (r() - .5) * 5 }; });
  return (T, t0, c, dur = .8, dirIn = true) => { const u = (T - t0) / dur; const on = u > 0 && u < 1; ps.forEach(p => { p.m.visible = on; if (!on) return; const k = dirIn ? 1 - easeIn(u) : easeOut(u); const a = p.a + u * 9; p.m.position.set(c.x + Math.cos(a) * p.r * k, c.y + p.h * k, c.z + Math.sin(a) * p.r * k); p.m.material.opacity = 1 - u * .5; p.m.scale.setScalar(.6 + (1 - k)); }); };
}
function dustFall(scene, n = 50) {
  const r = rng(13); const pos = new Float32Array(n * 3); const base = [...Array(n)].map(() => [r() - .5, r(), r() - .5, .6 + r()]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xe8dcb8, size: .3, transparent: true, opacity: .95 })); pts.frustumCulled = false; scene.add(pts);
  return (T, a, b, w = 3) => { base.forEach(([x, y, z, sp], i) => { const u = (T * .35 * sp + y) % 1; pos[i * 3] = lerp(a.x, b.x, u) + x * w * (1 - u) + Math.sin(T * 2 + i) * .3; pos[i * 3 + 1] = lerp(a.y, b.y, u); pos[i * 3 + 2] = lerp(a.z, b.z, u) + z * w * (1 - u); }); geo.attributes.position.needsUpdate = true; };
}
function sparks(scene, n = 30, cols = [0xfff27a, 0xffffff, 0xffb02e]) { const r = rng(11); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.25, 0), new THREE.MeshBasicMaterial({ color: cols[i % 3], fog: false })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 14, (r() - .2) * 14, (r() - .5) * 14) }); } return (t, o, s = 1) => ps.forEach(p => { p.m.visible = t > 0 && t < .8; if (!p.m.visible) return; p.m.position.set(o.x + p.v.x * t * s, o.y + (p.v.y * t - 9 * t * t) * s, o.z + p.v.z * t * s); p.m.scale.setScalar(s * (1 - t)); }); }
function splashFX(scene, n = 34, col = 0x8fd8ff) { const r = rng(5); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 0), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .85 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 10, 6 + r() * 10, (r() - .5) * 10) }); } return (t, o, s = 1) => ps.forEach(p => { p.m.visible = t > 0 && t < 1.3; if (!p.m.visible) return; p.m.position.set(o.x + p.v.x * t * s, Math.max(o.y - 1, o.y + (p.v.y * t - 14 * t * t) * s), o.z + p.v.z * t * s); }); }

// ---------- characters ----------
function pia(f = 'happy') {
  const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x3b5bdb, hair: 'long', hairColor: 0xc0392b, face: f, shoes: 0xff5fa2 });
  [0, 1, 2].forEach(i => box(c.hips, 2.04, .22, 1.04, 0x2f7bd8, 0, .45 + i * .6, 0, .04));
  const ap = box(c.hips, 1.5, 1.7, .12, 0xf4ecd8, 0, .95, .55, .05); [[-.4, .6, 0xff4f7b], [.3, .3, 0xffd23a], [.1, 1.1, 0x4fc3ff], [-.2, -.1, 0x3fae6a]].forEach(([x, y, col]) => box(ap, .3, .3, .05, col, x, y - .3, .07, .1));
  const ber = new THREE.Mesh(new THREE.CylinderGeometry(.95, .9, .32, 18), M(0x8e3fc9)); ber.position.set(-.1, 1.62, 0); ber.rotation.z = .22; c.head.add(ber); ber.castShadow = true; box(c.head, .14, .22, .14, 0x8e3fc9, -.1, 1.86, 0, .05);
  const br = new THREE.Group(); br.position.set(0, -1.9, 0); c.armR.add(br); box(br, .28, 3.6, .28, 0x8a5a35, 0, -1.6, 0, .1); box(br, .4, .6, .4, 0xc0c6cc, 0, -3.6, 0, .08); const tip = box(br, .55, 1.3, .55, 0xff4f7b, 0, -4.4, 0, .25); c.brush = br; br.visible = false; c.tip = tip;
  return c;
}
function guardMan(f = 'angry') {
  const c = makeChar({ skin: SKINS.pale, shirt: 0x23314d, sleeve: 0x23314d, pants: 0x1b2440, hair: 'cap', capColor: 0x1b2a6b, badge: true, face: f, mustache: true, shoes: 0x111111 });
  box(c.head, .5, .12, .1, 0xdddddd, -.33, 1.12, .66, .03); box(c.head, .5, .12, .1, 0xdddddd, .33, 1.12, .66, .03);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.4, .06, 6, 16), M(0xc0c6cc, { metalness: .6, roughness: .3 })); ring.position.set(1.08, .3, .2); ring.rotation.y = HALF; c.hips.add(ring); [0, 1, 2].forEach(i => { const k = box(c.hips, .08, .5, .2, 0xffd23a, 1.1, -.1 - i * .05, .1 + i * .15, .03); k.rotation.x = i * .3; });
  const key = new THREE.Group(); key.position.set(0, -1.95, 0); c.armR.add(key); box(key, .16, 1.3, .1, 0xffd23a, 0, -.6, 0, .03); const kr = new THREE.Mesh(new THREE.TorusGeometry(.28, .08, 6, 14), M(0xffd23a, { metalness: .5, roughness: .3 })); kr.position.y = .2; key.add(kr); box(key, .3, .1, .1, 0xffd23a, .15, -1.1, 0, .02); c.key = key; key.visible = false;
  const fl = new THREE.Group(); fl.position.set(0, -1.9, .2); c.armL.add(fl); box(fl, .45, .45, 1.6, 0x2b2b2b, 0, 0, .3, .1); const lens = box(fl, .55, .55, .1, M(0xffffff, { emissive: 0xfff6c8, emissiveIntensity: 1.5 }), 0, 0, 1.1, .05); c.fl = fl; fl.visible = false;
  return c;
}
function captain(f = 'grin') {
  const c = makeChar({ skin: SKINS.tan, shirt: 0xb5212f, sleeve: 0xb5212f, vest: 0x111111, pants: 0x2b2b2b, hair: 'bald', face: f, shoes: 0x111111 });
  box(c.hips, 2.1, .3, 1.1, 0x5a3825, 0, .3, 0, .05); box(c.hips, .4, .4, .12, 0xffd23a, 0, .3, .56, .05);
  box(c.head, 2.4, .35, 1.6, 0x111111, 0, 1.45, 0, .12); box(c.head, 1.4, .8, 1.3, 0x111111, 0, 1.9, 0, .15); box(c.head, 1.42, .12, 1.32, 0xffd23a, 0, 1.6, 0, .04); box(c.head, .5, .4, .08, 0xffffff, 0, 1.95, .66, .05);
  box(c.head, .42, .38, .08, 0x111111, .32, .82, .68, .05); const st = box(c.head, 1.38, .08, .06, 0x111111, 0, .95, .68, .02); st.rotation.z = -.25;
  box(c.head, 1.34, .55, .3, 0x111111, 0, .12, .58, .15);
  const sw = new THREE.Group(); sw.position.set(0, -1.9, 0); c.armR.add(sw); box(sw, .28, 4.4, .1, M(0xdfe6ee, { metalness: .7, roughness: .2 }), 0, -2.4, 0, .03); box(sw, 1.3, .25, .3, 0xffc531, 0, -.15, 0, .05); box(sw, .22, .7, .22, 0x2b2b2b, 0, .3, 0, .05); c.sword = sw; sw.visible = false;
  return c;
}
function mailman(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0x7fb8ff, pants: 0x23314d, hair: 'cap', capColor: 0x23314d, face: f }); box(c.hips, .5, 1.3, 1.5, 0x8a5a35, 1.15, .8, .2, .1); return c; }
function mayor(f = 'happy') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x23314d, sleeve: 0x23314d, tie: 0xffd23a, pants: 0x23314d, hair: 'tophat', mustache: true, face: f }); const sash = box(c.torso, .4, 2.4, .1, 0xd6332f, 0, 0, .54, .04); sash.rotation.z = -.6;
  const ms = new THREE.Group(); ms.position.set(0, .48, .72); c.head.add(ms); [-1, 1].forEach(s => { const a = box(ms, 1.0, .3, .2, 0x3a2210, s * .5, 0, 0, .12); a.rotation.z = s * .25; const b = box(ms, .35, .35, .2, 0x3a2210, s * 1.0, .18, 0, .15); }); c.ms = ms; ms.scale.setScalar(.01); return c; }
function grandma(f = 'grin') { return makeChar({ skin: SKINS.pale, shirt: 0xff8fab, sleeve: 0xff8fab, pants: 0xcdb4db, dress: 0xcdb4db, hair: 'bun', hairColor: 0xdddddd, face: f, shoes: 0x6d4c41 }); }
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], sleeve: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }

// ---------- poses ----------
function sneezePose(c, u) {
  idlePose(c, 0, .2); if (u < -.7 || u > .6) return;
  if (u < 0) { const k = ease(seg(u, -.7, 0)); c.head.rotation.x = -.55 * k; c.hips.rotation.x = -.2 * k; c.armL.rotation.x = c.armR.rotation.x = -.7 * k; c.armL.rotation.z = -.4 * k; c.armR.rotation.z = .4 * k; }
  else { const k = 1 - seg(u, 0, .6); c.head.rotation.x = .5 * k; c.hips.rotation.x = .35 * k; c.armL.rotation.x = c.armR.rotation.x = .3 * k; }
}
function shockPose(c, T) { idlePose(c, T, .3); c.armL.rotation.z = -2.3; c.armR.rotation.z = 2.3; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5 + Math.sin(T * 10) * .1; }
function jumpPose(c, k = 1) { resetPose(c); c.legL.rotation.x = -1.3 * k; c.legR.rotation.x = -.5 * k; c.armL.rotation.z = -2.5 * k; c.armR.rotation.z = 2.5 * k; }
function divePose(c) { resetPose(c); c.hips.rotation.x = 1.25; c.armL.rotation.x = c.armR.rotation.x = -3.0; c.legL.rotation.x = .2; c.legR.rotation.x = -.2; }
function swingPose(c, T) { resetPose(c); c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; c.legL.rotation.x = -.9 + Math.sin(T * 6) * .2; c.legR.rotation.x = -.5 - Math.sin(T * 6) * .2; }
function swordPose(c, T, k = 1) { idlePose(c, T, .2); c.armR.rotation.x = -1.6 + Math.sin(T * 9) * .5 * k; c.armR.rotation.z = .3 + Math.sin(T * 7) * .3 * k; c.legL.rotation.x = .4; c.legR.rotation.x = -.4; }
function surfPose(c, T) { resetPose(c); c.g.rotation.y = c.g.rotation.y; c.legL.rotation.x = .5; c.legR.rotation.x = -.5; c.legL.rotation.z = -.2; c.legR.rotation.z = .2; c.armL.rotation.z = -1.4 + Math.sin(T * 4) * .2; c.armR.rotation.z = 1.4 - Math.sin(T * 4) * .2; c.hips.position.y = 1.7; c.hips.rotation.x = .2; }
function ridePose(c, T, k = 1) { resetPose(c); c.hips.rotation.x = .45; c.head.rotation.x = -.35; c.legL.rotation.z = -.55; c.legR.rotation.z = .55; c.legL.rotation.x = c.legR.rotation.x = -.6; c.armL.rotation.x = c.armR.rotation.x = -1.2 + Math.sin(T * 12) * .15 * k; c.hips.position.y = 2 + Math.abs(Math.sin(T * 6)) * .25 * k; }
function fallPose(c, T) { resetPose(c); c.armL.rotation.z = -2.6 + Math.sin(T * 20) * .4; c.armR.rotation.z = 2.6 - Math.sin(T * 20) * .4; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }

// ---------- props ----------
function horse(col = 0xffffff, mane = 0xffb6d5) {
  const h = new THREE.Group(); const body = new THREE.Group(); h.add(body); const C = M(col, { roughness: .7 });
  box(body, 6.4, 2.6, 2.4, C, 0, 5, 0, .7);
  const legs = [[2.3, .75], [2.3, -.75], [-2.3, .75], [-2.3, -.75]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 4.4, z); body.add(l); box(l, .75, 3.9, .75, C, 0, -1.9, 0, .2); box(l, .85, .5, .85, 0xffd23a, 0, -4.1, .05, .12); return l; });
  const neck = new THREE.Group(); neck.position.set(2.7, 5.8, 0); neck.rotation.z = -.55; body.add(neck); box(neck, 1.6, 3.6, 1.5, C, 0, 1.6, 0, .4);
  for (let i = 0; i < 5; i++) box(neck, .5, .8, .55, [0xff8fab, 0x4fc3ff, 0xffd23a, 0x7dff6a, 0xb57bff][i], -.75, .4 + i * .7, 0, .15);
  const head = new THREE.Group(); head.position.set(0, 3.2, 0); head.rotation.z = 1.25; neck.add(head);
  box(head, 1.4, 3.0, 1.4, C, 0, -1.1, 0, .4); box(head, 1.25, 1.0, 1.3, C, 0, -2.5, 0, .35);
  [-1, 1].forEach(s => { box(head, .35, .45, .1, 0xffffff, .15, -.3, s * .72, .05); box(head, .2, .3, .1, 0x111111, .2, -.3, s * .76, .04); const e = new THREE.Mesh(new THREE.ConeGeometry(.25, .7, 4), C); e.position.set(-.45, .7, s * .4); e.rotation.z = .6; head.add(e); });
  const tail = new THREE.Group(); tail.position.set(-3.2, 5.8, 0); body.add(tail); box(tail, .6, 3.2, .6, mane, 0, -1.4, 0, .2); tail.rotation.z = -.5;
  box(body, 2.6, .35, 2.7, 0x4fc3ff, .3, 6.4, 0, .1); box(body, 2.0, .4, 2.0, 0xff5fa2, .3, 6.7, 0, .12);
  h.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const U = { body, legs, neck, head, tail };
  U.gallop = (T, k = 1) => { const ph = T * 13; legs.forEach((l, i) => l.rotation.z = Math.sin(ph + [0, .6, 2.6, 3.2][i]) * .75 * k); body.position.y = Math.abs(Math.sin(ph)) * .5 * k; body.rotation.z = Math.sin(ph) * .06 * k; neck.rotation.z = -.55 + Math.sin(ph) * .12 * k; tail.rotation.z = -.9 - Math.sin(ph * .5) * .2 * k; };
  U.seat = (c, s) => { body.add(c.g); c.g.scale.setScalar(s); c.g.position.set(.3, 6.9 - 2 * s + .1 * s, 0); c.g.rotation.set(0, HALF, 0); };
  h.userData = U; return h;
}
// pirate ship, bow at +x, deck top y = 3.6 (local)
const DECK = 3.6;
function ship(parent) {
  const g = new THREE.Group(); parent.add(g); const wood = 0x6b3f22, dk = 0x4a2a14;
  box(g, 34, 5, 11, wood, 0, 1.1, 0, .6); box(g, 34.2, .6, 11.2, 0xd6a030, 0, 3.0, 0, .1); box(g, 8, 3, 9, wood, 16, 2.5, 0, .8);
  box(g, 33, .4, 10, 0xb07a45, 0, 3.4, 0, .05); for (let i = -7; i <= 7; i++) box(g, .08, .02, 10, 0x8a5a35, i * 2.2, 3.62, 0, .01);
  [-5, 5].forEach(z => { box(g, 30, .35, .35, dk, 0, 4.9, z, .08); for (let i = -7; i <= 7; i++) box(g, .3, 1.3, .3, dk, i * 2, 4.25, z, .05); });
  box(g, 7, 3.4, 10.6, wood, -13.5, 5.3, 0, .3); box(g, 7.4, .4, 11, dk, -13.5, 7.1, 0, .1); for (let i = 0; i < 3; i++) box(g, 1.2, 1.2, .1, 0xffe08a, -16 + i * 2.4, 5.4, 5.32, .1);
  const wh = new THREE.Group(); wh.position.set(-9.6, 5.6, 0); g.add(wh); const wr = new THREE.Mesh(new THREE.TorusGeometry(1, .12, 6, 16), M(dk)); wr.rotation.y = HALF; wh.add(wr); for (let i = 0; i < 4; i++) { const s = box(wh, .12, 2.6, .12, dk, 0, 0, 0, .03); s.rotation.x = i * Math.PI / 4; } box(g, .4, 2, .4, dk, -9.6, 4.6, 0, .05);
  const masts = [[1, 26], [10, 19]].map(([x, hgt]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, hgt, 10), M(dk)); m.position.set(x, DECK + hgt / 2, 0); m.castShadow = true; g.add(m); return m; });
  const sailM = M(0xf6f0e2, { roughness: .9, side: THREE.DoubleSide });
  const sails = [[1, 11.5, 11, 7], [1, 20, 9, 6], [10, 11, 9, 7], [10, 18.5, 7, 5]].map(([x, y, w, h]) => { const s = new THREE.Group(); s.position.set(x, y, 0); s.rotation.y = .5; g.add(s); const sl = box(s, .3, h, w, sailM, .4, 0, 0, .1); sl.scale.x = 1; box(s, .45, .45, w + 1.4, dk, 0, h / 2 + .2, 0, .1); const st = box(s, .32, h * .18, w * 1.0, 0xd6332f, .45, 0, 0, .05); return s; });
  const fl = new THREE.Group(); fl.position.set(1, DECK + 26.4, 0); g.add(fl); const flag = box(fl, .1, 2, 3.2, 0x111111, 0, 0, 1.6, .02); box(fl, .14, .7, .7, 0xffffff, 0, .2, 1.6, .1); box(fl, .14, .2, 1.2, 0xffffff, 0, -.45, 1.6, .02);
  const rope = (a, b) => { const d = b.clone().sub(a); const c = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, d.length(), 4), M(0x3a2a1a)); c.position.copy(a).add(b).multiplyScalar(.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(c); };
  rope(V(1, DECK + 25, 0), V(19, 4, 0)); rope(V(1, DECK + 25, 0), V(-16, 7.3, 4.5)); rope(V(1, DECK + 25, 0), V(-16, 7.3, -4.5)); rope(V(10, DECK + 18, 0), V(19, 4, 0));
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData = { fl, flag, sails, rock(T, k = 1) { g.rotation.x = Math.sin(T * 1.3) * .05 * k; g.rotation.z = Math.sin(T * 1.7) * .035 * k; g.position.y = Math.sin(T * 1.5) * .35 * k; fl.rotation.y = Math.sin(T * 9) * .25; sails.forEach((s, i) => s.scale.x = 1 + Math.sin(T * 3 + i) * .3); } };
  return g;
}
function sunflower(parent, x, z, s = 1, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const r = rng(seed);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, 10, 6), M(0x3f8a2a)); st.position.y = 5; g.add(st);
  [3.5, 6].forEach((y, i) => { const l = box(g, 2.2, .12, 1, 0x4fa83a, (i ? -1 : 1) * 1.1, y, 0, .05); l.rotation.z = (i ? 1 : -1) * .4; });
  const hd = new THREE.Group(); hd.position.set(0, 10.4, .3); hd.rotation.x = -.15 + r() * .2; hd.rotation.y = (r() - .5) * .6; g.add(hd);
  const pm = M(0xffcc1a, { roughness: .6 }); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const p = box(hd, .7, 1.6, .15, pm, Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0, .2); p.rotation.z = a - HALF; }
  const d = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, .4, 18), M(0x6b3f12, { roughness: .9 })); d.rotation.x = HALF; d.position.z = .15; hd.add(d);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData.hd = hd; return g;
}
function bee(parent) { const g = new THREE.Group(); parent.add(g); box(g, 1, .8, .8, 0xffd23a, 0, 0, 0, .3); [-.2, .2].forEach(x => box(g, .14, .82, .82, 0x111111, x, 0, 0, .05)); box(g, .3, .3, .3, 0x111111, .55, .1, 0, .1); const w1 = box(g, .5, .08, .7, M(0xffffff, { transparent: true, opacity: .8 }), 0, .5, .35, .04); const w2 = box(g, .5, .08, .7, M(0xffffff, { transparent: true, opacity: .8 }), 0, .5, -.35, .04); g.userData = { w1, w2 }; return g; }
function swarm(scene, n = 22) { const r = rng(23); const bs = [...Array(n)].map(() => ({ b: bee(scene), o: V((r() - .5) * 5, (r() - .5) * 3, (r() - .5) * 5), p: r() * 7 })); return (T, c, dirX = 1) => bs.forEach(({ b, o, p }) => { b.position.set(c.x + o.x + Math.sin(T * 5 + p) * .8, c.y + o.y + Math.sin(T * 7 + p) * .6, c.z + o.z + Math.cos(T * 4 + p) * .8); b.rotation.y = dirX > 0 ? 0 : Math.PI; b.userData.w1.rotation.x = Math.sin(T * 60 + p) * .6; b.userData.w2.rotation.x = -Math.sin(T * 60 + p) * .6; }); }
function easel(parent, x, z, name) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const lg = (a, b) => { const l = box(g, .2, 7, .2, 0x8a5a35, a, 3.3, b, .05); l.rotation.z = -a * .12; l.rotation.x = b * .15; }; lg(-1.2, .3); lg(1.2, .3); lg(0, -1.4); const f = frame(g, 3.6, 4.4, name); f.position.set(0, 4.8, .5); f.rotation.x = -.1; box(g, 4.2, .25, .6, 0x8a5a35, 0, 2.5, .5, .05); g.userData.f = f; return g; }
function bowl(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const b = new THREE.Mesh(new THREE.SphereGeometry(10, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(0x4f7fd9, { roughness: .4, side: THREE.DoubleSide })); b.position.y = 10; g.add(b); const rim = new THREE.Mesh(new THREE.TorusGeometry(10, .5, 8, 40), M(0xffffff)); rim.rotation.x = HALF; rim.position.y = 10; g.add(rim);
  const ap = (x, y, z, r, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), M(col, { roughness: .4 })); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  ap(-5, 6, -3, 3.4, 0xe8203f); ap(4.5, 6.5, -4, 3.2, 0xff9a1a); ap(-1, 7, -6, 3.0, 0x3fae4a); ap(5, 5.5, 3, 2.6, 0xe8203f); for (let i = 0; i < 9; i++) ap(-6 + (i % 3) * 1.6, 5 + Math.floor(i / 3) * 1.4, 3 + (i % 2), 1, 0x7a3fb0);
  const ban = new THREE.Mesh(new THREE.TorusGeometry(4, 1, 8, 16, Math.PI * .8), M(0xffe14a)); ban.position.set(1, 6.5, -1); ban.rotation.set(-.6, .3, 2.6); g.add(ban); box(g, 20, .3, 20, 0xb07a45, 0, 4.4, 0, .1); return g; }
function clockFace(parent) { const g = new THREE.Group(); parent.add(g); const t = canvasTex(256, 256, (c) => { c.fillStyle = '#d4a030'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.fillStyle = '#2b2b2b'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillRect(128 + Math.sin(a) * 90 - 5, 128 - Math.cos(a) * 90 - 10, 10, 20); } });
  const f = new THREE.Mesh(new THREE.CircleGeometry(3, 40), new THREE.MeshStandardMaterial({ map: t, roughness: .5 })); g.add(f);
  const hh = new THREE.Group(); hh.position.z = .1; g.add(hh); box(hh, .3, 1.6, .1, 0x111111, 0, .7, 0, .04); const mh = new THREE.Group(); mh.position.z = .15; g.add(mh); box(mh, .2, 2.4, .1, 0xd6332f, 0, 1.1, 0, .03);
  g.userData.set = (min) => { mh.rotation.z = -min / 60 * Math.PI * 2; hh.rotation.z = -(5 + min / 60) / 12 * Math.PI * 2; }; return g; }

// ---------- sets ----------
// gallery: x -35..35, z -30..30, h 22. back wall paintings: pirate x -18, ocean x 0 (y 12), sunflowers x 18. Left wall: guard frame z -6. Right wall: doors z 0.
function gallery(o = {}) {
  const sh = makeShell({ sky: 0x1a1420, fog: null, shadowSize: 40, sun: o.sun ?? 1.6, hemi: o.hemi ?? 1.3 }); const { scene } = sh;
  const ft = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#b98a5a' : '#a8784a'; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(((i * 97) % 256), i * 32, 3, 32); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(6, 6);
  room(scene, 70, 60, 22, o.wall ?? 0x8a2b3a, new THREE.MeshStandardMaterial({ map: ft, roughness: .45 }));
  box(scene, 70, 1.2, .4, 0x5a1a24, 0, .6, -29.8, .05); box(scene, 70, .5, .4, 0xd4a030, 0, 17, -29.8, .05);
  const pirate = frame(scene, 10, 8, 'pirate'); pirate.position.set(-18, 9, -29.5);
  const ocean = frame(scene, 9, 7.5, o.oceanName ?? 'ocean'); ocean.position.set(0, 9, -29.5);
  const sun = frame(scene, 9, 7.5, 'sun'); sun.position.set(18, 9, -29.5);
  const gf = frame(scene, 6, 8, o.guardName ?? 'empty', { label: 'NIGHT GUARD 1976' }); gf.position.set(-34.5, 8.5, -8); gf.rotation.y = HALF;
  const fr = frame(scene, 6, 7, 'fruit'); fr.position.set(-34.5, 8.5, 8); fr.rotation.y = HALF;
  const md = frame(scene, 6, 7, 'meadow'); md.position.set(34.5, 8.5, -12); md.rotation.y = -HALF;
  const banner = sign('ART MUSEUM', 16, 2.6, '#2b2b2b', '#ffd23a', { border: '#ffd23a' }); banner.position.set(0, 19.4, -29.6); scene.add(banner);
  if (o.benches !== false) { bench(scene, -10, 2, 0, 0x5a3825); bench(scene, 10, 2, 0, 0x5a3825); }
  const lights = [[-16, -14], [16, -14], [0, 6]].map(([x, z]) => { const l = new THREE.PointLight(0xffd9a0, o.pl ?? 150, 55); l.position.set(x, 15, z); scene.add(l); return l; });
  const spots = [-18, 0, 18].map(x => { const s = box(scene, 1.4, .5, .8, 0x2b2b2b, x, 16, -28.4, .1); return s; });
  return { sh, scene, pirate, ocean, sun, gf, lights, dark(k) { sh.sun.intensity = lerp(o.sun ?? 1.6, .03, k); sh.hemi.intensity = lerp(o.hemi ?? 1.3, .1, k); lights.forEach(l => l.intensity = lerp(o.pl ?? 150, 0, k)); } };
}
function dayTown(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 420], shadowSize: o.ss ?? 40 }); const { scene } = sh; ground(scene, 0x6fc25a, 1200); patch(scene, 0, o.roadZ ?? 0, 1200, 12, 0x8f98a3, .03); patch(scene, 0, (o.roadZ ?? 0) - 8, 1200, 4, 0xd8d8d8, .035);
  const r = rng(o.seed ?? 3); for (let i = -8; i <= 8; i++) building(scene, i * 17, o.farZ ?? -22, 13, 9 + r() * 14, 12, COLS[(i + 16) % 8]);
  for (let i = -6; i <= 6; i++) tree(scene, i * 17 + 8, -13, 0x4fae4a, 1);
  return { sh, scene };
}
// painted world: storm sea (pirate) / sunflowers / stormy ocean
function stormSea(o = {}) {
  const sh = makeShell({ sky: 0x2a3566, fog: [120, 400], shadowSize: o.ss ?? 40, sun: 1.8, hemi: 1.3 }); const { scene } = sh; sh.hemi.color.setHex(0xc8d4ff); scene.fog.color.setHex(0x34407a);
  paintSky(scene, '#141c40', '#3a4f98', '#6a7fc8', ['#8fa4ff', '#2a3a7a', '#f2e28a', '#c8d4ff'], o.seed ?? 3, 8);
  const sea = paintSea(scene, '#1f4f8a', ['#3f8fc8', '#bfe6ff', '#0d2a5a', '#ffffff'], o.amp ?? 1.2, 5);
  const rn = o.rain === false ? null : rain(scene, 360, 80, 50);
  return { sh, scene, sea, rn };
}
function sunField(o = {}) {
  const sh = makeShell({ sky: 0x6fb8ff, fog: [90, 380], shadowSize: o.ss ?? 40, sun: 2.4, hemi: 1.3 }); const { scene } = sh;
  paintSky(scene, '#2f6fd0', '#5fa8ff', '#bfe6ff', ['#ffffff', '#8fd0ff', '#fff3a0', '#3f8fd8'], o.seed ?? 9, 10);
  const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#8cc43a'; g.fillRect(0, 0, w, h); strokes(g, w, h, ['#6fa82a', '#b8e05a', '#5a9a2a', '#d8f07a'], 260, 7, 26, 8); }); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(60, 60);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 })); gr.rotation.x = -HALF; gr.receiveShadow = true; scene.add(gr);
  patch(scene, 0, 0, 1200, 4, 0xd9c59a, .03);
  const r = rng(o.seed ?? 9); const fl = []; for (let i = -16; i <= 16; i++) { fl.push(sunflower(scene, i * 4.2 + r() * 2, -5 - r() * 6, 1.2 + r() * .5, i + 40)); if (o.front) fl.push(sunflower(scene, i * 4.2 + 2 + r() * 2, 5 + r() * 6, 1.1 + r() * .5, i + 90)); }
  return { sh, scene, fl };
}
function oceanWorld(o = {}) {
  const sh = makeShell({ sky: 0x1a2240, fog: [80, 330], shadowSize: o.ss ?? 40, sun: 1.7, hemi: 1.25 }); const { scene } = sh; sh.hemi.color.setHex(0xbfd8ff); scene.fog.color.setHex(0x22305a);
  paintSky(scene, '#0d1230', '#24306a', '#4a5a9a', ['#ffffff', '#5a6aa0', '#9fb4ff', '#1a2040'], o.seed ?? 17, 12);
  const sea = paintSea(scene, '#164a7a', ['#3fa0d0', '#ffffff', '#0d3a5a', '#8fd8ff'], o.amp ?? 2.2, 15);
  const rn = rain(scene, 300, 80, 50);
  return { sh, scene, sea, rn };
}
// giant curling wave along x, facing +z
function bigWave(parent) { const g = new THREE.Group(); parent.add(g); const t = canvasTex(512, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.15, '#8fd8ff'); gr.addColorStop(.5, '#1f6f9a'); gr.addColorStop(1, '#0d3a5a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); strokes(c, w, h, ['#ffffff', '#3fa0d0', '#0d3a5a'], 160, 71, 30, 7); }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 160, 32, 1, true, -.2, Math.PI * 1.25), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .5 })); w.rotation.z = HALF; w.rotation.x = Math.PI; w.position.y = 16; g.add(w);
  const foam = new THREE.Mesh(new THREE.TorusGeometry(1.4, .9, 8, 12), M(0xffffff)); const fs = []; for (let i = 0; i < 24; i++) { const f = foam.clone(); f.position.set(-80 + i * 7, 0, 0); f.rotation.y = HALF; g.add(f); fs.push(f); }
  g.userData = { fs, w, tick(T) { t.offset.x = -T * .15; fs.forEach((f, i) => { f.position.set(-80 + i * 7, 31.5 + Math.sin(T * 4 + i) * .6, -4 + Math.cos(T * 3 + i) * 1.2); f.scale.setScalar(1 + Math.sin(T * 5 + i) * .25); }); } }; return g; }

// ======================= SHOTS =======================
export const TOTAL = 68.5;

// 1 HOOK – flash-forward: Pia bursts through a golden frame onto a stormy pirate deck, the captain swings his sword
S(0, 1.70, () => {
  const { sh, scene, sea, rn } = stormSea(); const sp = ship(scene); const p = pia('shock'); scene.add(p.g); const c = captain('grin'); c.sword.visible = true; c.g.position.set(2.8, DECK, 1); c.g.rotation.y = -HALF + .5; sp.add(c.g);
  const fr = frame(scene, 6, 7.5, 'museum'); fr.position.set(-5, 9, 2); fr.rotation.y = HALF; fr.userData.glow(.8); const sw = paintSwirl(scene); const fx = sparks(scene);
  return { ...sh, update(T) {
    sea.tick(T); rn(T, 0, 0, 0); sp.userData.rock(T); swordPose(c, T);
    const u = easeOut(seg(T, 0, 1.1)); p.g.position.copy(arc(V(-5, 7, 2), V(-.5, DECK + .2, 1.5), 2.5, u)); p.g.rotation.y = HALF; if (u < 1) divePose(p); else { p.setFace('determined'); idlePose(p, T); p.armL.rotation.z = -1.2; p.armR.rotation.z = 1.2; }
    sw(T, -.1, V(-5, 9, 2), .8, false); fx(T - .05, V(-4.5, 9, 2), 1.2);
    look(sh.camera, lerp(-2, 1, u), lerp(9, 8, u), lerp(24, 20, u), lerp(-3, -.5, u), 6.2, 1, shake(T, 0, .4, .6) + .05, T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'INTO A PAINTING?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : (Math.sin(T * 9) > .97 ? .3 : 0), speed: .5 };
  } };
});
// 2 …into a pirate painting – push-in on the pirate painting in the museum, a tiny Pia waves inside
S(1.70, 2.75, () => {
  const g = gallery(); const { sh, scene } = g; g.pirate.userData.glow(.25); const p = pia('grin'); p.g.scale.setScalar(.35); p.g.position.set(-17, 6.3, -29.2); scene.add(p.g); const sp = sparkles(scene, 20);
  return { ...sh, update(T) {
    cheerPose(p, T); sp(T, -18, 5, -28.8, 1, 1.5); const u = ease(seg(T, 1.7, 2.75));
    look(sh.camera, lerp(-12, -17, u), lerp(8, 8.8, u), lerp(-6, -17, u), -18, 8.8, -29.5, 0, T); sh.focus(-18, 0, -25);
    return { popups: P(T, 2.0, 'PIRATE PAINTING!', '#ffffff', .13, true), punch: 2.0 };
  } };
});
// 3 …and wait till you see who the guard really is! – dark hall, the grumpy guard turns slowly with his flashlight
S(2.75, 4.75, () => {
  const g = gallery(); const { sh, scene } = g; g.dark(.82); const gd = guardMan('angry'); gd.fl.visible = true; gd.g.position.set(0, 0, -6); scene.add(gd.g);
  const spot = new THREE.SpotLight(0xfff6c8, 700, 60, .35, .5); scene.add(spot); scene.add(spot.target);
  return { ...sh, update(T) {
    idlePose(gd, T, .2); gd.armL.rotation.x = -1.4; const k = ease(seg(T, 3.0, 4.2)); gd.g.rotation.y = lerp(Math.PI, 0, k); gd.g.updateMatrixWorld(true);
    const lp = gd.fl.localToWorld(V(0, 0, 1.2)); spot.position.copy(lp); spot.target.position.copy(gd.fl.localToWorld(V(0, -2, 10)));
    const u = ease(seg(T, 2.75, 4.75)); look(sh.camera, lerp(3, .6, u), lerp(4.8, 4.6, u), lerp(8, 1.4, u), 0, 4.6, -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 2.95, 'WAIT...', '#ffffff', .13, true, .8).concat(P(T, 3.75, 'THE GUARD?!', '#ff3a3a', .13, true)), punch: pk(T, 2.95, 3.75), vignette: .55 };
  } };
});
// 4 In a town where… – aerial over a sunny town
S(4.75, 5.70, () => {
  const { sh, scene } = dayTown({ seed: 4, ss: 90 });
  return { ...sh, update(T) { const u = ease(seg(T, 4.75, 5.7)); look(sh.camera, lerp(-50, -28, u), lerp(60, 46, u), lerp(80, 62, u), 0, 6, -10, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 4.8, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 4.8 }; } };
});
// 5 …every sneeze swaps you into the nearest painting! – man sneezes at a street easel and gets sucked into the canvas
S(5.70, 7.80, () => {
  const { sh, scene } = dayTown({ seed: 5 }); const c = townie('shock', 2); c.g.position.set(-2.4, 0, 4); c.g.rotation.y = .8; scene.add(c.g); const e = easel(scene, 2.8, 2.6, 'street'); e.rotation.y = -.5; const sw = paintSwirl(scene); const fx = sneezeFX(scene);
  return { ...sh, update(T) {
    const ts = 6.0; sneezePose(c, T - ts); c.g.updateMatrixWorld(true); fx(T, ts, c.head.localToWorld(V(0, .5, .9)), V(.8, -.1, .2).normalize());
    const fc = e.userData.f.getWorldPosition(V(0, 0, 0)); const k = easeIn(seg(T, 6.35, 7.0)); c.g.position.lerpVectors(V(-2.4, 0, 4), V(fc.x, fc.y - 2, fc.z), k); c.g.scale.setScalar(1 - k * .97); c.g.rotation.y = .8 + k * 8; c.g.visible = k < .99;
    sw(T, 6.35, fc, .8); if (T > 7.0) e.userData.f.userData.set('streetMan'); e.userData.f.userData.glow(T > 6.4 && T < 7.3 ? .6 : 0);
    const u = ease(seg(T, 5.7, 7.8)); look(sh.camera, lerp(-6, 1, u), lerp(4.5, 5.2, u), lerp(15, 13, u), lerp(-1, 2, u), 3.8, 2.6, shake(T, ts, .2, .4), T); sh.focus(0, 0, 3);
    return { popups: P(T, 5.72, 'SNEEZE...', '#ffffff', .13, true, 1.1).concat(P(T, 6.9, 'INTO A PAINTING!', '#ffd23a', .13, true)), punch: pk(T, 5.72, 6.9) };
  } };
});
// 6 The mailman sneezes… – in the gallery next to a fruit still life, ZAP
S(7.80, 9.00, () => {
  const g = gallery(); const { sh, scene } = g; const m = mailman('happy'); m.g.position.set(-30, 0, 8); m.g.rotation.y = -HALF + .4; scene.add(m.g); const sw = paintSwirl(scene); const fx = sneezeFX(scene);
  return { ...sh, update(T) {
    const ts = 8.3; sneezePose(m, T - ts); m.g.updateMatrixWorld(true); fx(T, ts, m.head.localToWorld(V(0, .5, .9)), V(-.7, -.1, .6).normalize());
    const k = easeIn(seg(T, 8.5, 8.95)); m.g.position.lerpVectors(V(-30, 0, 8), V(-34.4, 6.5, 8), k); m.g.scale.setScalar(1 - k * .9); m.g.rotation.y = -HALF + .4 + k * 9; sw(T, 8.5, V(-34, 8.5, 8), .6);
    const u = ease(seg(T, 7.8, 9.0)); look(sh.camera, lerp(-20, -22, u), 5.5, lerp(16, 13, u), -31, 4.5, 8, shake(T, ts, .25, .4), T); sh.focus(-30, 0, 8);
    return { popups: P(T, 7.85, 'THE MAILMAN...', '#ffffff', .13, true), punch: 7.85 };
  } };
});
// 7 …and lands in a giant bowl of fru– fruit – inside the still life: mailman tumbles onto giant apples
S(9.00, 11.30, () => {
  const sh = makeShell({ sky: 0xe8c98a, fog: [80, 300], shadowSize: 30, sun: 2.2 }); const { scene } = sh; paintSky(scene, '#c89a5a', '#e8c98a', '#f4dca8', ['#d8b070', '#f4dca8', '#b8854a'], 21, 6);
  const tb = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), M(0x8a5a35)); tb.rotation.x = -HALF; scene.add(tb); const b = bowl(scene, 1); b.position.set(0, -4.4, 0);
  const m = mailman('shock'); scene.add(m.g);
  return { ...sh, update(T) {
    const u = seg(T, 9.0, 9.9); if (u < 1) { m.g.position.copy(arc(V(-2, 22, 4), V(-1.5, 6.3, 3), 0, easeIn(u))); fallPose(m, T); m.g.rotation.set(0, .3, Math.sin(T * 8) * .3); } else { m.g.position.set(-1.5, 6.3 + Math.abs(Math.sin((T - 9.9) * 9)) * .6 * (1 - seg(T, 9.9, 10.6)), 3); m.g.rotation.set(0, .3, 0); if (T < 10.6) shockPose(m, T); else { m.setFace('grin'); cheerPose(m, T); } }
    const cu = ease(seg(T, 9.0, 11.3)); const a = lerp(-.5, .6, cu); look(sh.camera, Math.sin(a) * 18, lerp(14, 11, cu), Math.cos(a) * 18 + 2, -1, 6, 1, shake(T, 9.9, .3, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 9.4, 'GIANT FRUIT BOWL!', '#ff9a1a', .13, true), punch: pk(T, 9.4, 9.9) };
  } };
});
// 8 The mayor sneezes… – mayor admiring a portrait wall, ACHOO
S(11.30, 12.70, () => {
  const g = gallery(); const { sh, scene } = g; const m = mayor('happy'); m.g.position.set(14, 0, -20); m.g.rotation.y = Math.PI + .3; scene.add(m.g); const fx = sneezeFX(scene); const sw = paintSwirl(scene);
  return { ...sh, update(T) {
    const ts = 11.75; sneezePose(m, T - ts); m.g.updateMatrixWorld(true); fx(T, ts, m.head.localToWorld(V(0, .5, .9)), V(.2, -.1, -1).normalize()); const k = easeIn(seg(T, 12.1, 12.65)); m.g.scale.setScalar(1 - k * .9); m.g.position.set(14 + k * 4, k * 8, -20 - k * 9); sw(T, 12.1, V(18, 9, -29), .6);
    const u = ease(seg(T, 11.3, 12.7)); look(sh.camera, lerp(8, 6, u), 5.5, lerp(-8, -10, u), 15, 5, -22, shake(T, ts, .25, .4), T); sh.focus(14, 0, -20);
    return { popups: P(T, 11.35, 'THE MAYOR...', '#ffffff', .13, true), punch: 11.35, speed: T > ts && T < ts + .3 ? .5 : 0 };
  } };
});
// 9 …and becomes a portrait with a huge mustache – the mayor stuck in a gold frame, mustache grows huge
S(12.70, 14.35, () => {
  const sh = makeShell({ sky: 0x8a2b3a, fog: null, shadowSize: 20, sun: 1.8 }); const { scene } = sh; const wall = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M(0x8a2b3a)); wall.position.z = -1.2; scene.add(wall);
  const f = new THREE.Group(); scene.add(f); const gm = M(0xd4a030, { metalness: .45, roughness: .3, emissive: 0x5a3a00, emissiveIntensity: .35 }); box(f, 7.6, .9, 1, gm, 0, 9.2, 0, .2); box(f, 7.6, .9, 1, gm, 0, 3.0, 0, .2); box(f, .9, 7.1, 1, gm, -3.4, 6.1, 0, .2); box(f, .9, 7.1, 1, gm, 3.4, 6.1, 0, .2);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(6, 5.4), new THREE.MeshStandardMaterial({ map: ptex('guardBg'), roughness: .8 })); bg.position.set(0, 6.1, -.8); scene.add(bg);
  const m = mayor('grin'); m.g.position.set(0, .6, -.3); scene.add(m.g); const pl = sign('THE MAYOR', 4, .9, '#f4ecd8', '#2b2b2b', { border: '#d4a030' }); pl.position.set(0, 1.8, .3); scene.add(pl);
  return { ...sh, update(T) {
    idlePose(m, T, .1); m.armL.rotation.x = m.armR.rotation.x = -.4; m.armL.rotation.z = .5; m.armR.rotation.z = -.5; const k = easeOut(seg(T, 13.3, 13.9)); m.ms.scale.set(.3 + k * 1.6 + Math.sin(T * 12) * .05 * k, .6 + k * 1.2, 1); if (T > 13.9) m.setFace('shock');
    const u = ease(seg(T, 12.7, 14.35)); look(sh.camera, lerp(1.5, 0, u), lerp(6.2, 6.0, u), lerp(15, 12, u), 0, 5.0, 0, shake(T, 13.6, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 12.75, 'A PORTRAIT!', '#ffd23a', .13, true, .8).concat(P(T, 13.6, 'HUGE MUSTACHE!', '#ffffff', .13, true)), punch: pk(T, 12.75, 13.6) };
  } };
});
// 10 Grandma sneezes… – ACHOO next to a horse painting
S(14.35, 15.30, () => {
  const g = gallery(); const { sh, scene } = g; const gm = grandma('happy'); gm.g.position.set(30, 0, -12); gm.g.rotation.y = HALF - .3; scene.add(gm.g); const fx = sneezeFX(scene); const sw = paintSwirl(scene);
  return { ...sh, update(T) {
    const ts = 14.82; sneezePose(gm, T - ts); gm.g.updateMatrixWorld(true); fx(T, ts, gm.head.localToWorld(V(0, .5, .9)), V(1, -.1, .2).normalize()); const k = easeIn(seg(T, 15.0, 15.3)); gm.g.scale.setScalar(1 - k * .9); gm.g.position.set(30 + k * 4.4, k * 7, -12); sw(T, 15.0, V(34, 8.5, -12), .5);
    const u = ease(seg(T, 14.35, 15.3)); look(sh.camera, lerp(20, 21, u), 5, lerp(-2, -4, u), 31, 4.5, -12, shake(T, ts, .25, .4), T); sh.focus(30, 0, -12);
    return { popups: P(T, 14.37, 'GRANDMA...', '#ff8fab', .13, true), punch: 14.37 };
  } };
});
// 11 …and she is riding a painted horse! – painted meadow, grandma gallops on a rainbow-maned horse
S(15.30, 16.95, () => {
  const sh = makeShell({ sky: 0x8fd0ff, fog: [90, 380], shadowSize: 40, sun: 2.4 }); const { scene } = sh; paintSky(scene, '#4f9ae8', '#8fd0ff', '#d8f0ff', ['#ffffff', '#bfe6ff', '#ff8fab', '#fff3a0'], 31, 9);
  const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#6fbf4a'; g.fillRect(0, 0, w, h); strokes(g, w, h, ['#4f9a3a', '#a8e05a', '#ff8fab', '#ffd23a'], 260, 32, 20, 7); }); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(60, 60);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: gt })); gr.rotation.x = -HALF; gr.receiveShadow = true; scene.add(gr); for (let i = -10; i <= 10; i++) tree(scene, i * 14, -24 - (i % 3) * 5, 0xff8fab, 1.3);
  const h = horse(); scene.add(h); const gm = grandma('grin'); h.userData.seat(gm, .8);
  return { ...sh, update(T) {
    const x = lerp(-14, 14, seg(T, 15.3, 16.95)); h.position.set(x, 0, 0); h.userData.gallop(T); ridePose(gm, T); gm.armR.rotation.z = 2.4 + Math.sin(T * 10) * .3; gm.armR.rotation.x = 0;
    look(sh.camera, x + 6, 6, 17, x + 1, 6, 0, .05, T); sh.focus(x, 0, 0);
    return { popups: P(T, 15.5, 'PAINTED HORSE!', '#ff5fa2', .13, true), punch: 15.5, speed: .35 };
  } };
});
// 12 Pia is an art student. – Pia paints at an easel in the gallery
S(16.95, 18.30, () => {
  const g = gallery(); const { sh, scene } = g; const p = pia('happy'); p.brush.visible = true; p.g.position.set(-4, 0, -14); p.g.rotation.y = .7; scene.add(p.g); const e = easel(scene, -1, -12.5, 'sun'); e.rotation.y = -2.3;
  return { ...sh, update(T) {
    idlePose(p, T, .3); p.armR.rotation.x = -1.4 + Math.sin(T * 8) * .25; p.armR.rotation.z = .5 + Math.cos(T * 8) * .2;
    const u = ease(seg(T, 16.95, 18.3)); look(sh.camera, lerp(-9, -7, u), lerp(5.5, 5, u), lerp(-4, -6.5, u), -3, 4.4, -14, 0, T); sh.focus(-3, 0, -14);
    return { popups: P(T, 17.0, 'PIA', '#ff5fa2', .13, true, .65).concat(P(T, 17.65, 'ART STUDENT', '#ffffff', .13, true)), punch: pk(T, 17.0, 17.65) };
  } };
});
// 13 The museum closes in five minutes – big clock ticks toward closing time
S(18.30, 19.95, () => {
  const g = gallery(); const { sh, scene } = g; const ck = clockFace(scene); ck.position.set(0, 19.4, -29.4); g.pirate.visible = true;
  return { ...sh, update(T) {
    ck.userData.set(55 + Math.floor((T - 18.3) * 3) * .5); const u = ease(seg(T, 18.3, 19.95)); look(sh.camera, lerp(2, -1, u), lerp(16, 18, u), lerp(-14, -18, u), 0, 19.2, -29.4, shake(T, 19.47, .12, .3), T); sh.focus(0, 0, -20);
    return { popups: P(T, 18.35, 'CLOSING TIME!', '#ffffff', .13, true, 1.1).concat(P(T, 19.47, '5 MINUTES!', '#ff3a3a', .13, true)), punch: pk(T, 18.35, 19.47) };
  } };
});
// 14 …and the grumpy guard is locking the doors – keys jingle at the big wooden doors
S(19.95, 22.05, () => {
  const g = gallery(); const { sh, scene } = g; const dg = new THREE.Group(); dg.position.set(34.7, 0, 4); dg.rotation.y = -HALF; scene.add(dg); box(dg, 10.8, 12.6, .5, 0x3a2210, 0, 6.3, -.1, .1); const dL = box(dg, 4.8, 11.6, .6, 0x6b3f22, -2.5, 5.8, .2, .1); const dR = box(dg, 4.8, 11.6, .6, 0x6b3f22, 2.5, 5.8, .2, .1); [-1, 1].forEach(s => box(dg, .5, .5, .3, 0xffd23a, s * .5, 5.4, .6, .1)); const ex = sign('EXIT', 3, 1, '#3fae6a', '#ffffff'); ex.position.set(0, 13.6, .2); dg.add(ex);
  const gd = guardMan('angry'); gd.key.visible = true; gd.g.position.set(30.5, 0, 6.5); gd.g.rotation.y = .9; scene.add(gd.g);
  return { ...sh, update(T) {
    idlePose(gd, T, .2); gd.armR.rotation.x = -1.3 + Math.sin(T * 14) * .12; gd.armR.rotation.z = .2; gd.head.rotation.y = T > 21.2 ? .3 : 0;
    const u = ease(seg(T, 19.95, 22.05)); look(sh.camera, lerp(24, 27, u), lerp(5.6, 5.2, u), lerp(17, 14.5, u), 31.5, 4.4, 5.5, 0, T); sh.focus(30, 0, 5);
    return { popups: P(T, 20.0, 'GRUMPY GUARD', '#ff7b3a', .13, true, 1.0).concat(P(T, 21.0, 'LOCKING UP!', '#ffffff', .13, true)), punch: pk(T, 20.0, 21.0) };
  } };
});
// 15 Then dust falls from a pirate painting – dust drifts onto Pia's nose, it twitches
S(22.05, 23.90, () => {
  const g = gallery(); const { sh, scene } = g; const p = pia('happy'); p.g.position.set(-18, 0, -25.5); scene.add(p.g); const nose = box(p.head, .3, .28, .28, 0xffb3a7, 0, .5, .72, .1); const ds = dustFall(scene);
  return { ...sh, update(T) {
    idlePose(p, T, .2); p.head.rotation.x = -.35; const k = seg(T, 22.8, 23.85); nose.scale.setScalar(1 + k * .8 + Math.sin(T * 30) * .1 * k); if (k > .3) p.setFace('tired');
    ds(T, V(-18, 13, -29), V(-18, 5.2, -25), 2);
    const u = ease(seg(T, 22.05, 23.9)); look(sh.camera, lerp(-13, -16, u), lerp(9, 6.5, u), lerp(-13, -16, u), -18, lerp(9, 4.4, u), -26, 0, T); sh.focus(-18, 0, -25);
    return { popups: P(T, 22.3, 'DUST...', '#e8dcb8', .13, true, 1.0).concat(P(T, 23.3, 'UH OH...', '#ffffff', .13, true)), punch: pk(T, 22.3, 23.3) };
  } };
});
// 16 Achoo! – Pia sneezes and is sucked into the pirate painting
S(23.90, 24.70, () => {
  const g = gallery(); const { sh, scene } = g; const p = pia('shock'); p.g.position.set(-18, 0, -25); scene.add(p.g); const fx = sneezeFX(scene, 22); const sw = paintSwirl(scene); g.pirate.userData.glow(.5);
  return { ...sh, update(T) {
    const ts = 23.95; sneezePose(p, T - ts); p.g.updateMatrixWorld(true); fx(T, ts, p.head.localToWorld(V(0, .5, .9)), V(0, -.1, 1).normalize(), 1.3);
    const k = easeIn(seg(T, 24.2, 24.68)); p.g.position.set(-18, k * 8, -25 - k * 4.2); p.g.scale.setScalar(1 - k * .85); p.g.rotation.y = k * 10; sw(T, 24.2, V(-18, 9, -29.3), .5);
    look(sh.camera, -18, lerp(5, 7, seg(T, 23.9, 24.7)), -13, -18, lerp(4.5, 8, seg(T, 23.9, 24.7)), -27, shake(T, ts, .45, .6), T); sh.focus(-18, 0, -25);
    return { popups: P(T, 23.92, 'ACHOO!', '#ffffff', .13, true), punch: 23.94, speed: .7 };
  } };
});
// 17 Pia is on a pirate ship in a storm! – she lands on the rocking deck, rain, lightning
S(24.70, 26.65, () => {
  const { sh, scene, sea, rn } = stormSea(); const sp = ship(scene); const p = pia('shock'); p.g.rotation.y = HALF; sp.add(p.g); const fx = splashFX(scene, 20, 0xffffff);
  return { ...sh, update(T) {
    sea.tick(T); rn(T); sp.userData.rock(T); const u = seg(T, 24.7, 25.2); p.g.position.copy(arc(V(-2, 18, 0), V(-1, DECK, 0), 0, easeIn(u))); if (u < 1) jumpPose(p); else shockPose(p, T); fx(T - 25.2, V(-1, DECK + .3, 0), .3);
    const lu = ease(seg(T, 24.7, 26.65)); look(sh.camera, lerp(22, 14, lu), lerp(16, 10, lu), lerp(30, 22, lu), 0, 8, 0, .06 + shake(T, 25.2, .3, .3), T); sh.focus(0, 0, 0);
    const fl = (T > 25.95 && T < 26.1) || (T > 26.2 && T < 26.28) ? .55 : 0;
    return { popups: P(T, 25.3, 'PIRATE SHIP!', '#ffd23a', .13, true, .65).concat(P(T, 25.97, 'STORM!', '#9fb4ff', .13, true)), punch: pk(T, 25.3, 25.97), flash: fl };
  } };
});
// 18 A pirate cap– captain draws his sword! – the captain steps out of the cabin, sword up
S(26.65, 28.75, () => {
  const { sh, scene, sea, rn } = stormSea(); const sp = ship(scene); const c = captain('grin'); c.g.position.set(-8, DECK, 0); c.g.rotation.y = HALF; sp.add(c.g); const fx = sparks(scene);
  return { ...sh, update(T) {
    sea.tick(T); rn(T); sp.userData.rock(T, .7); const x = lerp(-8, -4, seg(T, 26.65, 27.5)); c.g.position.x = x; if (T < 27.5) runPose(c, T * 8, .5); else idlePose(c, T, .2);
    const k = ease(seg(T, 27.75, 28.15)); c.sword.visible = T > 27.75; c.armR.rotation.z = k * 2.9; c.armL.rotation.z = -.4; if (T > 28.1) c.setFace('angry'); c.g.updateMatrixWorld(true); fx(T - 28.12, c.sword.localToWorld(V(0, -4.6, 0)), .5);
    const u = ease(seg(T, 26.65, 28.75)); look(sh.camera, lerp(4, 2.5, u), lerp(6.5, 6, u), lerp(9, 7.5, u), -4, lerp(7, 8.5, u), 0, shake(T, 28.12, .2, .3), T); sh.focus(-4, 0, 0);
    const fl = T > 28.12 && T < 28.22 ? .5 : 0;
    return { popups: P(T, 26.9, 'PIRATE CAPTAIN!', '#ff3a3a', .13, true, 1.2).concat(P(T, 28.13, 'SWORD!', '#dfe6ee', .13, true)), punch: pk(T, 26.9, 28.13), flash: fl };
  } };
});
// 19 CTA 1 – Comment "ACHOO" – Pia points at the viewer on the rocking deck, captain sneaks up behind
S(28.75, 31.10, () => {
  const { sh, scene, sea, rn } = stormSea(); const sp = ship(scene); const p = pia('grin'); p.g.position.set(2, DECK, 1); p.g.rotation.y = 0; sp.add(p.g); const c = captain('grin'); c.sword.visible = true; c.g.position.set(-6, DECK, -1); c.g.rotation.y = HALF - .3; sp.add(c.g);
  return { ...sh, update(T) {
    sea.tick(T); rn(T); sp.userData.rock(T, .6); pointPose(p, T); c.g.position.x = lerp(-7, -3, seg(T, 28.75, 31.1)); runPose(c, T * 4, .3); c.armR.rotation.z = 2.6;
    const u = ease(seg(T, 28.75, 31.1)); look(sh.camera, lerp(4, 2, u), lerp(7.5, 7, u), lerp(14, 12.5, u), 0, 6.5, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 28.78, text: 'COMMENT "ACHOO"', sub: 'would you jump in?' }, popups: P(T, 29.1, 'ACHOO!', '#ffd23a', .13, true), punch: 28.78 };
  } };
});
// 20 Pia grabs a paintbrush and fights back – brush appears with a paint splash, she takes a stance
S(31.10, 33.08, () => {
  const { sh, scene, sea, rn } = stormSea(); const sp = ship(scene); const p = pia('determined'); p.g.position.set(1, DECK, 0); p.g.rotation.y = -HALF; sp.add(p.g); const sw = paintSwirl(scene); const c = captain('angry'); c.sword.visible = true; c.g.position.set(-5, DECK, 0); c.g.rotation.y = HALF; sp.add(c.g);
  return { ...sh, update(T) {
    sea.tick(T); rn(T); sp.userData.rock(T, .5); p.brush.visible = T > 31.75; const k = easeOut(seg(T, 31.75, 32.1)); p.brush.scale.setScalar(.2 + .8 * k); idlePose(p, T, .2); p.armR.rotation.x = -1.4 * k; p.armR.rotation.z = .4 * k; p.legL.rotation.x = .4; p.legR.rotation.x = -.4; p.g.updateMatrixWorld(true); sw(T, 31.7, p.armR.localToWorld(V(0, -2, 0)), .5, false);
    swordPose(c, T, .5);
    const u = ease(seg(T, 31.1, 33.08)); look(sh.camera, lerp(6, 4, u), lerp(7.5, 7.2, u), lerp(14, 12.5, u), lerp(-.5, -1.5, u), 6.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 31.8, 'PAINTBRUSH!', '#ff4f7b', .13, true, 1.0).concat(P(T, 32.4, 'FIGHT!', '#ffffff', .13, true)), punch: pk(T, 31.8, 32.4) };
  } };
});
// 21 Clang! Clang! – sword vs brush, sparks + paint splats
S(33.08, 34.25, () => {
  const { sh, scene, sea, rn } = stormSea({ rain: true }); const sp = ship(scene); const p = pia('determined'); p.brush.visible = true; p.g.position.set(1.6, DECK, 0); p.g.rotation.y = -HALF; sp.add(p.g); const c = captain('angry'); c.sword.visible = true; c.g.position.set(-1.6, DECK, 0); c.g.rotation.y = HALF; sp.add(c.g); const fx = sparks(scene, 40); const fx2 = sparks(scene, 30, [0xff4f7b, 0x4fc3ff, 0xffd23a]);
  return { ...sh, update(T) {
    sea.tick(T); rn(T); sp.userData.rock(T, .4); const hit = [33.12, 33.51]; const ph = (T - 33.08) * 10;
    idlePose(p, T, .2); idlePose(c, T, .2); p.armR.rotation.x = -1.5 + Math.sin(ph) * .6; c.armR.rotation.x = -1.5 - Math.sin(ph) * .6; p.legL.rotation.x = c.legL.rotation.x = .4; p.legR.rotation.x = c.legR.rotation.x = -.4;
    const hp = V(0, DECK + 5.4, .5); fx(T - hit[0], hp, .6); fx2(T - hit[1], hp, .6);
    const near = T > 33.5; look(sh.camera, near ? -2 : 1.5, near ? 7 : 7.4, near ? 10 : 12.5, 0, 6.3, 0, shake(T, pk(T, ...hit), .35, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 33.1, 'CLANG!', '#dfe6ee', .13, true, .4).concat(P(T, 33.5, 'CLANG!', '#ffd23a', .2, true)), punch: pk(T, 33.11, 33.5), flash: (T > 33.12 && T < 33.18) || (T > 33.51 && T < 33.57) ? .35 : 0 };
  } };
});
// 22 She swings on a rope across the sails – pendulum swing past the sails
S(34.25, 35.85, () => {
  const { sh, scene, sea, rn } = stormSea(); const sp = ship(scene); const p = pia('grin'); p.brush.visible = true; sp.add(p.g); const rope = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 1, 5), M(0x3a2a1a)); sp.add(rope);
  const c = captain('shock'); c.sword.visible = true; c.g.position.set(7, DECK, 0); c.g.rotation.y = -HALF; sp.add(c.g); const A = V(1, DECK + 20, 0), L = 15;
  return { ...sh, update(T) {
    sea.tick(T); rn(T); sp.userData.rock(T, .4); const th = lerp(-1.1, 1.0, ease(seg(T, 34.25, 35.85))); const hp = V(A.x + Math.sin(th) * L, A.y - Math.cos(th) * L, A.z + 1.5);
    p.g.position.set(hp.x, hp.y - 6.2, hp.z); p.g.rotation.set(0, HALF, -th * .3); swingPose(p, T); rope.scale.y = L; rope.position.set((A.x + hp.x) / 2, (A.y + hp.y) / 2, (A.z + hp.z) / 2); rope.rotation.set(0, 0, th); shockPose(c, T);
    look(sh.camera, hp.x - 4, hp.y - 2, 15, hp.x + 1, hp.y - 3, 0, .04, T); sh.focus(hp.x, 0, 0);
    return { popups: P(T, 34.3, 'ROPE SWING!', '#ffd23a', .13, true), punch: 34.3, speed: .45 };
  } };
});
// 23 …and the captain falls into the painted sea! – kick, captain flies overboard, SPLASH
S(35.85, 37.95, () => {
  const { sh, scene, sea, rn } = stormSea(); const sp = ship(scene); const c = captain('shock'); scene.add(c.g); const p = pia('grin'); p.brush.visible = true; p.g.position.set(3, DECK, 0); p.g.rotation.y = 0; sp.add(p.g); const fx = splashFX(scene, 40);
  return { ...sh, update(T) {
    sea.tick(T); rn(T); sp.userData.rock(T, .4); cheerPose(p, T); const u = seg(T, 36.3, 37.3); c.g.position.copy(arc(V(7, DECK, 2), V(9, -3, 16), 4, u)); c.g.rotation.set(u * 4, -HALF, 0); c.g.visible = u < 1; fallPose(c, T); fx(T - 37.3, V(9, .5, 16), 1.2);
    const lu = ease(seg(T, 35.85, 37.95)); look(sh.camera, lerp(-6, -2, lu), lerp(14, 11, lu), lerp(26, 30, lu), 7, 4, 10, shake(T, 37.3, .3, .4), T); sh.focus(5, 0, 8);
    return { popups: P(T, 36.4, 'OVERBOARD!', '#ffffff', .13, true, .9).concat(P(T, 37.3, 'SPLASH!', '#8fd8ff', .13, true)), punch: pk(T, 36.4, 37.3) };
  } };
});
// 24 But how does she get out? – Pia alone on the deck, looking around, storm all around
S(37.95, 39.05, () => {
  const { sh, scene, sea, rn } = stormSea(); const sp = ship(scene); const p = pia('tired'); p.brush.visible = true; p.g.position.set(-2, DECK, 1); sp.add(p.g);
  return { ...sh, update(T) {
    sea.tick(T); rn(T); sp.userData.rock(T, .6); idlePose(p, T); p.head.rotation.y = Math.sin(T * 4) * .6; p.armL.rotation.z = -.9; p.armL.rotation.x = -.8;
    const a = lerp(.3, -.4, seg(T, 37.95, 39.05)); look(sh.camera, -2 + Math.sin(a) * 30, 22, 1 + Math.cos(a) * 30, -2, 4, 1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 38.0, 'HOW TO GET OUT?', '#ffffff', .13, true), punch: 38.0, vignette: .4 };
  } };
});
// 25 A frame hangs on the mast. – glowing golden frame with sunflowers inside
S(39.05, 40.55, () => {
  const { sh, scene, sea, rn } = stormSea(); const sp = ship(scene); const f = frame(sp, 4.8, 5.8, 'sun'); f.position.set(1, DECK + 7, .7); const sp2 = sparkles(scene, 30); const p = pia('shock'); p.brush.visible = true; p.g.position.set(1, DECK, 9); p.g.rotation.y = Math.PI; sp.add(p.g);
  return { ...sh, update(T) {
    sea.tick(T); rn(T); sp.userData.rock(T, .4); f.userData.glow(.4 + Math.sin(T * 6) * .2); sp2(T, 1, DECK + 5, 1, 1, 1.4); shockPose(p, T);
    const u = ease(seg(T, 39.05, 40.55)); look(sh.camera, lerp(5, 2, u), lerp(9, 10.5, u), lerp(17, 11, u), 1, DECK + 7, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 39.35, 'A FRAME!', '#ffd23a', .13, true), punch: 39.35 };
  } };
});
// 26 She jumps through it… – Pia leaps into the glowing frame, camera follows
S(40.55, 41.50, () => {
  const { sh, scene, sea, rn } = stormSea(); const sp = ship(scene); const f = frame(sp, 4.8, 5.8, 'sun'); f.position.set(1, DECK + 7, .7); f.userData.glow(.7); const p = pia('grin'); sp.add(p.g); const sw = paintSwirl(scene);
  return { ...sh, update(T) {
    sea.tick(T); rn(T); const u = seg(T, 40.6, 41.45); const pp = arc(V(1, DECK, 8), V(1, DECK + 6, .6), 3, easeIn(u)); p.g.position.copy(pp); p.g.rotation.y = Math.PI; if (u > .25) divePose(p); else runPose(p, T * 12); p.g.rotation.x = 0;
    sw(T, 41.0, V(1, DECK + 7, .7), .5);
    look(sh.camera, 4, pp.y + 6, pp.z + 16, 1, DECK + 6, .6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 40.7, 'JUMP!', '#ffffff', .13, true), punch: 40.7, flash: T > 41.35 ? (T - 41.35) * 5 : 0 };
  } };
});
// 27 …into a field of giant sunflowers! – bright painted field, Pia tumbles out, crane up
S(41.50, 43.25, () => {
  const { sh, scene, fl } = sunField(); const p = pia('grin'); scene.add(p.g); const fr = frame(scene, 5, 6, 'pirate'); fr.position.set(-8, 4.5, 0); fr.rotation.y = HALF; const sw = paintSwirl(scene);
  return { ...sh, update(T) {
    const u = seg(T, 41.5, 42.1); if (u < 1) { p.g.position.copy(arc(V(-8, 4.5, 0), V(-3, 0, 0), 2, u)); p.g.rotation.set(0, HALF, 0); divePose(p); } else { p.g.position.set(-3, 0, 0); p.g.rotation.set(0, .6, 0); cheerPose(p, T); }
    sw(T, 41.5, V(-8, 4.5, 0), .6, false); fl.forEach((f, i) => f.userData.hd.rotation.z = Math.sin(T * 1.5 + i) * .08);
    const cu = ease(seg(T, 41.5, 43.25)); look(sh.camera, lerp(3, 5, cu), lerp(5, 14, cu), lerp(13, 19, cu), -3, lerp(3.5, 5, cu), 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 42.0, 'GIANT SUNFLOWERS!', '#ffcc1a', .13, true), punch: 42.0, flash: T < 41.65 ? 1 - (T - 41.5) * 6.6 : 0 };
  } };
});
// 28 Bees chase her! – a buzzing swarm chases Pia along the path
S(43.25, 44.35, () => {
  const { sh, scene } = sunField({ seed: 12 }); const p = pia('shock'); p.g.rotation.y = HALF; scene.add(p.g); const sw = swarm(scene, 24);
  return { ...sh, update(T) {
    const x = lerp(-6, 8, seg(T, 43.25, 44.35)); p.g.position.set(x, 0, 0); runPose(p, T * 15); p.armL.rotation.z = -2.4; sw(T, V(x - 5, 4.5, 0));
    look(sh.camera, x - 3, 5, 17, x - 3, 4, 0, .06, T); sh.focus(x, 0, 0);
    return { popups: P(T, 43.3, 'BEES!!', '#ffd23a', .13, true), punch: 43.3, speed: .6 };
  } };
});
// 29 She jumps through the next frame… – a frame on a post in the field, Pia leaps in, bees bonk into it
S(44.35, 45.70, () => {
  const { sh, scene } = sunField({ seed: 14 }); const f = frame(scene, 4.8, 6, 'ocean', { back: true }); f.position.set(10, 4.6, 0); f.rotation.y = -HALF; f.userData.glow(.5); box(scene, .4, 2, .4, 0x8a5a35, 10.3, 1, 0, .05); const p = pia('determined'); scene.add(p.g); const sw = swarm(scene, 20); const sp = paintSwirl(scene);
  return { ...sh, update(T) {
    const u = seg(T, 44.4, 45.4); const pp = u < .4 ? V(lerp(0, 5, u / .4), 0, 0) : arc(V(5, 0, 0), V(10, 3, 0), 2.5, (u - .4) / .6); p.g.position.copy(pp); p.g.rotation.set(0, HALF, 0); if (u < .4) runPose(p, T * 15); else divePose(p); p.g.visible = u < .98;
    sw(T, V(Math.min(pp.x - 6, 7), 4.5, 0)); sp(T, 45.2, V(10, 4.6, 0), .5);
    const cu = ease(seg(T, 44.35, 45.7)); look(sh.camera, lerp(-2, 3, cu), 5, 13, lerp(4, 9, cu), 4.4, 0, 0, T); sh.focus(5, 0, 0);
    return { popups: P(T, 44.6, 'NEXT FRAME!', '#ffffff', .13, true), punch: 44.6, flash: T > 45.5 ? (T - 45.5) * 4 : 0 };
  } };
});
// 30 …into a stormy ocean! – Pia pops up clinging to a floating frame, huge swells, rain
S(45.70, 46.70, () => {
  const { sh, scene, sea, rn } = oceanWorld(); const raft = frame(scene, 5, 6, 'sun'); raft.rotation.x = -HALF; const p = pia('shock'); scene.add(p.g);
  return { ...sh, update(T) {
    sea.tick(T); rn(T); const y = sea.h(0, 0, T, 2.2); raft.position.set(0, y + .3, 0); raft.rotation.z = Math.sin(T * 2) * .15; p.g.position.set(0, y + .5, .5); p.g.rotation.set(Math.sin(T * 2.3) * .1, .4, 0); shockPose(p, T); p.hips.position.y = 1.4;
    const u = ease(seg(T, 45.7, 46.7)); look(sh.camera, lerp(6, 3, u), y + lerp(9, 6, u), lerp(14, 11, u), 0, y + 2.5, 0, .05, T); sh.focus(0, 0, 0);
    return { popups: P(T, 45.75, 'STORMY OCEAN!', '#9fb4ff', .13, true), punch: 45.75, flash: T < 45.85 ? .8 - (T - 45.7) * 5 : ((T > 46.3 && T < 46.38) ? .4 : 0) };
  } };
});
// 31 A huge wave! – a giant curling wave rises over Pia
S(46.70, 47.95, () => {
  const { sh, scene, sea, rn } = oceanWorld(); const w = bigWave(scene); const raft = frame(scene, 5, 6, 'sun'); raft.rotation.x = -HALF; const p = pia('shock'); scene.add(p.g);
  return { ...sh, update(T) {
    sea.tick(T); rn(T); w.userData.tick(T); const k = easeOut(seg(T, 46.7, 47.6)); w.position.set(0, lerp(-32, 0, k), -26 + k * 6); const y = sea.h(0, 0, T, 2.2); raft.position.set(0, y + .3, 0); p.g.position.set(0, y + .5, .5); p.g.rotation.y = Math.PI * .85; shockPose(p, T); p.hips.position.y = 1.4;
    look(sh.camera, 11, 5 + y * .5, 18, 0, lerp(6, 11, k), -6, .08 + shake(T, 47.28, .3, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 47.0, 'HUGE WAVE!', '#ffffff', .13, true), punch: pk(T, 47.0, 47.28) };
  } };
});
// 32 CTA 2 – Follow now… – Pia surfs the giant wave standing on the frame
S(47.95, 50.30, () => {
  const { sh, scene, sea, rn } = oceanWorld({ amp: 1.6 }); const w = bigWave(scene); w.position.set(0, 0, -20); const raft = frame(scene, 5, 6, 'sun'); const p = pia('grin'); scene.add(p.g);
  return { ...sh, update(T) {
    sea.tick(T, 1.6); rn(T); w.userData.tick(T); const x = lerp(-10, 10, seg(T, 47.95, 50.3)); const y = 7 + Math.sin(T * 2) * 1.5; raft.position.set(x, y, -6); raft.rotation.set(-HALF + .35, 0, Math.sin(T * 3) * .1); p.g.position.set(x, y + .1, -6); p.g.rotation.set(.35, 0, 0); surfPose(p, T); p.g.rotation.y = .3;
    look(sh.camera, x + 3, y + 3.5, 8, x, y + 3.5, -6, .05, T); sh.focus(x, 0, -6);
    return { cta: { kind: 'follow', t0: 47.98, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 48.0, 'SURF!', '#8fd8ff', .13, true), punch: 47.98, speed: .35 };
  } };
});
// 33 One last frame. – at the top of the wave a glowing frame shows the dark museum
S(50.30, 51.30, () => {
  const { sh, scene, sea, rn } = oceanWorld(); const f = frame(scene, 6, 7, 'museum'); f.position.set(0, 12, -14); f.userData.glow(.6); const sp = sparkles(scene, 30); const p = pia('determined'); scene.add(p.g); const raft = frame(scene, 5, 6, 'sun');
  return { ...sh, update(T) {
    sea.tick(T); rn(T); sp(T, 0, 9, -14, 1, 2); f.userData.glow(.5 + Math.sin(T * 8) * .2); const y = 5 + Math.sin(T * 2) * .6; raft.position.set(-3.5, y, -2); raft.rotation.set(-HALF + .2, 0, 0); p.g.position.set(-3.5, y + .1, -2); p.g.rotation.y = Math.PI; surfPose(p, T); p.g.rotation.y = Math.PI;
    const u = ease(seg(T, 50.3, 51.3)); look(sh.camera, lerp(7, 5, u), lerp(8, 9.5, u), lerp(10, 7, u), -1, 10, -14, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 50.4, 'ONE LAST FRAME!', '#ffd23a', .13, true), punch: 50.4 };
  } };
});
// 34 The museum lights go out. – lights switch off one by one in the hall
S(51.30, 52.60, () => {
  const g = gallery(); const { sh, scene } = g;
  return { ...sh, update(T) {
    const k = T < 51.75 ? 0 : T < 52.0 ? .45 : T < 52.15 ? .75 : .92; g.dark(k); const u = ease(seg(T, 51.3, 52.6)); look(sh.camera, lerp(-6, 6, u), 9, 16, 0, 8, -20, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 51.75, 'LIGHTS OUT!', '#ffffff', .13, true), punch: 51.75, vignette: .3 + k * .3 };
  } };
});
// 35 The guard turns the key… – close-up of the big key turning in the lock, guard's flashlight
S(52.60, 54.20, () => {
  const g = gallery(); const { sh, scene } = g; g.dark(.8); const dg = new THREE.Group(); dg.position.set(34.7, 0, 4); dg.rotation.y = -HALF; scene.add(dg); box(dg, 10.8, 12.6, .5, 0x3a2210, 0, 6.3, -.1, .1); box(dg, 4.8, 11.6, .6, 0x6b3f22, -2.5, 5.8, .2, .1); box(dg, 4.8, 11.6, .6, 0x6b3f22, 2.5, 5.8, .2, .1); box(dg, .9, 1.3, .3, 0xffd23a, 0, 5.2, .55, .1);
  const key = new THREE.Group(); key.position.set(0, 5.2, 1.0); dg.add(key); box(key, .2, .2, 1.4, 0xffd23a, 0, 0, 0, .04); const kr = new THREE.Mesh(new THREE.TorusGeometry(.5, .12, 6, 16), M(0xffd23a, { metalness: .5, roughness: .3, emissive: 0x5a3a00, emissiveIntensity: .4 })); kr.position.z = 1; key.add(kr);
  const pl = new THREE.PointLight(0xfff6c8, 60, 20); pl.position.set(31, 6, 6); scene.add(pl);
  return { ...sh, update(T) {
    key.rotation.z = -ease(seg(T, 53.1, 53.9)) * HALF; const u = ease(seg(T, 52.6, 54.2)); look(sh.camera, lerp(27.5, 29.5, u), 6, lerp(10, 8, u), 34.6, 5.2, 4, shake(T, 53.9, .1, .3), T); sh.focus(32, 0, 4);
    return { popups: P(T, 53.45, 'CLICK...', '#ffd23a', .13, true), punch: 53.9, vignette: .6 };
  } };
});
// 36 Pia dives through the frame and lands on the museum floor! – she shoots out of the ocean painting with a wave of water and slides
S(54.20, 56.90, () => {
  const g = gallery(); const { sh, scene } = g; g.dark(.55); const p = pia('grin'); scene.add(p.g); const fx = splashFX(scene, 40); const sw = paintSwirl(scene); g.ocean.userData.glow(.6);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshStandardMaterial({ color: 0x3fa0d0, transparent: true, opacity: .7, roughness: .1 })); water.rotation.x = -HALF; water.position.set(0, .05, -22); scene.add(water);
  return { ...sh, update(T) {
    const u = seg(T, 54.55, 55.4); const pp = u < 1 ? arc(V(0, 9, -29), V(0, 0, -20), 2, u) : V(0, 0, lerp(-20, -10, easeOut(seg(T, 55.4, 56.5)))); p.g.position.copy(pp); p.g.rotation.set(0, 0, 0);
    if (u < 1) divePose(p); else if (T < 56.5) { resetPose(p); p.hips.rotation.x = 1.3; p.hips.position.y = .9; p.armL.rotation.x = p.armR.rotation.x = -3; } else { cheerPose(p, T); }
    fx(T - 54.55, V(0, 9, -28.5), 1.2); sw(T, 54.4, V(0, 9, -29), .5, false); water.scale.setScalar(1 + 9 * easeOut(seg(T, 55.3, 56.6))); water.position.z = lerp(-22, -14, seg(T, 55.3, 56.6));
    const cu = ease(seg(T, 54.2, 56.9)); look(sh.camera, lerp(5, 3, cu), lerp(6, 3.5, cu), lerp(-6, -2, cu), 0, lerp(7, 2.5, cu), lerp(-25, -12, cu), shake(T, 55.4, .3, .4), T); sh.focus(0, 0, -15);
    return { popups: P(T, 54.4, 'SPLASH!', '#8fd8ff', .13, true, 1.6).concat(P(T, 56.0, 'SHE MADE IT!', '#ffd23a', .13, true)), punch: pk(T, 54.4, 55.4, 56.0) };
  } };
});
// 37 The guard smiles… – flashlight on Pia, the grumpy guard slowly smiles
S(56.90, 58.25, () => {
  const g = gallery(); const { sh, scene } = g; g.dark(.7); const gd = guardMan('angry'); gd.fl.visible = true; gd.g.position.set(-28, 0, -8); gd.g.rotation.y = HALF; scene.add(gd.g);
  const spot = new THREE.SpotLight(0xfff6c8, 500, 50, .4, .5); spot.position.set(-24, 9, -1); spot.target.position.set(-28, 4, -8); scene.add(spot); scene.add(spot.target);
  return { ...sh, update(T) {
    idlePose(gd, T, .1); gd.armL.rotation.x = -1.3; if (T > 57.45) gd.setFace('happy'); if (T > 57.8) gd.setFace('grin');
    const u = ease(seg(T, 56.9, 58.25)); look(sh.camera, lerp(-21, -22.5, u), 4.8, lerp(-6, -7.2, u), -28, 4.7, -8, 0, T); sh.focus(-28, 0, -8);
    return { popups: P(T, 57.45, 'HE SMILES...', '#ffffff', .13, true), punch: 57.45, vignette: .55 };
  } };
});
// 38 …and behind him hangs an empty frame. – the camera slides past him: NIGHT GUARD 1976, the canvas is blank
S(58.25, 60.40, () => {
  const g = gallery(); const { sh, scene } = g; g.dark(.6); const gd = guardMan('grin'); gd.g.position.set(-28, 0, -3.5); gd.g.rotation.y = HALF; scene.add(gd.g); g.gf.userData.glow(.25);
  const spot = new THREE.SpotLight(0xfff6c8, 600, 40, .35, .5); spot.position.set(-26, 16, -8); spot.target.position.set(-34.5, 8.5, -8); scene.add(spot); scene.add(spot.target);
  return { ...sh, update(T) {
    idlePose(gd, T, .1); const u = ease(seg(T, 58.25, 60.4)); look(sh.camera, lerp(-21, -24, u), lerp(5, 8, u), lerp(-1, -8, u), lerp(-28, -34.5, u), lerp(5, 8, u), lerp(-4, -8, u), shake(T, 59.5, .08, .3), T); sh.focus(-30, 0, -6);
    return { popups: P(T, 59.5, 'EMPTY FRAME?!', '#ffd23a', .13, true), punch: 59.5, vignette: .5 };
  } };
});
// 39 He came out of a painting fifty years ago… and never went back! – flashback: the guard steps out of his portrait
S(60.40, 63.35, () => {
  const g = gallery({ guardName: 'guard' }); const { sh, scene } = g; sh.hemi.color.setHex(0xffd9a0); sh.sun.color.setHex(0xffc890); const f = frame(scene, 7, 9.4, 'guard'); f.position.set(0, 5.6, -29.2); const gd = guardMan('grin'); scene.add(gd.g); const sp = sparkles(scene, 40); const sw = paintSwirl(scene);
  return { ...sh, update(T) {
    const k = ease(seg(T, 60.6, 61.6)); gd.g.position.set(0, .9 * (1 - k), lerp(-29.1, -24, k)); gd.g.scale.set(1, 1, lerp(.05, 1, k)); if (k < 1) runPose(gd, T * 6, .4); else cheerPose(gd, T); if (T > 61.0) f.userData.set('empty'); sw(T, 60.7, V(0, 5.6, -28.5), .7, false); sp(T, 0, 2, -26, k > 0 && k < 1 ? 1 : .3, 2);
    const u = ease(seg(T, 60.4, 63.35)); look(sh.camera, lerp(-6, 5, u), lerp(6, 5, u), lerp(-10, -12, u), 0, 5, -26, 0, T); sh.focus(0, 0, -25);
    return { popups: P(T, 61.44, '50 YEARS AGO!', '#ffd9a0', .13, true, 1.0).concat(P(T, 62.5, 'NEVER WENT BACK!', '#ffffff', .13, true)), punch: pk(T, 60.45, 61.44, 62.5), vignette: .35 };
  } };
});
// 40 Would you jump into a painting? – Pia and the guard in front of the empty frame, Pia turns to the viewer
S(63.35, 64.70, () => {
  const g = gallery(); const { sh, scene } = g; g.dark(.3); const p = pia('grin'); p.brush.visible = true; p.g.position.set(-29, 0, -9); p.g.rotation.y = HALF + .6; scene.add(p.g); const gd = guardMan('grin'); gd.g.position.set(-29.5, 0, -5); gd.g.rotation.y = HALF + .4; scene.add(gd.g);
  return { ...sh, update(T) {
    pointPose(p, T); idlePose(gd, T); gd.head.rotation.z = Math.sin(T * 3) * .12; const u = ease(seg(T, 63.35, 64.7)); look(sh.camera, lerp(-18, -19, u), 5.6, lerp(-2, -3.5, u), -29, 5.4, -7, 0, T); sh.focus(-29, 0, -7);
    return { popups: P(T, 63.4, 'WOULD YOU JUMP IN?', '#ffd23a', .13, true), punch: 63.4 };
  } };
});
// 41 Follow for part two! – crane out over the gallery: Pia waves, the guard winks, every painting glows, end card
S(64.70, 68.5, () => {
  const g = gallery(); const { sh, scene } = g; const p = pia('grin'); p.brush.visible = true; p.g.position.set(-2, 0, -18); scene.add(p.g); const gd = guardMan('grin'); gd.g.position.set(2.5, 0, -18); scene.add(gd.g); const cf = confettiSystem(scene, 80, V(0, 14, -18));
  [g.pirate, g.ocean, g.sun].forEach(f => f.userData.glow(.35));
  return { ...sh, update(T) {
    cheerPose(p, T); cheerPose(gd, T + .3); cf((T - 64.8) % 2.6);
    const u = seg(T, 64.7, 68.5); look(sh.camera, lerp(6, 3, u), lerp(6, 13, u), lerp(-4, 2, u), 0, 6, -22, 0, T); sh.focus(0, 0, -18);
    return { popups: P(T, 64.75, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.0), endcard: T - 65.7, punch: 64.75 };
  } };
});
