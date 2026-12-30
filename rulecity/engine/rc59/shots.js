// RC59 – In a town where the last word you say before midnight comes true (baker "cake" → cake mountain, mailman "wings", grandma "skateboard"; little Noah reads a dinosaur book and yawns "dinosaurs" at 11:59 – BOOM: T-rex at the wheel of the school bus, stegosaurus eats the bakery; the mayor: say a new word before 1:00 or they stay forever; triceratops chase through the market, pterodactyl ride over the rooftops, the T-rex bites the clock tower; Noah lands on the clock at 12:59 – the dinosaurs raise their tiny arms and vote to stay – Noah shouts "TEACHERS!": next morning the T-rex teaches math, the stegosaurus teaches art). Timed to rc59/words.json (voice atempo 1.12)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, dustSystem, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- characters ----------
function noah(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0x3dd16b, sleeve: 0x3dd16b, pants: 0x3dd16b, hair: 'curly', hairColor: 0x111111, face: f, shoes: 0xffffff }); [[-.5, 1.3], [.4, .6], [-.1, .3], [.55, 1.6]].forEach(([x, y]) => box(c.hips, .3, .3, .06, 0xf2c230, x, y, .53, .03)); c.g.scale.setScalar(.8); return c; }
function townie(f = 'happy', i = 0) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f }); }
function baker(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x8a8f99, hair: 'bald', face: f, mustache: true, shoes: 0x5a3825 }); const h = new THREE.Mesh(new THREE.CylinderGeometry(.8, .7, 1.4, 16), M(0xffffff)); h.position.y = 2.05; c.head.add(h); const p = new THREE.Mesh(new THREE.SphereGeometry(.95, 16, 10), M(0xffffff)); p.position.y = 2.8; p.scale.y = .6; c.head.add(p); box(c.hips, 1.8, 1.6, .1, 0xf4ecd8, 0, .9, .54, .04); return c; }
function mailman(f = 'grin') { const c = makeChar({ skin: SKINS.tan, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, mustache: true }); box(c.hips, .5, 1.4, 1.5, 0x8a5a35, -1.35, .5, 0, .15); c.wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .6, 1.6, -.55); c.hips.add(w); for (let i = 0; i < 4; i++) box(w, 3.4 - i * .6, .5, .2, 0xffffff, s * (1.7 - i * .3), -i * .45, -.05 * i, .12); return w; }); return c; }
function grandma(f = 'grin') { return makeChar({ skin: SKINS.pale, shirt: 0xff8fab, sleeve: 0xff8fab, dress: 0x9b6bd6, pants: 0x9b6bd6, hair: 'bun', hairColor: 0xdddddd, face: f, shoes: 0x6d4c41 }); }
function mayor(f = 'shock') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x23314d, sleeve: 0x23314d, tie: 0xffd23a, pants: 0x23314d, hair: 'tophat', mustache: true, face: f }); const sash = box(c.torso, .4, 2.4, .1, 0xd6332f, 0, 0, .54, .04); sash.rotation.z = -.6; const mg = new THREE.Mesh(new THREE.ConeGeometry(.7, 1.8, 14, 1, true), M(0xffffff, { side: THREE.DoubleSide })); mg.rotation.x = -HALF; mg.position.set(0, -1.6, 1.0); c.armR.add(mg); return c; }
function skateboard(parent) { const g = new THREE.Group(); parent.add(g); box(g, 3.2, .2, 1.2, 0xe8503f, 0, .45, 0, .08); [-1.1, 1.1].forEach(x => [-.45, .45].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .2, 10), M(0xffd23a)); w.rotation.x = HALF; w.position.set(x, .22, z); g.add(w); })); return g; }
function book(parent) { const g = new THREE.Group(); parent.add(g); const t = canvasTex(256, 200, (g2, W, H) => { g2.fillStyle = '#ff7f50'; g2.fillRect(0, 0, W, H); g2.fillStyle = '#2f8a4a'; g2.fillRect(70, 60, 110, 70); g2.fillRect(150, 30, 60, 50); g2.fillRect(90, 130, 22, 40); g2.fillRect(140, 130, 22, 40); g2.fillRect(20, 80, 60, 25); g2.fillStyle = '#fff'; g2.fillRect(190, 42, 12, 12); g2.fillStyle = '#fff'; g2.font = `700 34px ${FONT}`; g2.textAlign = 'center'; g2.fillText('DINOSAURS', W / 2, H - 14); }); const cv = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.7, .25), [M(0xffffff), M(0xffffff), M(0xffffff), M(0xffffff), new THREE.MeshStandardMaterial({ map: t }), M(0xff7f50)]); g.add(cv); return g; }

// ---------- dinosaurs (local +x = forward) ----------
const DC = { rex: [0x3fae6a, 0xbfe8a0], baby: [0x7dd36b, 0xe8f7c0], steg: [0x9b6bd6, 0xff8f3a], tri: [0xf0a030, 0xe8503f], ptero: [0x2fa3a8, 0x1e7f84] };
function eyes(parent, x, y, s = 1, w = .75) { return [-1, 1].map(z => { const e = box(parent, .8 * s, .8 * s, .8 * s, 0xffffff, x, y, z * w * s, .2 * s); const p = box(e, .36, .44, .36, 0x111111, .28, 0, z * .26, .1); p.scale.setScalar(1 / 1); return p; }); }
function dino(parent, kind = 'rex', o = {}) {
  const [c1, c2] = DC[kind]; const g = new THREE.Group(); parent.add(g); g.scale.setScalar(o.s ?? 1);
  const body = new THREE.Group(); g.add(body); const U = { body, kind, legs: [], arms: [], tail: [], pupils: [] };
  const mkTail = (x, y, segs) => { let p = body; let px = x, py = y; segs.forEach(([l, h], i) => { const t = new THREE.Group(); t.position.set(px, py, 0); p.add(t); box(t, l, h, h, c1, -l / 2 + .2, 0, 0, Math.min(.3, h / 3)); if (kind === 'steg' && i === segs.length - 1) [-1, 1].forEach(s => { const sp = new THREE.Mesh(new THREE.ConeGeometry(.25, 1.4, 6), M(0xfff3c4)); sp.position.set(-l + .5, .6, s * .5); sp.rotation.x = s * -.6; t.add(sp); }); U.tail.push(t); p = t; px = -l + .3; py = 0; }); };
  const mkHead = (x, y, L, H, W) => { const h = new THREE.Group(); h.position.set(x, y, 0); body.add(h); box(h, L, H, W, c1, L / 2 - .3, H * .15, 0, .3); U.pupils = eyes(h, L * .25, H * .65, H / 1.8, W / 2.9); const jaw = new THREE.Group(); jaw.position.set(-.1, -H * .3, 0); h.add(jaw); box(jaw, L * .92, H * .32, W * .88, c2, L * .46 - .2, -H * .12, 0, .15); box(h, L * .85, .2, W * .8, 0xb8303a, L * .45 - .2, -H * .28, 0, .05); if (kind === 'rex' || kind === 'baby') for (let i = 0; i < 4; i++) [-1, 1].forEach(s => { box(h, .22, .35, .22, 0xffffff, L * .25 + i * L * .17, -H * .38, s * W * .36, .04); box(jaw, .2, .3, .2, 0xffffff, L * .3 + i * L * .16, H * .06, s * W * .34, .04); }); box(h, .25, .2, .2, 0x1d4a2a, L - .4, H * .45, W * .25, .05); box(h, .25, .2, .2, 0x1d4a2a, L - .4, H * .45, -W * .25, .05); U.head = h; U.jaw = jaw; return h; };
  if (kind === 'rex' || kind === 'baby') {
    body.position.y = 4.4; const b = box(body, 5.2, 3.8, 3.4, c1, .5, 1.1, 0, .5); b.rotation.z = .38; box(body, 3.2, 3.0, .3, c2, 1.2, 1.1, 1.72, .1).rotation.z = .38; box(body, 3.2, 3.0, .3, c2, 1.2, 1.1, -1.72, .1).rotation.z = .38;
    box(body, 1.8, 2.2, 2.2, c1, 2.6, 3.0, 0, .4); mkHead(2.7, 4.2, 3.6, 2.0, 2.5);
    [-1, 1].forEach(s => { const l = new THREE.Group(); l.position.set(0, 0, s * 1.3); body.add(l); box(l, 1.9, 3.2, 1.5, c1, 0, -1.4, 0, .35); box(l, 2.4, .8, 1.6, c1, .5, -4.0, 0, .2); [0, 1, 2].forEach(i => box(l, .3, .3, .3, 0xffffff, 1.75, -4.0, (i - 1) * .5, .05)); U.legs.push(l); });
    [-1, 1].forEach(s => { const a = new THREE.Group(); a.position.set(2.6, 1.9, s * 1.45); body.add(a); box(a, .55, 1.3, .55, c1, .2, -.55, 0, .15); box(a, .5, .35, .5, c1, .45, -1.15, 0, .1); a.rotation.z = .9; U.arms.push(a); });
    mkTail(-1.6, .3, [[3.2, 2.0], [3.0, 1.4], [2.6, .8]]);
  } else if (kind === 'steg' || kind === 'tri') {
    body.position.y = 3.3; box(body, 6.4, 3.4, 3.6, c1, 0, 1.0, 0, .6); box(body, 5.2, 1.2, 3.0, kind === 'steg' ? 0xd8c6f0 : 0xffe0a8, 0, -.4, 0, .4);
    [[2.2, 1], [-2.2, 1], [2.2, -1], [-2.2, -1]].forEach(([x, s]) => { const l = new THREE.Group(); l.position.set(x, 0, s * 1.35); body.add(l); box(l, 1.4, 3.4, 1.4, c1, 0, -1.6, 0, .3); box(l, 1.6, .5, 1.6, c1, .1, -3.1, 0, .15); U.legs.push(l); });
    if (kind === 'steg') { mkHead(3.3, .6, 2.2, 1.4, 1.6); for (let i = 0; i < 6; i++) { const h = 1.2 + Math.sin(i / 5 * Math.PI) * 1.3; const p = box(body, h, h, .3, c2, -2.6 + i * 1.05, 2.8 + h * .25, 0, .1); p.rotation.z = Math.PI / 4; } mkTail(-3.0, .9, [[2.6, 1.6], [2.4, 1.1], [2.2, .7]]); }
    else { const h = mkHead(3.4, 1.3, 2.8, 2.0, 2.2); box(h, .5, 3.4, 4.0, c2, -.4, 1.4, 0, .4); [[.4, 1.6, .6], [.4, 1.6, -.6], [2.3, .9, 0]].forEach(([x, y, z], i) => { const hn = new THREE.Mesh(new THREE.ConeGeometry(.28, i < 2 ? 2.0 : 1.0, 8), M(0xfff3c4)); hn.position.set(x, y + (i < 2 ? .6 : .2), z); hn.rotation.z = -1.0; h.add(hn); }); mkTail(-3.0, .9, [[2.6, 1.6], [2.2, 1.0]]); }
  } else if (kind === 'ptero') {
    box(body, 3.0, 1.4, 1.6, c1, 0, 0, 0, .4); const h = new THREE.Group(); h.position.set(1.7, .6, 0); body.add(h); box(h, 1.3, 1.0, 1.0, c1, .2, 0, 0, .3); const bk = new THREE.Mesh(new THREE.ConeGeometry(.45, 2.6, 4), M(0xf2c230)); bk.rotation.z = -HALF; bk.position.set(2.0, -.15, 0); h.add(bk); box(h, 1.6, .3, .3, c2, -.8, .5, 0, .1).rotation.z = -.4; U.pupils = eyes(h, .3, .35, .7, .75); U.head = h; U.jaw = h;
    U.wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(.2, .4, s * .7); body.add(w); box(w, 2.4, .18, 3.4, c2, 0, 0, s * 1.8, .08); const w2 = new THREE.Group(); w2.position.set(0, 0, s * 3.4); w.add(w2); box(w2, 1.8, .15, 3.4, c2, -.4, 0, s * 1.7, .06); box(w, .3, .3, 3.4, c1, .9, .05, s * 1.8, .1); w.userData.w2 = w2; return w; });
    mkTail(-1.4, 0, [[1.6, .5]]);
  }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  U.walk = (T, k = 1, sp = 7) => { U.legs.forEach((l, i) => l.rotation.z = Math.sin(T * sp + (i % 2) * Math.PI + (i > 1 ? Math.PI : 0)) * .55 * k); body.position.y = (kind === 'rex' || kind === 'baby' ? 4.4 : 3.3) + Math.abs(Math.sin(T * sp)) * .3 * k; U.tail.forEach((t, i) => t.rotation.y = Math.sin(T * sp * .5 - i) * .25); };
  U.idle = (T) => { U.legs.forEach(l => l.rotation.z = 0); U.tail.forEach((t, i) => { t.rotation.y = Math.sin(T * 2 - i) * .15; t.rotation.z = Math.sin(T * 1.5 - i) * .05; }); if (U.head && kind !== 'ptero') U.head.rotation.z = Math.sin(T * 1.7) * .05; };
  U.roar = (k) => { if (!U.jaw || kind === 'ptero') return; U.jaw.rotation.z = -.75 * k; U.head.rotation.z = .35 * k; };
  U.chomp = (T, sp = 9) => { if (!U.jaw) return; U.jaw.rotation.z = -.4 * Math.max(0, Math.sin(T * sp)); };
  U.armsUp = (k) => { U.arms.forEach(a => { a.rotation.z = lerp(.9, -2.6, k); }); if (!U.arms.length && U.legs.length === 4) { U.legs[0].rotation.z = lerp(0, 1.6, k); body.rotation.z = .12 * k; } };
  U.flap = (T, k = 1, sp = 6) => { if (!U.wings) return; U.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.x = s * Math.sin(T * sp) * .55 * k; w.userData.w2.rotation.x = s * Math.sin(T * sp - .8) * .4 * k; }); body.position.y = -Math.sin(T * sp) * .25 * k; };
  U.puppy = (k) => U.pupils.forEach(p => p.scale.setScalar(1 + k * .9));
  g.userData = U; return g;
}
function seat(pt, c) { pt.userData.body.add(c.g); c.g.position.set(-.3, .2, 0); c.g.scale.setScalar(.8 / (pt.scale.x || 1)); c.g.rotation.y = HALF; resetPose(c); c.hips.position.y = 1.6; c.legL.rotation.x = c.legR.rotation.x = -HALF; c.legL.rotation.z = .5; c.legR.rotation.z = -.5; }

// ---------- props ----------
function clockFace(parent, R = 3.6) { const g = new THREE.Group(); parent.add(g); const t = canvasTex(256, 256, (c, W) => { c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = '#3a2a1a'; c.stroke(); c.fillStyle = '#3a2a1a'; c.font = `700 30px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); } }); const f = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshStandardMaterial({ map: t, emissive: 0xfff2c8, emissiveIntensity: .25 })); g.add(f); const hand = (l, w, col) => { const h = new THREE.Group(); h.position.z = .1; g.add(h); box(h, w, l, .12, col, 0, l / 2 - .2, 0, .04); return h; }; const hh = hand(R * .5, .32, 0x111111), mm = hand(R * .8, .2, 0xd6332f); g.userData.set = (hr, mn) => { mm.rotation.z = -mn / 60 * Math.PI * 2; hh.rotation.z = -((hr % 12) + mn / 60) / 12 * Math.PI * 2; }; g.userData.set(11, 59); return g; }
function clockTower(scene, x = 0, z = -60, col = 0xb07a45) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, 10, 34, 10, col, 0, 17, 0, .15); box(g, 11, 1, 11, 0xe8dcc0, 0, 34.5, 0, .1); box(g, 11, 1, 11, 0xe8dcc0, 0, 20, 0, .1); const roof = new THREE.Mesh(new THREE.ConeGeometry(8, 9, 4), M(0x5a6fb0)); roof.rotation.y = Math.PI / 4; roof.position.y = 39.5; g.add(roof); const cf = clockFace(g, 3.8); cf.position.set(0, 27.5, 5.06); const bite = box(g, 2.4, 4, 4, 0x2a1a10, -4.4, 29, 1.5, .1); const ledge = box(g, 8, .8, 2.4, 0xe8dcc0, 0, 31.6, 6.0, .1); bite.visible = false; g.userData = { cf, bite, TOP: 35 }; return g; }
function stall(parent, x, z, i = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); box(g, 8, 3, 3.2, 0x8a5a35, 0, 1.5, 0, .1); [-3.6, 3.6].forEach(a => box(g, .3, 6, .3, 0x6d4c41, a, 3, -1.3, .05)); const aw = box(g, 8.8, .4, 4, COLS[i % 8], 0, 6.2, 0, .1); aw.rotation.x = .18; const r = rng(i + 3); for (let k = 0; k < 9; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.45, 8, 6), M([0xe8322c, 0xffa040, 0xf2e030, 0x3fae6a][k % 4])); f.position.set(-3 + (k % 5) * 1.5 + r() * .3, 3.4, -.6 + Math.floor(k / 5) * 1.0); g.add(f); } return g; }
function cakeMountain(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); let y = 0; [[14, 4, 0xff8fab], [11, 3.6, 0xffffff], [8.5, 3.4, 0x8a4b20], [6, 3.2, 0xff8fab], [3.8, 3, 0xffffff]].forEach(([r, h, c], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, h, 32), M(c)); m.position.y = y + h / 2; m.castShadow = m.receiveShadow = true; g.add(m); const d = new THREE.Mesh(new THREE.TorusGeometry(r, .35, 8, 32), M(i % 2 ? 0xff5fa2 : 0xffffff)); d.rotation.x = HALF; d.position.y = y + h; g.add(d); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + i; const ch = new THREE.Mesh(new THREE.SphereGeometry(.6, 10, 8), M(0xe8322c)); ch.position.set(Math.cos(a) * r * .8, y + h + .4, Math.sin(a) * r * .8); g.add(ch); } y += h; }); g.userData.top = y; return g; }
function sparkles(scene, n = 40, col = 0xffe680) { const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.25, 0), new THREE.MeshBasicMaterial({ color: i % 3 ? col : 0xffffff })); m.visible = false; scene.add(m); ps.push({ m, a: r() * 6.28, b: r() * 2 - 1, d: r() }); } return (T, o, R = 4, on = 1) => ps.forEach(({ m, a, b, d }) => { m.visible = on > 0; if (!m.visible) return; const u = (T * .5 + d) % 1; m.position.set(o.x + Math.cos(a + T) * R * (.4 + u), o.y + b * R * .6 + u * 3, o.z + Math.sin(a + T) * R * (.4 + u)); m.scale.setScalar((1 - u) * 1.6 * on); m.rotation.y = T * 4; }); }
function wordFloat(text, w = 10, col = '#ffd23a') { const t = canvasTex(512, 128, (g) => { g.font = `700 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#4a1a6a'; g.strokeText(text, 256, 68); g.fillStyle = col; g.fillText(text, 256, 68); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); return m; }
function digital(text, w = 6, h = 2, col = '#ff3b3b') { const t = canvasTex(256, Math.round(256 * h / w), (g, W, H) => { g.fillStyle = '#111'; g.fillRect(0, 0, W, H); g.fillStyle = col; g.font = `700 ${Math.round(H * .62)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 2); }); const grp = new THREE.Group(); box(grp, w + .4, h + .4, .5, 0x333333, 0, 0, -.2, .1); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); p.position.z = .07; grp.add(p); return grp; }
function debris(scene, n = 22, cols = [0xb07a45, 0x8a5a35, 0xe8dcc0, 0x5a6fb0]) { const r = rng(n * 3); const ps = []; for (let i = 0; i < n; i++) { const m = box(scene, .6 + r() * 1.4, .4 + r() * .6, .6 + r() * 1.2, cols[i % cols.length], 0, 0, 0, .05); m.visible = false; ps.push({ m, v: V((r() - .5) * 18, 6 + r() * 12, (r() - .2) * 16), s: V(r() * 8, r() * 8, r() * 8) }); } return (t, o) => ps.forEach(({ m, v, s }) => { m.visible = t > 0 && t < 3 && o.y + v.y * t - 9 * t * t > -2; if (!m.visible) return; m.position.set(o.x + v.x * t, o.y + v.y * t - 9 * t * t, o.z + v.z * t); m.rotation.set(s.x * t, s.y * t, s.z * t); }); }
function zzz(scene) { return [0, 1, 2].map(() => { const s = wordFloat('Z', 3, '#ffffff'); scene.add(s); return s; }); }

// ---------- sets ----------
function stars(scene, n = 260, rad = 700) { const r = rng(3); const pos = []; for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = .05 + r() * 1.4; pos.push(Math.cos(a) * rad * Math.cos(e), Math.sin(e) * rad, Math.sin(a) * rad * Math.cos(e)); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, fog: false }))); }
function skyTex(top, mid, bot) { const t = canvasTex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); return t; }
function town(o = {}) {
  const night = o.night ?? true;
  const sh = makeShell({ sky: night ? 0x2a3570 : 0x9fd6f7, fog: [160, 560], shadowSize: o.ss ?? 55, sun: night ? 2.0 : 2.6, hemi: night ? 1.55 : 1.3 }); const { scene } = sh; sh.camera.far = 1000; sh.camera.updateProjectionMatrix();
  if (night) { sh.hemi.color.setHex(0xdfe6ff); sh.hemi.groundColor.setHex(0x8a7fa8); sh.sun.color.setHex(0xfff1d6); scene.background = skyTex('#141a4a', '#3a3f8f', '#9a6bd6'); scene.fog.color.setHex(0x6a5aa8); stars(scene); const moon = new THREE.Mesh(new THREE.SphereGeometry(26, 32, 20), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); moon.position.set(o.mx ?? -120, 170, -520); scene.add(moon); }
  ground(scene, night ? 0x4f8a50 : 0x6cc05a, 3000); patch(scene, 0, 0, 14, 3000, 0x4a5060); for (let z = -300; z < 120; z += 8) patch(scene, 0, z, .35, 3.5, 0xffffff, .04); patch(scene, -10, 0, 6, 3000, 0xc8c2d4, .03); patch(scene, 10, 0, 6, 3000, 0xc8c2d4, .03);
  for (let i = 0; i < 12; i++) { const z = 80 - i * 16; if (z < -46) break; building(scene, -21, z, 12, 10 + (i * 7) % 14, 14, COLS[i % 8]); building(scene, 21, z, 12, 10 + (i * 5) % 12, 14, COLS[(i + 3) % 8]); }
  for (let i = 0; i < 8; i++) { building(scene, -40 - i * 16, -90, 14, 12 + (i * 5) % 10, 14, COLS[(i + 2) % 8]); building(scene, 40 + i * 16, -90, 14, 12 + (i * 3) % 10, 14, COLS[(i + 5) % 8]); }
  for (let z = 70; z > -50; z -= 22) { lamp(scene, -13.5, z); tree(scene, 13.5, z - 9, 0x3fae6a, .7); }
  const ct = o.tower === false ? null : clockTower(scene, 0, o.tz ?? -60);
  return { sh, scene, ct };
}
function bedroom() {
  const sh = makeShell({ sky: 0x1a1640, fog: null, shadowSize: 25, sun: 1.0, hemi: 1.25 }); const { scene } = sh; sh.hemi.color.setHex(0xcfd8ff);
  room(scene, 36, 30, 14, 0x4fae9a, M(0x9a6b40, { roughness: .9 }));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshBasicMaterial({ map: canvasTex(256, 200, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a4a'); gr.addColorStop(1, '#5a4aa8'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect((i * 73) % W, (i * 37) % (H * .7), 2, 2); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(W * .7, H * .3, 30, 0, 7); g.fill(); g.fillStyle = '#2a2a5a'; for (let i = 0; i < 6; i++) g.fillRect(i * 44, H * .7 + (i % 3) * 10, 40, H); }) })); win.position.set(8, 7.5, -14.85); scene.add(win);
  box(scene, 9.6, .5, .5, 0xffffff, 8, 3.9, -14.7, .05); box(scene, 9.6, .5, .5, 0xffffff, 8, 11.1, -14.7, .05); box(scene, .4, 7.4, .4, 0xffffff, 8, 7.5, -14.7, .05);
  const bed = new THREE.Group(); bed.position.set(-6, 0, -7); scene.add(bed); box(bed, 5, 1.6, 9, 0x8a5a35, 0, .8, 0, .1); box(bed, 4.6, .6, 8.6, 0xffffff, 0, 1.9, 0, .2); box(bed, 4.8, .5, 5.0, 0x3dd16b, 0, 2.3, 1.6, .2); box(bed, 5, 4, .6, 0x8a5a35, 0, 2, -4.4, .1); box(bed, 2.8, .9, 1.6, 0xffffff, 0, 2.6, -3.2, .35);
  box(scene, 2.6, 2.6, 2.6, 0x6d4c41, -10.6, 1.3, -10, .1); const l1 = new THREE.PointLight(0xffc080, 40, 30); l1.position.set(-10.6, 5.5, -9); scene.add(l1);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1.1, 1.2, 12), M(0xffe08a, { emissive: 0xffc040, emissiveIntensity: .8 })); shade.position.set(-10.6, 4.4, -10); scene.add(shade);
  const ps = sign('DINO FAN', 6, 1.6, '#ff7f50', '#ffffff'); ps.position.set(-4, 10.5, -14.8); scene.add(ps);
  const toy = dino(scene, 'rex', { s: .22 }); toy.position.set(4, 0, -8); toy.rotation.y = -.6;
  const pl = new THREE.PointLight(0xc0d0ff, 30, 40); pl.position.set(4, 10, 4); scene.add(pl);
  const d = digital('11:59 PM'); d.position.set(-10.6, 3.6, -9.2); d.scale.setScalar(.45); scene.add(d);
  return { sh, scene, d };
}
function classroom() {
  const sh = makeShell({ sky: 0xbfe4ff, fog: null, shadowSize: 30, sun: 1.6, hemi: 1.4 }); const { scene } = sh;
  room(scene, 44, 36, 16, 0xfff0c8, M(0xc89a6a, { roughness: .9 }));
  const board = new THREE.Mesh(new THREE.PlaneGeometry(20, 7), new THREE.MeshStandardMaterial({ map: canvasTex(512, 180, (g, W, H) => { g.fillStyle = '#2f5a3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.font = `700 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2 + 2 = 4', W / 2, H / 2 + 4); }) })); board.position.set(-4, 8, -17.9); scene.add(board); box(scene, 21, .5, .6, 0x8a5a35, -4, 4.3, -17.7, .05);
  const t = sign('MATH & ART', 8, 1.8, '#ff7f50', '#ffffff'); t.position.set(-4, 13.6, -17.8); scene.add(t);
  [[-14, 5], [-6, 5], [2, 5], [-14, 11], [-6, 11], [2, 11]].forEach(([x, z]) => { box(scene, 4, .4, 3, 0xd8a060, x, 2.6, z, .05); [-1.6, 1.6].forEach(a => box(scene, .3, 2.6, .3, 0x555555, x + a, 1.3, z, .03)); });
  const easel = new THREE.Group(); easel.position.set(12, 0, -8); scene.add(easel); [-1.5, 1.5].forEach(a => { const l = box(easel, .3, 9, .3, 0x8a5a35, a, 4.5, 0, .05); l.rotation.z = a * -.06; }); const pnt = new THREE.Mesh(new THREE.PlaneGeometry(5, 4), new THREE.MeshStandardMaterial({ map: canvasTex(256, 200, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(200, 50, 30, 0, 7); g.fill(); g.fillStyle = '#3dd16b'; g.fillRect(0, 150, W, 50); g.fillStyle = '#ff5fa2'; g.beginPath(); g.arc(90, 120, 40, 0, 7); g.fill(); g.fillStyle = '#4f7fd9'; g.fillRect(130, 90, 50, 60); }) })); pnt.position.set(0, 6.5, .3); easel.add(pnt);
  const pl = new THREE.PointLight(0xffffff, 40, 60); pl.position.set(0, 13, 6); scene.add(pl);
  return { sh, scene };
}

// ======================= SHOTS =======================
export const TOTAL = 66.7;
const flyPath = (T) => V(Math.sin(T * .9) * 6, 44 + Math.sin(T * 1.3) * 2, 20 - T * 14);

// 1 HOOK – Noah on a pterodactyl swooping past the clock tower, T-rex roaring below
S(0, 1.85, () => {
  const { sh, scene, ct } = town({}); const pt = dino(scene, 'ptero', { s: 2.6 }); const c = noah('shock'); seat(pt, c); const rx = dino(scene, 'rex', { s: 2.2 }); rx.position.set(10, 0, -42); rx.rotation.y = 2.4; ct.userData.cf.userData.set(12, 59);
  return { ...sh, update(T) {
    pt.position.set(lerp(-4, 2, T / 1.85), 33 - T * 1.5, -40 + T * 7); pt.rotation.set(0, -HALF + .25, .12); pt.userData.flap(T, 1, 9); c.armL.rotation.z = -2.6 + Math.sin(T * 20) * .3; c.armR.rotation.z = 2.6;
    rx.userData.roar(clamp(T * 3)); rx.userData.idle(T);
    look(sh.camera, pt.position.x + 11, pt.position.y + 9, pt.position.z + 11, pt.position.x, pt.position.y + 3, pt.position.z, .2, T); sh.focus(pt.position.x, 20, pt.position.z - 10);
    return { popups: P(T, .05, 'DINO RIDE?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .8 };
  } };
});
// 2 …over the clock tower – close fly-past of the clock face
S(1.85, 3.05, () => {
  const { sh, scene, ct } = town({}); const pt = dino(scene, 'ptero', { s: 1.8 }); const c = noah('determined'); seat(pt, c); ct.userData.cf.userData.set(12, 59);
  return { ...sh, update(T) {
    const t = T - 1.85; pt.position.set(18 - t * 36, 37.5, -42); pt.rotation.set(0, Math.PI, Math.sin(T * 3) * .1); pt.userData.flap(T, 1, 8); c.armR.rotation.z = 2.4;
    look(sh.camera, lerp(-4, 4, t / 1.2), 29, -22, pt.position.x * .5, 28.5, -55, 0, T); sh.focus(0, 25, -55);
    return { popups: P(T, 2.0, 'CLOCK TOWER!', '#ffffff', .13, true), punch: 2.0, speed: .4 };
  } };
});
// 3 …one minute to say the right word – the clock hand ticks, Noah's face
S(3.05, 5.42, () => {
  const { sh, scene, ct } = town({}); const pt = dino(scene, 'ptero', { s: 2.6 }); const c = noah('shock'); seat(pt, c);
  return { ...sh, update(T) {
    ct.userData.cf.userData.set(12, 59 + (T > 4.6 ? .3 : 0)); pt.position.set(14, 30 + Math.sin(T * 2) * .6, -34); pt.rotation.set(0, -2.6, 0); pt.userData.flap(T, .7, 6); c.armL.rotation.z = -.4; c.armR.rotation.z = .4; c.head.rotation.y = -.5;
    if (T < 4.3) look(sh.camera, lerp(4, 2, seg(T, 3.05, 4.3)), 27.5, -40, 0, 27.5, -55, shake(T, 3.5, .15, .3), T); else look(sh.camera, 6, 31.5, -22, 11, 31.2, -33, shake(T, 4.43, .15, .3), T); sh.focus(10, 25, -40);
    return { popups: P(T, 3.5, '1 MINUTE!', '#ff2d55', .13, true, .93).concat(P(T, 4.43, 'SAY THE WORD!', '#ffd23a', .13, true)), punch: T > 4.4 ? 4.43 : 3.5 };
  } };
});
// 4 In a town where… – aerial over the night town, clock tower at 11:59
S(5.42, 7.0, () => {
  const { sh, scene, ct } = town({}); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    ct.userData.cf.userData.set(11, 59); sp(T, V(0, 30, -50), 10);
    const u = ease(seg(T, 5.42, 7.0)); look(sh.camera, lerp(-30, -12, u), lerp(52, 38, u), lerp(70, 30, u), 0, 24, -60, 0, T); sh.focus(0, 0, -20);
    return { popups: P(T, 5.45, 'IN A TOWN WHERE...', '#ffffff', .13, true, .8).concat(P(T, 6.25, 'YOUR LAST WORD...', '#c9b6ff', .13, true)), punch: T > 6.2 ? 6.25 : 5.45 };
  } };
});
// 5 …before midnight comes true! – a glowing word flies up and turns into sparkles
S(7.0, 8.5, () => {
  const { sh, scene, ct } = town({}); const c = townie('grin', 2); scene.add(c.g); const w = wordFloat('WISH', 6); scene.add(w); const sp = sparkles(scene, 40);
  return { ...sh, update(T) {
    ct.userData.cf.userData.set(11, 59); c.g.position.set(0, 0, 0); idlePose(c, T); c.armR.rotation.z = 2.4; const k = seg(T, 7.1, 8.2); w.position.set(0, 7 + k * 8, 0); w.scale.setScalar(.4 + k); w.lookAt(sh.camera.position); sp(T, V(0, 9 + k * 8, 0), 3 + k * 4, k > .5 ? 1 : .3);
    const u = ease(seg(T, 7.0, 8.5)); look(sh.camera, lerp(3, -3, u), lerp(5, 9, u), 18, 0, 9, -2, shake(T, 7.64, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.64, 'COMES TRUE!', '#ffd23a', .13, true), punch: 7.64 };
  } };
});
// 6/7 baker "cake" → cake mountain (day)
S(8.5, 9.9, () => {
  const { sh, scene } = town({ night: false, tower: false }); const b = baker('grin'); scene.add(b.g); const w = new THREE.Group(); const sp = sparkles(scene, 30, 0xff8fab);
  return { ...sh, update(T) {
    b.g.position.set(0, 0, 0); idlePose(b, T); b.armL.rotation.z = -2.2; b.armR.rotation.z = 2.2; b.head.rotation.x = -.2; sp(T, V(0, 8, 0), 3);
    look(sh.camera, lerp(2, -1, seg(T, 8.5, 9.9)), 6, 13, 0, 6.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 9.11, '"CAKE!"', '#ff8fab', .13, true), punch: 9.11 };
  } };
});
S(9.9, 11.05, () => {
  const { sh, scene } = town({ night: false, tower: false }); const cm = cakeMountain(scene, 1); cm.position.set(0, 0, -20); const b = baker('grin'); cm.add(b.g); b.g.position.y = cm.userData.top;
  return { ...sh, update(T) {
    cheerPose(b, T); b.g.rotation.y = Math.sin(T * 2) * .3;
    const u = ease(seg(T, 9.9, 11.05)); look(sh.camera, lerp(8, 3, u), lerp(10, 22, u), lerp(32, 18, u), 0, lerp(12, 17, u), -20, 0, T); sh.focus(0, 8, -20);
    return { popups: P(T, 10.29, 'CAKE MOUNTAIN!', '#ff8fab', .13, true), punch: 10.29 };
  } };
});
// 8/9 mailman "wings" → flying mail
S(11.05, 12.4, () => {
  const { sh, scene } = town({ night: false, tower: false }); const m = mailman('grin'); scene.add(m.g); const w = new THREE.Group(); const sp = sparkles(scene, 30, 0x4fc3ff);
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 11.6, 12.4)); m.g.position.set(0, k * 4, 0); idlePose(m, T); m.wings.forEach((wg, i) => { wg.scale.setScalar(Math.max(.01, seg(T, 11.6, 11.9))); wg.rotation.y = (i ? -1 : 1) * Math.sin(T * 12) * .4; }); sp(T, V(0, 6 + k * 4, 0), 4, T < 12 ? 1 : 0);
    look(sh.camera, 3, 6 + k * 3, 14, 0, 6 + k * 3.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 11.83, '"WINGS!"', '#4fc3ff', .13, true), punch: 11.83 };
  } };
});
S(12.4, 13.64, () => {
  const { sh, scene } = town({ night: false, tower: false }); const m = mailman('grin'); scene.add(m.g); const lt = [0, 1, 2, 3].map(i => box(scene, 1.1, .7, .06, 0xffffff, 0, 0, 0, .02));
  return { ...sh, update(T) {
    const t = T - 12.4; m.g.rotation.order = 'YXZ'; m.g.position.set(-10 + t * 10, 18, -6); m.g.rotation.set(.9, HALF - .5, 0); resetPose(m); m.armR.rotation.x = -2.6; m.wings.forEach((wg, i) => wg.rotation.y = (i ? -1 : 1) * Math.sin(T * 14) * .5); lt.forEach((l, i) => { l.position.set(m.g.position.x - 2 - i * 1.5, 17 - i * 1.2 - t * 3, -6 + i); l.rotation.set(T * 3 + i, T * 2, 0); });
    look(sh.camera, m.g.position.x + 6, 21, 8, m.g.position.x, 19.5, -6, 0, T); sh.focus(0, 10, -6);
    return { popups: P(T, 12.71, 'FLYING MAIL!', '#ffffff', .13, true), punch: 12.71, speed: .4 };
  } };
});
// 10/11 grandma "skateboard" → skate contest
S(13.64, 14.9, () => {
  const { sh, scene } = town({ night: false, tower: false }); const gm = grandma('grin'); scene.add(gm.g); const sb = skateboard(scene); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    const k = seg(T, 14.2, 14.6); gm.g.position.set(0, 0, 0); idlePose(gm, T); gm.armR.rotation.z = 2.3; sb.position.set(2.5, 12 * (1 - easeIn(k)) , 1); sb.visible = T > 14.2; sb.rotation.z = (1 - k) * 4; sp(T, V(2.5, 4, 1), 3, T < 14.6 ? 1 : 0);
    look(sh.camera, -2, 6, 13, 0, 6.5, 0, shake(T, 14.6, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 14.19, '"SKATEBOARD!"', '#ffd23a', .13, true), punch: 14.19 };
  } };
});
S(14.9, 16.21, () => {
  const { sh, scene } = town({ night: false, tower: false }); const gm = grandma('grin'); const sb = skateboard(scene); sb.add(gm.g); gm.g.position.y = .55; gm.g.rotation.y = .9; const cf = confettiSystem(scene, 60, V(0, 8, -2)); const tr = new THREE.Group(); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.6, .3, 1.2, 12), M(0xffd23a, { metalness: .6, roughness: .3 })); cup.position.y = -2.6; tr.add(cup); gm.armR.add(tr);
  return { ...sh, update(T) {
    const t = T - 14.9; const air = Math.max(0, Math.sin(clamp(t / .9) * Math.PI)) * 5; sb.position.set(-8 + t * 8, air, -2); sb.rotation.z = air * .12; resetPose(gm); gm.legL.rotation.x = .3; gm.legR.rotation.x = -.3; gm.armR.rotation.z = T > 15.79 ? 2.8 : 1.2; gm.armL.rotation.z = -1.2; tr.visible = T > 15.79; cf(T - 15.79);
    look(sh.camera, sb.position.x * .4, 5, 16, sb.position.x, 5 + air * .5, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 15.79, 'WINNER!', '#ffd23a', .13, true), punch: 15.79 };
  } };
});
// 12/13 Noah reading a dinosaur book in bed
S(16.21, 17.6, () => {
  const { sh, scene } = bedroom(); const c = noah('happy'); scene.add(c.g); const bk = book(scene);
  return { ...sh, update(T) {
    resetPose(c); c.g.position.set(-6, 1.8, -9.2); c.legL.rotation.x = c.legR.rotation.x = -HALF; c.armL.rotation.x = c.armR.rotation.x = -1.3; c.armL.rotation.z = .3; c.armR.rotation.z = -.3; bk.position.set(-6, 5.0, -7.6); bk.rotation.x = -.3;
    const u = ease(seg(T, 16.21, 17.6)); look(sh.camera, lerp(4, 1, u), 8, lerp(6, 3, u), -6, 5, -8.5, 0, T); sh.focus(-6, 0, -7);
    return { popups: P(T, 16.36, 'LITTLE NOAH', '#3dd16b', .13, true), punch: 16.36, vignette: .3 };
  } };
});
S(17.6, 19.21, () => {
  const { sh, scene } = bedroom(); const c = noah('love'); scene.add(c.g); const bk = book(scene);
  return { ...sh, update(T) {
    resetPose(c); c.g.position.set(-6, 1.8, -9.2); c.legL.rotation.x = c.legR.rotation.x = -HALF; c.armL.rotation.x = c.armR.rotation.x = -1.3; c.armL.rotation.z = .3; c.armR.rotation.z = -.3; bk.position.set(-6, 5.0, -7.6); bk.rotation.set(.3, Math.PI, 0);
    const u = ease(seg(T, 17.6, 19.21)); look(sh.camera, lerp(-3.2, -3.8, u), 9.2, -13.2, -6, 4.8, -7.2, 0, T); sh.focus(-6, 0, -7);
    return { popups: P(T, 17.64, 'DINO BOOK!', '#ff7f50', .13, true), punch: 17.64, vignette: .3 };
  } };
});
// 14 At 11:59 – clock close-up
S(19.21, 20.7, () => {
  const { sh, scene, d } = bedroom(); const c = noah('tired'); scene.add(c.g);
  return { ...sh, update(T) {
    resetPose(c); c.g.position.set(-6, 1.8, -9.2); c.legL.rotation.x = c.legR.rotation.x = -HALF;
    look(sh.camera, -9.2 + (T - 19.21) * .4, 4.0, -4.6, -10.6, 3.6, -9.2, shake(T, 19.6, .08, .3), T); sh.focus(-6, 0, -7);
    return { popups: P(T, 19.36, '11:59 PM', '#ff3b3b', .13, true), punch: 19.36, vignette: .35 };
  } };
});
// 15 he yawns…
S(20.7, 21.52, () => {
  const { sh, scene } = bedroom(); const c = noah('tired'); scene.add(c.g);
  return { ...sh, update(T) {
    resetPose(c); c.g.position.set(-6, 1.8, -9.2); c.legL.rotation.x = c.legR.rotation.x = -HALF; const y = Math.sin(seg(T, 20.7, 21.5) * Math.PI); c.armL.rotation.z = -2.6 * y; c.armR.rotation.z = 2.6 * y; c.head.rotation.x = -.35 * y; c.setFace(y > .3 ? 'shock' : 'tired');
    look(sh.camera, -5, 6.4, -1.4, -6, 5.6, -9, 0, T); sh.focus(-6, 0, -7);
    return { popups: P(T, 20.71, 'YAWN...', '#9fd6f7', .13, true), punch: 20.71, vignette: .35 };
  } };
});
// 16 "dinosaurs." – the word glows and rises out of the window
S(21.52, 22.86, () => {
  const { sh, scene } = bedroom(); const c = noah('sleep'); scene.add(c.g); const w = wordFloat('DINOSAURS', 10, '#3dd16b'); scene.add(w); const sp = sparkles(scene, 40, 0x7dff6a);
  return { ...sh, update(T) {
    resetPose(c); c.g.position.set(-6, 1.8, -9.2); c.legL.rotation.x = c.legR.rotation.x = -HALF; c.hips.rotation.x = -.5; c.head.rotation.x = -.2; const k = ease(seg(T, 21.55, 22.8)); w.position.set(lerp(-6, 6, k), lerp(7, 9, k), lerp(-6, -13, k)); w.scale.setScalar(.4 + k * .6); w.lookAt(sh.camera.position); sp(T, w.position, 3);
    look(sh.camera, 2, 7, 6, lerp(-5, 3, k), 7.5, -9, 0, T); sh.focus(-6, 0, -7);
    return { popups: P(T, 21.55, '"DINOSAURS..."', '#3dd16b', .13, true), punch: 21.55, vignette: .3 };
  } };
});
// 17 Midnight. BOOM! – clock tower strikes 12, green flash, dinosaurs appear in the street
S(22.86, 24.21, () => {
  const { sh, scene, ct } = town({}); const ds = [['rex', -6, -20, 1.4], ['steg', 7, -10, 1.0], ['tri', -5, 4, .9], ['baby', 6, 10, .6]].map(([k, x, z, s]) => { const d = dino(scene, k, { s }); d.position.set(x, 0, z); d.rotation.y = HALF; return d; }); const pt = dino(scene, 'ptero', { s: 2 }); const sp = sparkles(scene, 50, 0x7dff6a);
  return { ...sh, update(T) {
    const boom = T > 23.57; ct.userData.cf.userData.set(12, 0); ds.forEach((d, i) => { d.visible = boom; d.scale.setScalar([1.4, 1.0, .9, .6][i] * easeOut(seg(T, 23.57, 23.8))); d.userData.roar(boom ? .6 + Math.sin(T * 6 + i) * .3 : 0); d.userData.idle(T); }); pt.visible = boom; pt.position.set(4, 26, -30); pt.userData.flap(T); sp(T, V(0, 6, -5), 10, boom ? 1 : 0);
    if (!boom) look(sh.camera, 0, 22, -32, 0, 27.5, -60, shake(T, 22.9, .1, .4), T); else look(sh.camera, 0, 10, 36, 0, 8, -12, shake(T, 23.57, .9, .6), T); sh.focus(0, 0, -10);
    return { popups: P(T, 22.86, 'MIDNIGHT!', '#ffffff', .13, true, .7).concat(P(T, 23.57, 'BOOM!', '#7dff6a', .13, true)), punch: T > 23.5 ? 23.57 : 22.86, flash: boom && T < 23.75 ? .8 : 0, flashColor: '180,255,160' };
  } };
});
// 18/19 T-rex at the wheel of the school bus
function rexBus(scene) { const b = vehicle(scene, 0xf2c230, 16, true); const sg = sign('SCHOOL BUS', 6, 1.2, '#f2c230', '#111111'); sg.position.set(0, 5.4, 1.9); b.add(sg); const r = dino(b, 'rex', { s: .62 }); r.position.set(4.4, 1.8, 0); return { b, r }; }
S(24.21, 25.25, () => {
  const { sh, scene } = town({}); const { b, r } = rexBus(scene);
  return { ...sh, update(T) {
    const t = T - 24.21; b.position.set(-14 + t * 16, 0, 3); b.rotation.y = 0; b.rotation.z = Math.sin(T * 10) * .02; r.userData.roar(.5 + Math.sin(T * 8) * .4); r.userData.armsUp(.4 + Math.sin(T * 9) * .2);
    look(sh.camera, b.position.x + 12, 7, 18, b.position.x + 3, 6, 3, .1, T); sh.focus(b.position.x, 0, 3);
    return { popups: P(T, 24.36, 'T-REX!', '#7dff6a', .13, true), punch: 24.36, speed: .5 };
  } };
});
S(25.25, 26.11, () => {
  const { sh, scene } = town({}); const { b, r } = rexBus(scene); const kids = [0, 1, 2].map(i => { const k = townie('shock', i + 2); k.g.scale.setScalar(.7); k.g.position.set(10 + i * 3, 0, 9); scene.add(k.g); return k; });
  return { ...sh, update(T) {
    const t = T - 25.25; b.position.set(-4 + t * 8, 0, 2); r.userData.roar(Math.max(0, Math.sin(T * 7))); r.userData.armsUp(.6); kids.forEach((k, i) => { runPose(k, T * 14 + i, 1); k.g.rotation.y = HALF; k.g.position.x = 10 + i * 3 + t * 6; });
    look(sh.camera, 9, 5, 22, b.position.x + 2, 5, 2, shake(T, 25.3, .2, .3), T); sh.focus(0, 0, 2);
    return { popups: P(T, 25.3, 'AT THE WHEEL!', '#ffd23a', .13, true), punch: 25.3 };
  } };
});
// 20/21 stegosaurus eats the bakery
function bakerySet(scene) { building(scene, 0, -14, 18, 12, 10, 0xffc7d6); const s = sign('BAKERY', 9, 2.2, '#ff5fa2', '#ffffff'); s.position.set(0, 9, -8.8); scene.add(s); const aw = box(scene, 16, .4, 3, 0xffffff, 0, 6.6, -7.6, .1); aw.rotation.x = .25; const loaves = [0, 1, 2, 3, 4].map(i => box(scene, 2.4, 1.2, 1.4, 0xd99a4e, -5 + i * 2.5, 13.2, -12, .5)); return loaves; }
S(26.11, 27.36, () => {
  const { sh, scene } = town({ tower: false }); const loaves = bakerySet(scene); const st = dino(scene, 'steg', { s: 1.7 }); st.position.set(-6, 0, -2); st.rotation.y = .5; const cr = debris(scene, 14, [0xffc7d6, 0xd99a4e, 0xffffff]);
  return { ...sh, update(T) {
    st.userData.chomp(T, 10); st.userData.idle(T); st.userData.head.rotation.z = .5; loaves.forEach((l, i) => l.visible = T < 26.4 + i * .2); cr(T - 26.4, V(-1, 12, -10));
    const u = ease(seg(T, 26.11, 27.36)); look(sh.camera, lerp(14, 10, u), 9, 24, -2, 8, -8, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 26.21, 'STEGOSAURUS!', '#c9b6ff', .13, true), punch: 26.21 };
  } };
});
S(27.36, 28.57, () => {
  const { sh, scene } = town({ tower: false }); bakerySet(scene); const st = dino(scene, 'steg', { s: 1.7 }); st.position.set(-6, 0, -2); st.rotation.y = .5; const b = baker('shock'); b.g.position.set(6, 0, 2); b.g.rotation.y = -.5; scene.add(b.g);
  return { ...sh, update(T) {
    st.userData.chomp(T, 10); st.userData.idle(T); st.userData.head.rotation.z = .5; b.armL.rotation.z = -2.6; b.armR.rotation.z = 2.6; b.hips.position.y = 2 + Math.abs(Math.sin(T * 10)) * .4;
    look(sh.camera, 8, 5, 16, 3, 5.5, 0, shake(T, 27.89, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 27.89, 'BAKERY SNACK!', '#ff8fab', .13, true), punch: 27.89 };
  } };
});
// 22 CTA 1 – Noah with a baby T-rex points at the viewer
S(28.57, 30.71, () => {
  const { sh, scene } = town({}); const c = noah('grin'); scene.add(c.g); const bb = dino(scene, 'baby', { s: .42 }); bb.position.set(3.2, 0, -1); bb.rotation.y = -1.9;
  return { ...sh, update(T) {
    c.g.position.set(-1, 0, 0); idlePose(c, T, .3); c.armR.rotation.x = -1.55; c.g.rotation.y = .2; bb.userData.idle(T); bb.userData.roar(Math.max(0, Math.sin(T * 5)) * .6); bb.userData.armsUp(.3 + Math.sin(T * 6) * .2);
    const u = ease(seg(T, 28.57, 30.71)); look(sh.camera, lerp(-2, 1.5, u), 4.8, lerp(13, 11, u), .5, 3.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 28.6, 'BABY DINO!', '#7dff6a', .13, true), punch: 28.6, cta: { kind: 'comment', t0: 28.62, text: 'COMMENT "DINO"', sub: 'want one as a pet?' } };
  } };
});
// 23 The mayor shouts – megaphone on the town hall steps
S(30.71, 32.43, () => {
  const { sh, scene } = town({}); const m = mayor('angry'); scene.add(m.g); box(scene, 14, 1.2, 6, 0xe8dcc0, 0, .6, -2, .1); const rx = dino(scene, 'rex', { s: 1.3 }); rx.position.set(-9, 0, -16); rx.rotation.y = .8;
  return { ...sh, update(T) {
    m.g.position.set(0, 1.2, -2); resetPose(m); m.armR.rotation.x = -1.5; m.armL.rotation.z = -.5 + Math.sin(T * 9) * .3; m.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .2; rx.userData.idle(T);
    const u = ease(seg(T, 30.71, 32.43)); look(sh.camera, lerp(3, 1, u), 6, lerp(14, 11, u), 0, 6, -2, shake(T, 31.14, .12, .3), T); sh.focus(0, 0, -2);
    return { popups: P(T, 30.86, 'THE MAYOR!', '#ffffff', .13, true, .85).concat(P(T, 31.71, 'NEW WORD!', '#ffd23a', .13, true)), punch: T > 31.7 ? 31.71 : 30.86 };
  } };
});
// 24 …before the clock strikes one
S(32.43, 33.93, () => {
  const { sh, scene, ct } = town({});
  return { ...sh, update(T) {
    ct.userData.cf.userData.set(12, lerp(1, 5, seg(T, 32.43, 33.93)));
    const u = ease(seg(T, 32.43, 33.93)); look(sh.camera, lerp(-6, -2, u), lerp(24, 27, u), lerp(-26, -38, u), 0, 27.5, -55, 0, T); sh.focus(0, 20, -55);
    return { popups: P(T, 32.71, 'BEFORE 1:00!', '#ff2d55', .13, true), punch: 32.71, vignette: .3 };
  } };
});
// 25 …or they stay forever! – dinos everywhere
S(33.93, 34.93, () => {
  const { sh, scene } = town({}); const ds = [['rex', -6, -14, 1.6], ['tri', 6, -4, 1.0], ['steg', -6, 6, .9], ['baby', 4, 12, .5]].map(([k, x, z, s]) => { const d = dino(scene, k, { s }); d.position.set(x, 0, z); d.rotation.y = x < 0 ? .6 : -2.4 + Math.PI; return d; }); const pt = dino(scene, 'ptero', { s: 2 });
  return { ...sh, update(T) {
    ds.forEach((d, i) => { d.userData.roar(.5 + Math.sin(T * 6 + i) * .4); d.userData.idle(T); }); pt.position.set(-10 + (T - 33.93) * 12, 24, -20); pt.userData.flap(T);
    look(sh.camera, 0, 16, 34, 0, 8, -6, shake(T, 34.29, .3, .4), T); sh.focus(0, 0, -4);
    return { popups: P(T, 34.29, 'FOREVER?!', '#7dff6a', .13, true), punch: 34.29 };
  } };
});
// 26-28 Noah runs – triceratops chase through the market
function marketSet(scene) { [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) stall(scene, s * 10, 30 - i * 14, i + (s > 0 ? 3 : 0), s > 0 ? -HALF : HALF); }); }
S(34.93, 35.9, () => {
  const { sh, scene } = town({}); const c = noah('shock'); scene.add(c.g);
  return { ...sh, update(T) {
    const t = T - 34.93; c.g.position.set(0, 0, t * 9); c.g.rotation.y = 0; runPose(c, T * 16, 1);
    look(sh.camera, 1.5, 4.2, c.g.position.z + 9, 0, 3.6, c.g.position.z, .1, T); sh.focus(0, 0, c.g.position.z);
    return { popups: P(T, 35.57, 'RUN, NOAH!', '#ffd23a', .13, true), punch: 35.57, speed: .5 };
  } };
});
S(35.9, 37.07, () => {
  const { sh, scene } = town({ tower: false }); marketSet(scene); const c = noah('shock'); scene.add(c.g); const tr = dino(scene, 'tri', { s: 1.3 }); tr.rotation.y = HALF; const fr = debris(scene, 16, [0xe8322c, 0xffa040, 0xf2e030, 0x3fae6a]);
  return { ...sh, update(T) {
    const t = T - 35.9; const z = 10 - t * 14; c.g.position.set(0, 0, z - 8); c.g.rotation.y = Math.PI; runPose(c, T * 18, 1); tr.position.set(0, 0, z + 6); tr.rotation.y = HALF; tr.userData.walk(T, 1, 10); tr.userData.roar(.4); fr(t - .3, V(-6, 3, z + 4));
    look(sh.camera, 5, 9, z - 22, 0, 4, z, .15, T); sh.focus(0, 0, z);
    return { popups: P(T, 35.96, 'TRICERATOPS!', '#ff7f50', .13, true), punch: 35.96, speed: .6 };
  } };
});
S(37.07, 38.1, () => {
  const { sh, scene } = town({ tower: false }); marketSet(scene); const c = noah('shock'); scene.add(c.g); const tr = dino(scene, 'tri', { s: 1.3 }); const fr = debris(scene, 20, [0xe8322c, 0xffa040, 0xf2e030, 0x3fae6a]);
  return { ...sh, update(T) {
    const t = T - 37.07; const z = -4 - t * 14; c.g.position.set(0, Math.max(0, Math.sin(clamp(t / .5) * Math.PI) * 2.5), z - 7); c.g.rotation.y = Math.PI; runPose(c, T * 18, 1); tr.position.set(-2 + t * 3, 0, z + 3); tr.rotation.y = HALF + .2; tr.userData.walk(T, 1, 10); tr.userData.roar(.5); fr(t - .2, V(-4 + t * 3, 3, z));
    look(sh.camera, -5, 5, z - 17, 0, 4, z - 4, .15, T); sh.focus(0, 0, z);
    return { popups: P(T, 37.43, 'MARKET CHASE!', '#ffd23a', .13, true), punch: 37.43, speed: .6 };
  } };
});
// 29/30 jumps on a pterodactyl, flies over the rooftops
S(38.1, 39.18, () => {
  const { sh, scene } = town({ tower: false }); marketSet(scene); const c = noah('determined'); scene.add(c.g); const pt = dino(scene, 'ptero', { s: 2.6 });
  return { ...sh, update(T) {
    const t = T - 38.1; const k = easeOut(seg(T, 38.2, 38.8)); pt.position.set(0, lerp(14, 9, seg(T, 38.1, 38.6)) + k * 4, -30 - t * 4); pt.rotation.y = HALF; pt.userData.flap(T, 1, 8); c.g.rotation.y = Math.PI; c.g.position.set(0, lerp(0, pt.position.y + 2.4, k), lerp(-26, pt.position.z, k)); if (k < 1) { resetPose(c); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.legL.rotation.x = .8; } else { resetPose(c); c.hips.position.y = 1.4; c.legL.rotation.x = c.legR.rotation.x = -HALF; c.armL.rotation.z = -2.4; }
    look(sh.camera, 20, 14, -12, 0, 12, -30, 0, T); sh.focus(0, 0, -30);
    return { popups: P(T, 38.18, 'JUMP!', '#ffffff', .13, true, .4).concat(P(T, 38.57, 'PTERODACTYL!', '#4fc3ff', .13, true)), punch: T > 38.5 ? 38.57 : 38.18 };
  } };
});
S(39.18, 40.74, () => {
  const { sh, scene, ct } = town({}); const pt = dino(scene, 'ptero', { s: 2.6 }); const c = noah('grin'); seat(pt, c);
  return { ...sh, update(T) {
    const t = T - 39.18; pt.position.set(Math.sin(t * 2) * 3, 22 + t * 2, 40 - t * 22); pt.rotation.set(0, HALF, Math.sin(t * 2) * .2); pt.userData.flap(T, 1, 7); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3;
    look(sh.camera, pt.position.x + 18, pt.position.y + 10, pt.position.z + 20, pt.position.x, pt.position.y + 2, pt.position.z - 2, 0, T); sh.focus(0, 10, pt.position.z);
    return { popups: P(T, 39.89, 'OVER THE ROOFS!', '#ffd23a', .13, true), punch: 39.89, speed: .6 };
  } };
});
// 31/32 T-rex roars and bites the clock tower
S(40.74, 41.93, () => {
  const { sh, scene, ct } = town({}); const rx = dino(scene, 'rex', { s: 2.6 }); rx.position.set(-14, 0, -48); rx.rotation.y = .2;
  return { ...sh, update(T) {
    rx.userData.roar(easeOut(seg(T, 40.8, 41.2))); rx.userData.armsUp(.5); rx.userData.idle(T); ct.userData.cf.userData.set(12, 30);
    look(sh.camera, 18, 22, 12, -10, 22, -48, shake(T, 41.36, .5, .5), T); sh.focus(-10, 10, -48);
    return { popups: P(T, 41.36, 'ROAAAR!', '#7dff6a', .13, true), punch: 41.36 };
  } };
});
S(41.93, 43.14, () => {
  const { sh, scene, ct } = town({}); const rx = dino(scene, 'rex', { s: 3.2 }); rx.position.set(-24, 0, -56); rx.rotation.y = 0; const db = debris(scene, 24);
  return { ...sh, update(T) {
    const bite = T > 42.35; rx.userData.roar(bite ? .1 : .8); rx.userData.head.rotation.z = bite ? -.2 : .3; ct.userData.bite.visible = bite; db(T - 42.35, V(-5, 29, -58));
    look(sh.camera, 16, 30, 8, -8, 28, -56, shake(T, 42.35, .7, .5), T); sh.focus(0, 20, -55);
    return { popups: P(T, 42.14, 'CHOMP!', '#ff2d55', .13, true), punch: 42.35 };
  } };
});
// 33 CTA 2 – follow, orbit around Noah on the pterodactyl
S(43.14, 45.43, () => {
  const { sh, scene, ct } = town({}); const pt = dino(scene, 'ptero', { s: 2.6 }); const c = noah('grin'); seat(pt, c);
  return { ...sh, update(T) {
    pt.position.set(0, 40, -20); pt.rotation.set(0, HALF + .4, 0); pt.userData.flap(T, .8, 6); c.armR.rotation.z = 2.6 + Math.sin(T * 8) * .4; c.head.rotation.y = -.4;
    const a = lerp(.5, 1.4, ease(seg(T, 43.14, 45.43))); look(sh.camera, Math.cos(a) * 16, 47, -20 + Math.sin(a) * 16, 0, 43.5, -20, 0, T); sh.focus(0, 30, -20);
    return { popups: P(T, 43.14, 'FOLLOW!', '#ff2d55', .13, true, .6), punch: 43.14, cta: { kind: 'follow', t0: 43.2, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' } };
  } };
});
// 34/35 Noah lands on the clock – 12:59!
S(45.43, 46.86, () => {
  const { sh, scene, ct } = town({}); const pt = dino(scene, 'ptero', { s: 2.6 }); const c = noah('determined'); scene.add(c.g); ct.userData.cf.userData.set(12, 59); ct.userData.bite.visible = true;
  return { ...sh, update(T) {
    const k = ease(seg(T, 45.43, 46.3)); c.g.position.set(lerp(8, 0, k), lerp(36, 32, k) + Math.sin(k * Math.PI) * 3, lerp(-30, -54, k)); c.g.rotation.y = 0; if (k < 1) { resetPose(c); c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; } else { idlePose(c, T); c.hips.position.y = 2 - shake(T, 46.3, .4, .3); } pt.position.set(14 + (T - 45.43) * 8, 40, -36); pt.rotation.y = 0; pt.userData.flap(T);
    look(sh.camera, 5, 34, -28, c.g.position.x * .5, 35, -55, shake(T, 46.3, .3, .3), T); sh.focus(0, 25, -55);
    return { popups: P(T, 46.04, 'LANDED!', '#ffffff', .13, true), punch: 46.3 };
  } };
});
S(46.86, 48.02, () => {
  const { sh, scene, ct } = town({}); const c = noah('shock'); scene.add(c.g); ct.userData.bite.visible = true;
  return { ...sh, update(T) {
    ct.userData.cf.userData.set(12, 59 + seg(T, 47.6, 47.7) * .3); c.g.position.set(-2.5, 32, -54); idlePose(c, T); c.head.rotation.x = .5; c.head.rotation.y = .4;
    look(sh.camera, 1, 29, -44, 0, 28.5, -55, shake(T, 47.11, .1, .3), T); sh.focus(0, 25, -55);
    return { popups: P(T, 47.11, '12:59!', '#ff2d55', .13, true), punch: 47.11, vignette: .3 };
  } };
});
// 36 He opens his mouth to say "goodbye"…
S(48.02, 50.13, () => {
  const { sh, scene, ct } = town({}); const c = noah('determined'); scene.add(c.g); ct.userData.cf.userData.set(12, 59); ct.userData.bite.visible = true;
  return { ...sh, update(T) {
    c.g.position.set(0, 32, -54); c.g.rotation.y = 0; idlePose(c, T, .2); c.armL.rotation.z = -.8; c.armR.rotation.x = -1.0; if (T > 49.2) c.setFace('shock');
    const u = ease(seg(T, 48.02, 50.13)); look(sh.camera, lerp(2, .5, u), lerp(35.5, 35.1, u), lerp(-42, -46, u), 0, 35, -54, 0, T); sh.focus(0, 25, -55);
    return { popups: P(T, 49.26, '"GOOD–"', '#ffffff', .13, true), punch: 49.26, vignette: .4 };
  } };
});
// 37/38 …but the dinosaurs raise their tiny arms – they are voting!
function dinoCrowd(scene) { return [['rex', -8, -30, 2.0, .5], ['steg', 9, -26, 1.3, -2.6], ['tri', -10, -12, 1.2, .7], ['baby', 3, -14, .7, -2.2], ['rex', 10, -10, 1.0, -2.4]].map(([k, x, z, s, ry]) => { const d = dino(scene, k, { s }); d.position.set(x, 0, z); d.rotation.y = ry; return d; }); }
S(50.13, 51.79, () => {
  const { sh, scene } = town({}); const ds = dinoCrowd(scene);
  return { ...sh, update(T) {
    ds.forEach((d, i) => { d.userData.idle(T); d.userData.armsUp(easeOut(seg(T, 50.6 + i * .12, 51.1 + i * .12))); d.userData.head.rotation.z = .25; });
    const u = ease(seg(T, 50.13, 51.79)); look(sh.camera, lerp(16, 10, u), lerp(16, 11, u), lerp(16, 8, u), 0, 7, -18, 0, T); sh.focus(0, 0, -20);
    return { popups: P(T, 50.46, 'THE DINOSAURS...', '#7dff6a', .13, true), punch: 50.46 };
  } };
});
S(51.79, 53.55, () => {
  const { sh, scene } = town({}); const r = dino(scene, 'rex', { s: 1.1 }); r.position.set(0, 0, 0); r.rotation.y = -HALF + .3; const b = dino(scene, 'baby', { s: .6 }); b.position.set(6, 0, 4); b.rotation.y = -HALF - .3; const sg = sign('VOTE: STAY!', 5, 1.4, '#ffffff', '#d6332f'); scene.add(sg);
  return { ...sh, update(T) {
    [r, b].forEach((d, i) => { d.userData.idle(T); d.userData.armsUp(.9 + Math.sin(T * 8 + i) * .1); d.userData.head.rotation.z = .2; }); sg.position.set(5, 6 + Math.sin(T * 6) * .2, 6);
    look(sh.camera, lerp(5, 3, seg(T, 51.79, 53.55)), 9, 18, 2, 8, 0, shake(T, 52.71, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 51.79, 'TINY ARMS UP!', '#ffffff', .13, true, .9).concat(P(T, 52.71, 'VOTING!', '#ffd23a', .13, true)), punch: T > 52.6 ? 52.71 : 51.79 };
  } };
});
// 39 They want to stay… – puppy eyes
S(53.55, 54.71, () => {
  const { sh, scene } = town({}); const r = dino(scene, 'rex', { s: 1.1 }); r.rotation.y = -HALF;
  return { ...sh, update(T) {
    r.userData.idle(T); r.userData.puppy(seg(T, 53.6, 54.1)); r.userData.head.rotation.z = -.1; r.userData.armsUp(.35);
    look(sh.camera, .5 + (T - 53.55) * .5, 10.6, 15, 0, 10, 4.4, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 53.64, 'PLEASE?', '#ff8fab', .13, true), punch: 53.64, vignette: .4 };
  } };
});
// 40/41 Noah smiles and shouts "TEACHERS!"
S(54.71, 56.5, () => {
  const { sh, scene, ct } = town({}); const c = noah('happy'); scene.add(c.g); ct.userData.cf.userData.set(12, 59); ct.userData.bite.visible = true;
  return { ...sh, update(T) {
    c.g.position.set(0, 32, -54); idlePose(c, T); if (T > 55.25) c.setFace('grin');
    const u = ease(seg(T, 54.71, 56.5)); look(sh.camera, lerp(-3, -1, u), 35.5, lerp(-44, -46.5, u), 0, 35.2, -54, 0, T); sh.focus(0, 25, -55);
    return { popups: P(T, 55.25, 'NOAH SMILES...', '#ffd23a', .13, true), punch: 55.25 };
  } };
});
S(56.5, 57.17, () => {
  const { sh, scene, ct } = town({}); const c = noah('grin'); scene.add(c.g); const w = new THREE.Group(); const sp = sparkles(scene, 60); ct.userData.cf.userData.set(1, 0); ct.userData.bite.visible = true;
  return { ...sh, update(T) {
    c.g.position.set(0, 32, -54); cheerPose(c, T); const k = easeOut(seg(T, 56.5, 57.0)); w.position.set(0, 38 + k * 3, -52); w.scale.setScalar(.3 + k * .7); w.lookAt(sh.camera.position); sp(T, V(0, 38, -52), 6);
    look(sh.camera, 0, 37, -36, 0, 36, -54, shake(T, 56.5, .4, .4), T); sh.focus(0, 25, -55);
    return { popups: P(T, 56.5, '"TEACHERS!"', '#ffd23a', .13, true), punch: 56.5, flash: T < 56.65 ? .6 : 0, flashColor: '255,240,160' };
  } };
});
// 42-44 next morning: T-rex teaches math, stegosaurus teaches art
S(57.17, 58.71, () => {
  const { sh, scene } = town({ night: false }); const kids = [0, 1, 2, 3].map(i => { const k = townie('happy', i + 4); k.g.scale.setScalar(.7); scene.add(k.g); return k; }); const r = dino(scene, 'rex', { s: .9 }); const bag = box(scene, 1.4, 1.6, .6, 0xd6332f, 0, 0, 0, .2);
  return { ...sh, update(T) {
    kids.forEach((k, i) => { k.g.position.set(-4 + i * 2.6, 0, 6 - (T - 57.17) * 4); k.g.rotation.y = Math.PI; runPose(k, T * 10 + i, .6); }); r.position.set(6, 0, -6 - (T - 57.17) * 3); r.rotation.y = Math.PI * .5 + HALF; r.userData.walk(T, .6, 6); bag.visible = false;
    look(sh.camera, lerp(-10, -6, seg(T, 57.17, 58.71)), 16, 22, 0, 6, -10, 0, T); sh.focus(0, 0, -5);
    return { popups: P(T, 57.32, 'NEXT MORNING...', '#ffffff', .13, true), punch: 57.32 };
  } };
});
S(58.71, 59.86, () => {
  const { sh, scene } = classroom(); const r = dino(scene, 'rex', { s: .75 }); r.position.set(-10, 0, -12); r.rotation.y = .4; const gl = box(r.userData.head, 1.8, .5, 2.8, 0x111111, .7, 1.4, 0, .05); gl.scale.set(.2, 1, 1); const ch = box(scene, .2, .2, 1.2, 0xffffff, 0, 0, 0, .05);
  return { ...sh, update(T) {
    r.userData.idle(T); r.userData.armsUp(.45 + Math.sin(T * 7) * .08); r.userData.roar(Math.max(0, Math.sin(T * 5)) * .3);
    look(sh.camera, lerp(4, 2, seg(T, 58.71, 59.86)), 8, 8, -6, 7, -14, 0, T); sh.focus(-6, 0, -10);
    return { popups: P(T, 58.71, 'MATH TEACHER!', '#ffd23a', .13, true), punch: 58.71 };
  } };
});
S(59.86, 60.79, () => {
  const { sh, scene } = classroom(); const st = dino(scene, 'steg', { s: .8 }); st.position.set(8, 0, -6); st.rotation.y = -.3; const br = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 2.4, 6), M(0x8a5a35)); br.rotation.z = HALF; br.position.set(2.2, -.4, .6); st.userData.jaw.add(br);
  return { ...sh, update(T) {
    st.userData.idle(T); st.userData.head.rotation.y = Math.sin(T * 6) * .3; st.userData.head.rotation.z = .2;
    look(sh.camera, 2, 7, 8, 10, 5, -7, 0, T); sh.focus(8, 0, -6);
    return { popups: P(T, 60.21, 'ART TEACHER!', '#ff8fab', .13, true), punch: 60.21 };
  } };
});
// 45 question + end card – everybody waves in the classroom
S(60.79, TOTAL, () => {
  const { sh, scene } = classroom(); const c = noah('grin'); scene.add(c.g); const r = dino(scene, 'rex', { s: .75 }); r.position.set(-8, 0, -10); r.rotation.y = .9; const st = dino(scene, 'steg', { s: .7 }); st.position.set(8, 0, -8); st.rotation.y = -2.4 + Math.PI; const kids = [0, 1, 2].map(i => { const k = townie('grin', i + 1); k.g.scale.setScalar(.75); k.g.position.set(-5 + i * 5, 0, 2); scene.add(k.g); return k; });
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 4); cheerPose(c, T); kids.forEach((k, i) => { cheerPose(k, T + i * .3); }); r.userData.idle(T); r.userData.armsUp(.8 + Math.sin(T * 8) * .15); st.userData.idle(T); st.userData.armsUp(.6 + Math.sin(T * 6) * .2);
    const u = ease(seg(T, 60.79, 64)); look(sh.camera, lerp(3, 0, u), lerp(7, 9, u), lerp(20, 24, u), 0, 6, -4, 0, T); sh.focus(0, 0, -2);
    const end = T > 63.6;
    return { popups: end ? [] : P(T, 60.82, 'WHAT WORD', '#ffffff', .13, true, 1.5).concat(P(T, 62.0, 'WOULD YOU SAY?', '#ffd23a', .13, true)), punch: T > 61.9 ? 62.0 : 60.82, endcard: end ? T - 63.6 : undefined };
  } };
});
