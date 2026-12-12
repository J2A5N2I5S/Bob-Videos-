// RC36 – In a town where you swap voices with the last person you high-five (shy Rosa high-fives opera star Bella Grande before the school talent show; her opera voice wrecks the hall while Bella squeaks live on TV; scooter race to the TV studio, high-five back – twist: Bella's squeaky song is #1 in the world and she runs off to keep it). Timed to rc36/words.json (voice atempo 1.2)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, dustSystem, room } from '../kit.js';

export const TOTAL = 68.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- characters ----------
function rosa(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0xffd23a, pants: 0x23314d, dress: 0xff5fa2, hair: 'long', hairColor: 0x161010, shoes: 0xff5fa2, face: f }); box(c.head, .9, .45, .3, 0xff2d55, .45, 1.65, .2, .12); c.g.scale.setScalar(.85); return c; }
function bella(f = 'happy') { const c = makeChar({ skin: SKINS.pale, shirt: 0x8e44ad, sleeve: 0x8e44ad, pants: 0x6a1b9a, dress: 0x6a1b9a, hair: 'bun', hairColor: 0xf2c26b, shoes: 0x111111, face: f }); box(c.hips, 2.9, 2.4, 1.9, 0x6a1b9a, 0, -1.05, 0, .35); box(c.hips, 1.6, .25, .2, 0xffffff, 0, 1.95, .55, .08); [-.4, 0, .4].forEach((x, i) => box(c.head, .25, i === 1 ? .55 : .35, .25, 0xffd23a, x, 1.6 + (i === 1 ? .1 : 0), .45, .05)); c.g.scale.setScalar(1.2); return c; }
function judge(i) { return makeChar({ skin: [SKINS.light, SKINS.dark, SKINS.tan][i], shirt: [0x23314d, 0xe94b3c, 0x16a085][i], pants: 0x2b2b2b, hair: ['bald', 'curly', 'side'][i], hairColor: [0, 0x111111, 0x8a4b20][i], glasses: i !== 1, mustache: i === 0, tie: i === 0 ? 0xffd23a : undefined, face: 'neutral' }); }
function sit(c, T = 0) { resetPose(c); c.hips.position.y = 2.0; c.legL.rotation.x = -1.45; c.legR.rotation.x = -1.45; c.head.rotation.y = Math.sin(T * .8) * .1; }
function hi5(c, k = 1) { c.armR.rotation.x = lerp(0, -2.85, k); c.armR.rotation.z = lerp(0, .25, k); }
function dog() {
  const g = new THREE.Group(); const col = 0xc98b4a;
  box(g, 2.4, 1.2, 1.1, col, 0, 1.6, 0, .25); const head = new THREE.Group(); head.position.set(1.4, 2.4, 0); g.add(head); box(head, 1.1, 1.1, 1.1, col, 0, 0, 0, .25); box(head, .5, .4, .6, 0x2b2b2b, .6, -.1, 0, .1);
  box(head, .25, .6, .5, 0x6b3f20, -.2, .6, .45, .08); box(head, .25, .6, .5, 0x6b3f20, -.2, .6, -.45, .08);
  [.3, -.3].forEach(z => { const e = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), M(0x111111)); e.position.set(.56, .2, z); head.add(e); });
  const legs = [[.8, .35], [.8, -.35], [-.8, .35], [-.8, -.35]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 1.2, z); g.add(p); box(p, .35, 1.1, .35, col, 0, -.55, 0, .08); return p; });
  const tail = box(g, .25, .9, .25, col, -1.3, 2.3, 0, .08); tail.rotation.z = .7;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData = { tail, legs, head }; return g;
}

// ---------- effects ----------
function bubble(text, bg = '#ffffff', fg = '#1a1a1a', w = 4.4, h = 2) { const s = sign(text, w, h, bg, fg, { border: fg }); return s; }
function billboard(o, cam) { o.quaternion.copy(cam.quaternion); }
function waves(scene, n = 6, col = 0x7fd8ff) {
  const rs = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(1, 1.4, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, side: THREE.DoubleSide, depthWrite: false })); scene.add(m); rs.push(m); }
  return (T, pos, dir, cam, k = 1, spd = 1.6, len = 12, grow = 10) => rs.forEach((m, i) => { const u = (T * spd + i / n) % 1; m.visible = k > 0; m.position.copy(pos).addScaledVector(dir, u * len); m.scale.setScalar(1 + u * grow); m.material.opacity = (1 - u) * k; m.quaternion.copy(cam.quaternion); });
}
function glass(scene, panes) {
  const r = rng(7); const gm = new THREE.MeshStandardMaterial({ color: 0xbfe9ff, transparent: true, opacity: .55, roughness: .1, emissive: 0x6fb8ff, emissiveIntensity: .25 });
  const all = panes.map(p => { const pane = new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, .2), gm); pane.position.set(p.x, p.y, p.z); pane.rotation.y = p.ry ?? 0; scene.add(pane); const fr = box(scene, p.w + .6, p.h + .6, .1, 0xffffff, p.x, p.y, p.z, .02); fr.rotation.y = p.ry ?? 0; fr.translateZ(-.15);
    const n = V(Math.sin(p.ry ?? 0), 0, Math.cos(p.ry ?? 0)); const sh = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.4 + r() * .9, .4 + r() * 1.1, .12), gm); m.visible = false; scene.add(m); const off = V((r() - .5) * p.w, (r() - .5) * p.h, 0).applyAxisAngle(V(0, 1, 0), p.ry ?? 0); sh.push({ m, o: V(p.x, p.y, p.z).add(off), v: n.clone().multiplyScalar(6 + r() * 10).add(V((r() - .5) * 6, 2 + r() * 6, (r() - .5) * 6)), s: V(r() * 9, r() * 9, r() * 9) }); }
    return { pane, sh }; });
  return (t) => all.forEach(({ pane, sh }) => { pane.visible = t < 0; sh.forEach(({ m, o, v, s }) => { m.visible = t >= 0 && t < 2.5; if (!m.visible) return; m.position.set(o.x + v.x * t, Math.max(.1, o.y + v.y * t - 12 * t * t), o.z + v.z * t); m.rotation.set(s.x * t, s.y * t, s.z * t); }); });
}
function sparks(scene, n = 40, col = [0xfff3a0, 0xffd23a, 0xffffff]) {
  const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.25, .25, .25), new THREE.MeshStandardMaterial({ color: col[i % col.length], emissive: col[i % col.length], emissiveIntensity: 1.5 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 14, (r() - .3) * 8, (r() - .5) * 14) }); }
  return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.4; if (!m.visible) return; m.position.set(o.x + v.x * t, o.y + v.y * t - 14 * t * t, o.z + v.z * t); });
}
function burst(scene, col = 0xffd23a) {
  const g = new THREE.Group(); scene.add(g); const rays = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.35, 1.8, .2), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.2 })); g.add(m); rays.push({ m, a: i / 12 * Math.PI * 2 }); }
  return (t, pos, cam, size = 1) => { g.visible = t > 0 && t < .7; if (!g.visible) return; g.position.copy(pos); g.quaternion.copy(cam.quaternion); const k = easeOut(t / .7); rays.forEach(({ m, a }) => { const d = (1 + k * 4) * size; m.position.set(Math.cos(a) * d, Math.sin(a) * d, 0); m.rotation.z = a - HALF; m.scale.setScalar(size * (1 - k * .6)); }); };
}
// two speech bubbles that swap owners at time ts
function swapBubbles(scene, ta, ca, tb, cb) {
  const a = bubble(ta, ca, '#1a1a1a'), b = bubble(tb, cb, '#1a1a1a'); scene.add(a); scene.add(b);
  return (T, ts, pa, pb, cam) => { const u = easeOut(seg(T, ts, ts + .6)); const arc = Math.sin(u * Math.PI) * 3; a.position.lerpVectors(pa, pb, u).add(V(0, arc, 0)); b.position.lerpVectors(pb, pa, u).add(V(0, arc, 0)); a.rotation.z = Math.sin(T * 6) * .06; billboard(a, cam); billboard(b, cam); a.scale.setScalar(1 + Math.sin(u * Math.PI) * .3); b.scale.setScalar(1 + Math.sin(u * Math.PI) * .3); };
}
function scooter(parent) { const g = new THREE.Group(); parent.add(g); box(g, 3.4, .3, 1.1, 0x3dd16b, 0, .55, 0, .1); const ws = [-1.4, 1.5].map(x => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .4, 16), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(x, .45, 0); g.add(w); return w; }); const pole = box(g, .25, 4.2, .25, 0xd8dde3, 1.5, 2.6, 0, .05); box(g, .25, .25, 2.4, 0x222222, 1.5, 4.7, 0, .05); g.userData.ws = ws; return g; }
function ride(c, T) { resetPose(c); c.armL.rotation.x = -1.25; c.armR.rotation.x = -1.25; c.legL.rotation.x = -.15; c.legR.rotation.x = .25; c.hips.rotation.x = .15; c.hips.position.y = 2 + Math.sin(T * 9) * .05; }
function fountain(scene, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.4, 1.4, 28), M(0xd8d2c4)); b.position.y = .7; b.castShadow = b.receiveShadow = true; g.add(b); const w = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, .2, 28), M(0x3ec6ff, { roughness: .1 })); w.position.y = 1.35; g.add(w); const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, .9, 4, 12), M(0xd8d2c4)); c.position.y = 3; g.add(c); const jet = new THREE.Mesh(new THREE.ConeGeometry(1.6, 4, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xbfe9ff, transparent: true, opacity: .6 })); jet.position.y = 6.5; jet.rotation.x = Math.PI; g.add(jet); return g; }
function tvTex(squeak = true) {
  return canvasTex(512, 288, g => { const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, '#3a1a6b'); gr.addColorStop(1, '#ff4f9a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 288);
    g.fillStyle = '#ffffff33'; g.beginPath(); g.ellipse(256, 270, 200, 40, 0, 0, 7); g.fill();
    g.fillStyle = '#6a1b9a'; g.fillRect(206, 150, 100, 120); g.fillStyle = '#8e44ad'; g.fillRect(216, 120, 80, 60); g.fillStyle = '#fbe3c9'; g.fillRect(226, 62, 60, 58); g.fillStyle = '#f2c26b'; g.fillRect(222, 50, 68, 18); g.fillRect(240, 34, 32, 20);
    g.fillStyle = '#111'; g.fillRect(240, 82, 8, 10); g.fillRect(264, 82, 8, 10); g.fillStyle = '#7a1f1f'; g.fillRect(250, 100, 12, 10);
    g.fillStyle = '#ff2d2d'; g.fillRect(16, 16, 96, 40); g.fillStyle = '#fff'; g.font = `700 30px ${FONT}`; g.fillText('LIVE', 30, 47);
    g.fillStyle = '#000a'; g.fillRect(0, 248, 512, 40); g.fillStyle = '#ffd23a'; g.font = `700 24px ${FONT}`; g.fillText('BELLA GRANDE • GALA CONCERT', 90, 276);
    if (squeak) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(368, 76, 62, 34, 0, 0, 7); g.fill(); g.fillStyle = '#ff2d55'; g.font = `700 34px ${FONT}`; g.fillText('eep!', 334, 88); } });
}
function screen(scene, x, y, z, w, h, tex, ry = 0) { const fr = box(scene, w + .8, h + .8, .5, 0x111111, x, y, z, .1); fr.rotation.y = ry; const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); s.position.set(x, y, z); s.rotation.y = ry; s.translateZ(.3); scene.add(s); return s; }
function tvCam(scene, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); [-1, 0, 1].forEach(i => { const l = box(g, .2, 4.5, .2, 0x333333, i * .8, 2, i === 0 ? -.8 : .4, .03); l.rotation.z = i * .2; }); box(g, 1.8, 1.6, 3, 0x2b2b2b, 0, 4.6, 0, .15); const lens = new THREE.Mesh(new THREE.CylinderGeometry(.6, .7, 1, 16), M(0x111111)); lens.rotation.x = HALF; lens.position.set(0, 4.6, 2); g.add(lens); box(g, .5, .3, .1, M(0xff2020, { emissive: 0xff0000, emissiveIntensity: 2 }), .5, 5.5, 1.5, .02); return g; }
function goldDisc(parent) { const d = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .15, 28), M(0xffd23a, { metalness: .7, roughness: .25, emissive: 0x7a5a00, emissiveIntensity: .4 })); d.rotation.x = HALF; parent.add(d); return d; }

// ---------- environments ----------
function city(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.grass ?? 0x7cc66a, 1400); patch(scene, 0, 0, 1400, 15, 0x5a5f6a); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  patch(scene, 0, -10, 1400, 5, 0xc9c3b6, .03); patch(scene, 0, 10, 1400, 5, 0xc9c3b6, .03);
  const seed = o.seed ?? 0;
  for (let i = 0; i < 48; i++) if (!(o.gap && Math.abs(-300 + i * 12.5 - (o.gapX ?? 0)) < (o.gapW ?? 14))) building(scene, -300 + i * 12.5, -19, 11.5, (o.tall ?? 11) + ((i * 7 + seed) % 12), 10, COLS[(i + seed) % COLS.length]);
  if (o.front) for (let i = 0; i < 48; i++) building(scene, -300 + i * 12.5, 21, 11.5, 11 + ((i * 5 + seed) % 10), 10, COLS[(i + 3 + seed) % COLS.length]);
  for (let x = -180; x < 180; x += 24) { tree(scene, x + 6, -12.5, 0x5bbf4a, .8); lamp(scene, x + 18, -11); }
  let crowd = () => {};
  if (o.crowd) { const r = rng(seed + 9); const cs = []; for (let i = 0; i < o.crowd; i++) { const c = randomChar(pick(['happy', 'grin', 'shock'])); c.g.position.set((o.cx0 ?? -40) + i * ((o.cx1 ?? 40) - (o.cx0 ?? -40)) / o.crowd + r() * 2, 0, (o.cz ?? -9.5) - r() * 2); c.g.rotation.y = (o.cry ?? 0) + r() * .4 - .2; scene.add(c.g); cs.push({ c, ph: r() * 6 }); } crowd = (T, mode = 0) => cs.forEach(({ c, ph }) => { if (mode === 3) { runPose(c, T * 12 + ph); c.setFace('shock'); } else if (mode === 2) { idlePose(c, T + ph, .3); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.setFace('shock'); } else if (mode === 1) { cheerPose(c, T + ph); c.setFace('grin'); } else if (mode === 4) { cheerPose(c, T * .6 + ph); c.hips.rotation.y = Math.sin(T * 6 + ph) * .5; c.setFace('happy'); } else idlePose(c, T + ph, .5); }); }
  return { sh, scene, crowd };
}
// school auditorium: stage at z=-24 (top y=3), audience facing the stage, judges table, side windows, ceiling lamps
function hall(o = {}) {
  const sh = makeShell({ sky: 0x241a3a, fog: null, sun: o.sun ?? 1.3, hemi: o.hemi ?? 1.0, shadowSize: 40 }); const { scene } = sh;
  room(scene, 64, 64, 24, o.wall ?? 0x6f5bd0, M(0xb5835a));
  box(scene, 44, 3, 16, 0x8a5a35, 0, 1.5, -24, .1); box(scene, 44, .3, .4, 0xffd23a, 0, 3, -16, .02);
  [-1, 1].forEach(s => box(scene, 9, 21, 1.2, 0xc0392b, s * 21.5, 13.5, -25, .2)); box(scene, 52, 4, 1.4, 0xa93226, 0, 22, -25, .2);
  const bn = sign('TALENT SHOW', 22, 3.6, '#ffd23a', '#d6332f'); bn.position.set(0, 17, -31.6); scene.add(bn);
  const stars = [-14, 14].map(x => { const s = sign('!', 3, 3, '#ff5fa2', '#ffffff'); s.position.set(x, 17, -31.6); scene.add(s); return s; });
  const panes = []; [-14, -2, 10].forEach(z => { panes.push({ x: -31.7, y: 12, z, w: 6, h: 8, ry: HALF }); panes.push({ x: 31.7, y: 12, z, w: 6, h: 8, ry: -HALF }); });
  const gl = glass(scene, panes);
  const bulbs = []; for (let i = 0; i < 6; i++) { const x = -15 + i * 6; box(scene, .15, 2, .15, 0x222222, x, 23, -8, .02); const b = new THREE.Mesh(new THREE.SphereGeometry(.8, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2cc, emissiveIntensity: 1.2 })); b.position.set(x, 21.6, -8); scene.add(b); bulbs.push(b); }
  const sp = sparks(scene, 60);
  const lt = new THREE.PointLight(0xfff0d0, 500, 80); lt.position.set(0, 20, -4); scene.add(lt);
  const spot = new THREE.SpotLight(0xffffff, 0, 80, .3, .5, 1); spot.position.set(0, 22, -2); spot.target.position.set(0, 3, -20); scene.add(spot); scene.add(spot.target);
  // audience
  const aud = []; const r = rng(o.seed ?? 3);
  if (o.audience !== false) for (let row = 0; row < 4; row++) { box(scene, 34, 1.6, 2.2, 0xc0392b, 0, .8, 2 + row * 5, .1); box(scene, 34, 2.6, .5, 0xa93226, 0, 2.6, 3.2 + row * 5, .1); for (let i = 0; i < 8; i++) { const c = randomChar(pick(['happy', 'grin', 'neutral'])); c.g.position.set(-14 + i * 4 + (r() - .5), .2, 2 + row * 5); c.g.rotation.y = Math.PI; scene.add(c.g); aud.push({ c, ph: r() * 6 }); } }
  // judges table
  const jt = box(scene, 16, 3, 2.4, 0x23314d, 0, 1.5, -9, .1); const js = sign('JUDGES', 8, 1.6, '#ffd23a', '#23314d'); js.position.set(0, 2, -10.3); js.rotation.y = Math.PI; scene.add(js);
  const judges = [0, 1, 2].map(i => { const c = judge(i); c.g.position.set(-5 + i * 5, 0, -7); c.g.rotation.y = Math.PI; scene.add(c.g); box(scene, 2.4, 1.8, 2.4, 0x111111, -5 + i * 5, .9, -6.6, .1); return c; });
  const audience = (T, mode = 0) => aud.forEach(({ c, ph }) => { if (mode === 1) { cheerPose(c, T + ph); c.setFace('grin'); } else if (mode === 2) { sit(c, T + ph); c.armL.rotation.z = -2.7; c.armR.rotation.z = 2.7; c.armL.rotation.x = -.3; c.armR.rotation.x = -.3; c.setFace('shock'); } else if (mode === 3) { sit(c, T + ph); c.hips.rotation.x = -.5; c.head.rotation.x = -.3; c.armL.rotation.z = -1.2; c.armR.rotation.z = 1.2; c.setFace('shock'); } else sit(c, T + ph); });
  return { sh, scene, gl, bulbs, sp, lt, spot, audience, judges };
}
function studio(o = {}) {
  const sh = makeShell({ sky: 0x10142e, fog: null, sun: o.sun ?? 1.0, hemi: o.hemi ?? .85, shadowSize: 40 }); const { scene } = sh;
  room(scene, 64, 60, 24, 0x1d2a5a, M(0x2a2f45));
  const st = new THREE.Mesh(new THREE.CylinderGeometry(10, 10.5, 2, 40), M(0xe8e8ff)); st.position.set(0, 1, -16); st.receiveShadow = true; scene.add(st);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(10.2, .25, 8, 48), new THREE.MeshStandardMaterial({ color: 0xff5fa2, emissive: 0xff2d8a, emissiveIntensity: 1.5 })); ring.rotation.x = HALF; ring.position.set(0, 2.05, -16); scene.add(ring);
  const bd = sign('BELLA GRANDE\nLIVE CONCERT', 30, 10, '#ff2d55', '#ffffff'); bd.position.set(0, 13, -29.6); scene.add(bd);
  const oa = sign('ON AIR', 6, 2, '#ff2020', '#ffffff'); oa.position.set(20, 19, -29.5); scene.add(oa);
  tvCam(scene, -10, -2, -.3); tvCam(scene, 11, 0, .35);
  [[-15, 0xff4fd8], [15, 0x4fd8ff]].forEach(([x, c]) => { const l = new THREE.PointLight(c, 400, 60); l.position.set(x, 18, -10); scene.add(l); });
  const wl = new THREE.PointLight(0xffffff, 300, 60); wl.position.set(0, 18, 0); scene.add(wl);
  const aud = []; const r = rng(o.seed ?? 21);
  if (o.audience !== false) for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const c = randomChar(pick(['happy', 'grin'])); c.g.position.set(-16 + i * 4 + (r() - .5), 0, 6 + row * 5); c.g.rotation.y = Math.PI; scene.add(c.g); aud.push({ c, ph: r() * 6 }); }
  const audience = (T, mode = 0) => aud.forEach(({ c, ph }) => { if (mode === 1) { cheerPose(c, T + ph); c.setFace('grin'); } else if (mode === 2) { idlePose(c, T + ph, .3); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.setFace('shock'); } else if (mode === 3) { idlePose(c, T + ph, .3); c.head.rotation.z = Math.sin(T * 3 + ph) * .3; c.setFace('neutral'); } else idlePose(c, T + ph, .5); });
  return { sh, scene, audience };
}
function hallway() {
  const sh = makeShell({ sky: 0xfff3e6, fog: null, sun: 1.6, hemi: 1.15, shadowSize: 24 }); const { scene } = sh;
  room(scene, 70, 24, 14, 0xbfe3ff, M(0xe9e3d6));
  for (let i = 0; i < 16; i++) { const x = -30 + i * 4; box(scene, 3.6, 8, 2, [0x2f7bd8, 0xe94b3c][i % 2], x, 4, -10.8, .1); box(scene, 2.8, .2, .1, 0x111111, x, 6.6, -9.78, .02); box(scene, .3, .8, .1, 0xd8dde3, x + 1, 4, -9.78, .02); }
  const ps = sign('TALENT SHOW\nTONIGHT!', 7, 4, '#ffd23a', '#d6332f'); ps.position.set(6, 10.5, -11.8); scene.add(ps);
  const lt = new THREE.PointLight(0xfff0d0, 260, 60); lt.position.set(0, 12, 4); scene.add(lt);
  return { sh, scene };
}

// ======================= SHOTS =======================
// 1 HOOK – Rosa on stage, one huge note: shock waves, windows exploding, audience blown back
S(0, 1.73, () => {
  const { sh, scene, gl, audience, spot } = hall({ seed: 1 }); const camera = sh.camera; const r = rosa('shock'); r.g.position.set(0, 3, -20); scene.add(r.g); const wv = waves(scene, 7, 0x9be7ff); spot.intensity = 260;
  return { ...sh, update(T) {
    resetPose(r); r.armL.rotation.z = -2.2; r.armR.rotation.z = 2.2; r.head.rotation.x = -.2; r.hips.position.y = 2 + Math.sin(T * 30) * .05; gl(T - .05); audience(T, 3);
    wv(T, V(0, 7.5, -18), V(0, 0, 1), camera, 1, 2.2, 22, 14);
    const k = easeOut(seg(T, 0, 1.73)); look(camera, lerp(-4, -2, k), 7, lerp(-9.5, -11.5, k), 0, 6.6, -20, shake(T, 0, .7, 1.4), T); sh.focus(0, 0, -10);
    return { popups: P(T, .05, 'ONE NOTE?!', '#ffd23a', .13, true), punch: 0, vignette: .25 };
  } };
});
// 2 school exterior – every window bursts outward
S(1.73, 3.17, () => {
  const { sh, scene, crowd } = city({ seed: 2, gap: true, gapW: 30, crowd: 7, cx0: -16, cx1: 16, cz: 9, cry: Math.PI }); const camera = sh.camera; building(scene, 0, -18, 44, 18, 12, 0xf2c230); const s = sign('SCHOOL', 12, 2.6, '#2f7bd8', '#ffffff'); s.position.set(0, 16, -11.8); scene.add(s);
  const panes = []; for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) panes.push({ x: -17 + i * 6.8, y: 3.5 + row * 4.4, z: -11.75, w: 3.2, h: 3, ry: 0 }); const gl = glass(scene, panes);
  return { ...sh, update(T) {
    gl(T - 1.8); crowd(T, 2);
    const k = ease(seg(T, 1.73, 3.17)); look(camera, lerp(-18, 12, k), lerp(4, 9, k), 38, 0, 9, -14, shake(T, 1.8, .6, .8), T); sh.focus(0, 0, -10);
    return { popups: P(T, 1.75, 'EVERY WINDOW!', '#4fc3ff', .13, true), punch: 1.75 };
  } };
});
// 3 close-up Rosa holding the note, rings pouring out
S(3.17, 4.66, () => {
  const { sh, scene, spot } = hall({ seed: 3, audience: false }); const camera = sh.camera; const r = rosa('shock'); r.g.position.set(0, 3, -20); scene.add(r.g); const wv = waves(scene, 6, 0xffd23a); spot.intensity = 260;
  return { ...sh, update(T) {
    resetPose(r); r.armL.rotation.z = -.9; r.armR.rotation.z = .9; r.armL.rotation.x = -.6; r.armR.rotation.x = -.6; r.head.rotation.x = -.15; r.hips.position.y = 2 + Math.sin(T * 30) * .04;
    wv(T, V(0, 7.2, -19), V(0, .1, 1), camera, 1, 2, 9, 6);
    const k = easeOut(seg(T, 3.17, 4.66)); look(camera, lerp(3, 1, k), 7.2, lerp(-8, -12, k), 0, 7.2, -20, shake(T, 3.6, .2, 1), T); sh.focus(0, 3, -20);
    return { popups: P(T, 3.32, 'ONE SINGLE NOTE!', '#ffffff', .13, true), punch: 3.32, vignette: .3 };
  } };
});
// 4 In a town where… – two neighbours walk toward each other on the street
S(4.66, 6.0, () => {
  const { sh, scene, crowd } = city({ seed: 4, crowd: 8, cx0: -20, cx1: 20 }); const camera = sh.camera; const a = randomChar('happy'); const b = randomChar('happy'); scene.add(a.g); scene.add(b.g);
  return { ...sh, update(T) {
    crowd(T, 0); const u = seg(T, 4.66, 6.0); a.g.position.set(lerp(-9, -2.2, u), 0, 2); a.g.rotation.y = HALF; b.g.position.set(lerp(9, 2.2, u), 0, 2); b.g.rotation.y = -HALF; runPose(a, T * 9, .6); runPose(b, T * 9 + 1, .6);
    const k = ease(u); look(camera, lerp(-6, 4, k), lerp(14, 7, k), lerp(26, 18, k), 0, 4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 4.68, 'IN A TOWN WHERE...', '#ffffff', .13, true, 1.0).concat(P(T, 5.4, 'YOU SWAP VOICES!', '#ffd23a', .13, true)), punch: T > 5.35 ? 5.4 : 4.68 };
  } };
});
// 5 HIGH FIVE! – close: bubbles swap between them
S(6.0, 7.67, () => {
  const { sh, scene } = city({ seed: 5 }); const camera = sh.camera; const a = makeChar({ skin: SKINS.light, shirt: 0x2f7bd8, hair: 'spiky', face: 'grin', mustache: true }); const b = makeChar({ skin: SKINS.dark, shirt: 0xff7f50, hair: 'bun', hairColor: 0x111111, face: 'grin' }); a.g.position.set(-2.1, 0, 2); a.g.rotation.y = HALF; b.g.position.set(2.1, 0, 2); b.g.rotation.y = -HALF; scene.add(a.g); scene.add(b.g); const sw = swapBubbles(scene, 'LOW VOICE', '#8ecae6', 'high voice', '#ffafcc'); const bu = burst(scene);
  return { ...sh, update(T) {
    resetPose(a); resetPose(b); const k = easeOut(seg(T, 6.0, 6.85)); hi5(a, k); hi5(b, k); if (T > 6.87) { a.setFace('shock'); b.setFace('shock'); }
    sw(T, 6.95, V(-2.4, 9.2, 2), V(2.4, 9.2, 2), camera); bu(T - 6.87, V(0, 8, 2), camera, 1);
    look(camera, lerp(-3, 3, ease(seg(T, 6, 7.67))), 6.5, 22, 0, 6.8, 2, shake(T, 6.87, .3, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 6.87, 'HIGH FIVE = SWAP!', '#ffd23a', .13, true), punch: 6.87 };
  } };
});
// 6 High-five a dog? Now you bark.
S(7.67, 9.6, () => {
  const { sh, scene } = city({ seed: 6 }); const camera = sh.camera; const m = makeChar({ skin: SKINS.tan, shirt: 0x16a085, hair: 'cap', capColor: 0xe94b3c, face: 'happy' }); m.g.position.set(-2.4, 0, 2); m.g.rotation.y = HALF; scene.add(m.g); const d = dog(); d.position.set(1.8, 0, 2); d.rotation.y = Math.PI; scene.add(d); const bb = bubble('WOOF!', '#ffffff', '#c0392b', 3.6, 1.8); scene.add(bb); const db = bubble('hello sir', '#8ecae6', '#1a1a1a', 3.2, 1.3); scene.add(db); const bu = burst(scene);
  return { ...sh, update(T) {
    resetPose(m); const up = easeOut(seg(T, 7.7, 8.3)); m.armR.rotation.x = -1.6 * up; d.rotation.z = -.9 * up; d.position.y = up * .6; d.userData.legs[0].rotation.z = 1.6 * up; d.userData.tail.rotation.z = .7 + Math.sin(T * 16) * .5;
    bu(T - 8.3, V(0, 4, 2), camera, .6); bb.visible = T > 9.05; bb.position.set(-2.4, 7.4, 2); bb.scale.setScalar(T > 9.05 ? Math.min(1, (T - 9.05) * 6) : 0); billboard(bb, camera); if (T > 9.05) { m.setFace('shock'); m.head.rotation.x = -.3 + Math.sin(T * 20) * .1; }
    db.visible = T > 9.05; db.position.set(2.0, 5.6, 2); billboard(db, camera);
    look(camera, lerp(-1, 1, ease(seg(T, 7.67, 9.6))), 5.5, lerp(20, 17, seg(T, 7.67, 9.6)), -.3, 4.8, 2, shake(T, 9.1, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.69, 'HIGH-FIVE A DOG?', '#ffffff', .13, true, 1.4).concat(P(T, 9.11, 'NOW YOU BARK!', '#ff2d55', .13, true)), punch: T > 9.05 ? 9.11 : 7.69 };
  } };
});
// 7 High-five a baby? Goo-goo forever.
S(9.6, 11.67, () => {
  const { sh, scene } = city({ seed: 7 }); const camera = sh.camera; const w = makeChar({ skin: SKINS.light, shirt: 0x8e44ad, hair: 'long', hairColor: 0x8a4b20, face: 'happy', glasses: true }); w.g.position.set(-2.6, 0, 2); w.g.rotation.y = HALF; scene.add(w.g);
  const st = new THREE.Group(); st.position.set(2, 0, 2); scene.add(st); box(st, 3, 1.8, 2.2, 0x3dd16b, 0, 2.2, 0, .4); [-1, 1].forEach(x => [-1, 1].forEach(z => { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .25, 14), M(0x222222)); wh.rotation.x = HALF; wh.position.set(x, .45, z * .9); st.add(wh); })); box(st, .2, 2.6, .2, 0x222222, 1.4, 2.4, 0, .02); const by = makeChar({ skin: SKINS.pale, shirt: 0xffafcc, hair: 'bald', face: 'grin' }); by.g.scale.setScalar(.42); by.g.position.set(-.2, 2.3, 0); by.g.rotation.y = -HALF; st.add(by.g);
  const bb = bubble('GOO-GOO!', '#ffafcc', '#1a1a1a', 3.4, 1.6); scene.add(bb); const db = bubble('Good day.', '#ffffff', '#1a1a1a', 3.2, 1.3); scene.add(db); const bu = burst(scene, 0xff5fa2);
  return { ...sh, update(T) {
    resetPose(w); resetPose(by); const up = easeOut(seg(T, 9.65, 10.2)); w.armR.rotation.x = -1.4 * up; by.armR.rotation.x = -2.6 * up; bu(T - 10.2, V(-.2, 4.3, 2), camera, .5);
    bb.visible = T > 10.5; bb.position.set(-2.6, 7.4, 2); billboard(bb, camera); if (T > 10.5) { w.setFace('shock'); w.hips.position.y = 2 + Math.abs(Math.sin(T * 10)) * .2; }
    db.visible = T > 10.5; db.position.set(2.2, 5.6, 2); billboard(db, camera); by.head.rotation.z = Math.sin(T * 4) * .2;
    const k = ease(seg(T, 9.6, 11.67)); look(camera, lerp(5, -2, k), lerp(6, 5, k), 18, 0, 4.6, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 9.62, 'HIGH-FIVE A BABY?', '#ffafcc', .13, true, .9).concat(P(T, 10.53, 'GOO-GOO FOREVER!', '#ffd23a', .13, true)), punch: T > 10.5 ? 10.53 : 9.62 };
  } };
});
// 8 The bus driver high-fived his own bus…
S(11.67, 13.27, () => {
  const { sh, scene } = city({ seed: 8 }); const camera = sh.camera; const bus = vehicle(scene, 0xf2c230, 14, true); bus.position.set(-4, 0, 2); const dr = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x1b2440, hair: 'cap', capColor: 0x2f7bd8, face: 'grin', mustache: true }); dr.g.position.set(5.4, 0, 2); dr.g.rotation.y = -HALF; scene.add(dr.g); const bu = burst(scene);
  return { ...sh, update(T) {
    resetPose(dr); const up = easeOut(seg(T, 11.9, 12.4)); dr.armR.rotation.x = -1.9 * up; bu(T - 12.4, V(3.2, 5.3, 2), camera, .7);
    const k = ease(seg(T, 11.67, 13.27)); look(camera, lerp(16, 10, k), lerp(5, 6, k), lerp(14, 12, k), 2, 4.5, 2, shake(T, 12.4, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 11.69, 'THE BUS DRIVER...', '#ffffff', .13, true, .65).concat(P(T, 12.35, 'HIGH-FIVED HIS BUS!', '#ffd23a', .13, true)), punch: T > 12.3 ? 12.35 : 11.69 };
  } };
});
// 9 …and now he honks!
S(13.27, 15.07, () => {
  const { sh, scene, crowd } = city({ seed: 9, crowd: 6, cx0: -14, cx1: 14, cz: -8 }); const camera = sh.camera; const bus = vehicle(scene, 0xf2c230, 14, true); bus.position.set(-6, 0, -2); const dr = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x1b2440, hair: 'cap', capColor: 0x2f7bd8, face: 'neutral', mustache: true }); dr.g.position.set(4, 0, 2); scene.add(dr.g); const bb = bubble('HONK! HONK!', '#ffd23a', '#1a1a1a', 5, 2); scene.add(bb); const wv = waves(scene, 5, 0xffd23a);
  return { ...sh, update(T) {
    idlePose(dr, T); const on = T > 14.25; if (on) { dr.setFace('shock'); dr.hips.position.y = 2 + Math.abs(Math.sin(T * 18)) * .25; dr.armL.rotation.z = -1.2; dr.armR.rotation.z = 1.2; crowd(T, 2); } else crowd(T, 0);
    bb.visible = on; bb.position.set(4, 8.4, 2); bb.scale.setScalar(on ? 1 + Math.abs(Math.sin(T * 12)) * .15 : 0); billboard(bb, camera); wv(T, V(4, 5.8, 2.6), V(0, 0, 1), camera, on ? 1 : 0, 2.5, 6, 4);
    const k = easeOut(seg(T, 13.27, 15.07)); look(camera, lerp(-6, 2, k), lerp(8, 6, k), lerp(22, 14, k), 3, 5.5, 2, shake(T, 14.3, .4, .7), T); sh.focus(0, 0, 0);
    return { popups: P(T, 13.3, 'AND NOW...', '#ffffff', .13, true, .95).concat(P(T, 14.3, 'HE HONKS!', '#ffd23a', .13, true)), punch: T > 14.25 ? 14.3 : 13.3 };
  } };
});
// 10 Rosa – the shyest kid in town (school hallway, hugging her books)
S(15.07, 17.0, () => {
  const { sh, scene } = hallway(); const camera = sh.camera; const r = rosa('tired'); r.g.position.set(-2, 0, -4); scene.add(r.g); const bk = box(scene, 1.6, 2, .6, 0x2fbf5a, 0, 0, 0, .05);
  const kids = [0, 1, 2].map(i => { const c = randomChar('grin'); c.g.position.set(10 + i * 5, 0, 1 - i); c.g.rotation.y = -HALF; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    idlePose(r, T, .2); r.armL.rotation.x = -1.0; r.armR.rotation.x = -1.0; r.armL.rotation.z = .5; r.armR.rotation.z = -.5; r.head.rotation.x = .25; const wp = new THREE.Vector3(); r.armL.getWorldPosition(wp); bk.position.set(-2, wp.y - .6, -3.1);
    kids.forEach((c, i) => { runPose(c, T * 8 + i, .5); c.g.position.x = 10 + i * 5 - (T - 15.07) * 6; });
    const k = ease(seg(T, 15.07, 17.0)); look(camera, lerp(4, -1, k), lerp(5, 4.5, k), lerp(10, 7, k), -2, 3.8, -4, 0, T); sh.focus(-2, 0, -4);
    return { popups: P(T, 15.09, 'THIS IS ROSA', '#ff5fa2', .13, true, .7).concat(P(T, 15.8, 'THE SHYEST KID!', '#ffffff', .13, true)), punch: T > 15.75 ? 15.8 : 15.09 };
  } };
});
// 11 tiny squeaky voice – nobody hears her
S(17.0, 19.57, () => {
  const { sh, scene } = hallway(); const camera = sh.camera; const r = rosa('neutral'); r.g.position.set(0, 0, -6); scene.add(r.g); const bb = bubble('hi...?', '#ffffff', '#ff5fa2', 1.6, .8); scene.add(bb);
  const kids = [0, 1, 2, 3, 4].map(i => { const c = randomChar('grin'); scene.add(c.g); return { c, o: i * 4.5, z: -8.4 }; });
  return { ...sh, update(T) {
    idlePose(r, T, .3); r.armR.rotation.z = 2.2 + Math.sin(T * 9) * .25; r.head.rotation.x = .1; if (T > 18.3) r.setFace('tired');
    bb.position.set(1.4, 5.8 + Math.sin(T * 6) * .05, -6); bb.scale.setScalar(T > 17.7 ? .8 + Math.sin(T * 25) * .05 : 0); billboard(bb, camera);
    kids.forEach(({ c, o, z }, i) => { const x = 22 - o - (T - 17) * 9; c.g.position.set(x, 0, z); c.g.rotation.y = -HALF; runPose(c, T * 9 + i, .6); });
    const k = ease(seg(T, 17.0, 19.57)); look(camera, lerp(-6, -3, k), 4.5, lerp(9, 6, k), 0, 4, -6, 0, T); sh.focus(0, 0, -5);
    return { popups: P(T, 17.73, 'SO SQUEAKY...', '#ff5fa2', .13, true, .57).concat(P(T, 18.31, 'NOBODY HEARS HER!', '#ffffff', .13, true)), punch: T > 18.25 ? 18.31 : 17.73, vignette: .25 };
  } };
});
// 12 But tonight – the talent show (hall fills, camera swoops to the stage)
S(19.57, 21.53, () => {
  const { sh, scene, audience, spot } = hall({ seed: 12 }); const camera = sh.camera; const cf = confettiSystem(scene, 40, V(0, 14, -18)); spot.intensity = 500;
  return { ...sh, update(T) {
    audience(T, 1); cf(T - 19.6);
    const k = ease(seg(T, 19.57, 21.53)); look(camera, lerp(-14, 6, k), lerp(16, 10, k), lerp(26, 12, k), 0, 9, -24, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 19.6, 'TONIGHT...', '#ffffff', .13, true, .9).concat(P(T, 20.53, 'TALENT SHOW!', '#ffd23a', .13, true)), punch: T > 20.5 ? 20.53 : 19.6 };
  } };
});
// 13 Backstage – opera star Bella Grande sweeps past, Rosa stares
S(21.53, 23.87, () => {
  const sh = makeShell({ sky: 0x3a2a50, fog: null, sun: 1.2, hemi: 1.0, shadowSize: 24 }); const { scene } = sh; const camera = sh.camera; room(scene, 50, 30, 16, 0x5a3a6a, M(0x6b4a3a)); for (let i = 0; i < 5; i++) box(scene, 4, 14, 1, 0xc0392b, -18 + i * 9, 7, -13, .3); const ds = sign('BACKSTAGE', 8, 2, '#111', '#ffd23a'); ds.position.set(14, 11, -14.7); scene.add(ds); const lt = new THREE.PointLight(0xffe0c0, 300, 50); lt.position.set(0, 12, 4); scene.add(lt);
  const r = rosa('shock'); r.g.position.set(-4, 0, 2); r.g.rotation.y = .6; scene.add(r.g); const b = bella('happy'); scene.add(b.g); const cf = confettiSystem(scene, 24, V(0, 8, -2), [0xffd23a, 0xffffff, 0xff8fe0]);
  return { ...sh, update(T) {
    idlePose(r, T, .2); r.armL.rotation.x = -.9; r.armR.rotation.x = -.9; const u = seg(T, 21.53, 23.87); b.g.position.set(lerp(12, -1, u), 0, -2); b.g.rotation.y = -HALF + .4; runPose(b, T * 6, .35); b.armR.rotation.z = 2.4 + Math.sin(T * 6) * .2; b.head.rotation.y = .5; cf(((T - 21.6) % 1.4));
    r.head.rotation.y = lerp(.4, -.4, u);
    const k = ease(u); look(camera, lerp(-10, -8, k), 5.5, lerp(14, 12, k), lerp(2, -2, k), 5, -1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 21.55, 'BACKSTAGE...', '#ffffff', .13, true, .75).concat(P(T, 22.33, 'OPERA STAR BELLA GRANDE!', '#d29bff', .13, true)), punch: T > 22.3 ? 22.33 : 21.55 };
  } };
});
// 14 Rosa gives her a high-five! – slow push-in, burst, bubbles swap
S(23.87, 26.13, () => {
  const sh = makeShell({ sky: 0x3a2a50, fog: null, sun: 1.2, hemi: 1.0, shadowSize: 24 }); const { scene } = sh; const camera = sh.camera; room(scene, 50, 30, 16, 0x5a3a6a, M(0x6b4a3a)); for (let i = 0; i < 5; i++) box(scene, 4, 14, 1, 0xc0392b, -18 + i * 9, 7, -13, .3); const lt = new THREE.PointLight(0xffe0c0, 300, 50); lt.position.set(0, 12, 4); scene.add(lt);
  const r = rosa('grin'); r.g.position.set(-2.2, 0, 0); r.g.rotation.y = HALF; scene.add(r.g); const b = bella('happy'); b.g.position.set(2.4, 0, 0); b.g.rotation.y = -HALF; scene.add(b.g); const sw = swapBubbles(scene, 'eep!', '#ffafcc', 'LA LA LAAA!', '#d29bff'); const bu = burst(scene);
  return { ...sh, update(T) {
    resetPose(r); resetPose(b); const k = easeOut(seg(T, 24.5, 25.3)); hi5(r, k); hi5(b, k * .9); bu(T - 25.33, V(0, 7.4, 0), camera, 1.1); if (T > 25.33) { r.setFace('shock'); b.setFace('shock'); }
    sw(T, 25.45, V(-2.4, 7.6, 0), V(2.8, 9.8, 0), camera);
    const u = ease(seg(T, 23.87, 26.13)); look(camera, lerp(0, .5, u), 6.5, lerp(22, 18, u), 0, 6.8, 0, shake(T, 25.33, .35, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 24.53, 'AND ROSA...', '#ffffff', .13, true, .8).concat(P(T, 25.33, 'HIGH FIVE!', '#ffd23a', .13, true)), punch: T > 25.3 ? 25.33 : 23.9 };
  } };
});
// 15 CTA 1 – Rosa points at the viewer
S(26.13, 28.27, () => {
  const sh = makeShell({ sky: 0x3a2a50, fog: null, sun: 1.2, hemi: 1.05, shadowSize: 24 }); const { scene } = sh; const camera = sh.camera; room(scene, 50, 30, 16, 0x5a3a6a, M(0x6b4a3a)); for (let i = 0; i < 5; i++) box(scene, 4, 14, 1, 0xc0392b, -18 + i * 9, 7, -13, .3); const lt = new THREE.PointLight(0xffe0c0, 300, 50); lt.position.set(0, 12, 6); scene.add(lt);
  const r = rosa('grin'); r.g.position.set(0, 0, 2); scene.add(r.g); const b = bella('shock'); b.g.position.set(6, 0, -6); b.g.rotation.y = -.5; scene.add(b.g);
  return { ...sh, update(T) {
    idlePose(r, T, .3); r.armR.rotation.x = -1.55 + Math.sin(T * 8) * .06; idlePose(b, T); b.armL.rotation.x = -1.2; b.head.rotation.z = Math.sin(T * 3) * .2;
    const k = ease(seg(T, 26.13, 28.27)); look(camera, lerp(-2, 2, k), 4.6, lerp(13, 11.5, k), 0, lerp(4.4, 5.2, k), 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 26.15, text: 'COMMENT "HIGH FIVE"', sub: 'would you do it too?' }, popups: P(T, 26.15, 'YOUR TURN!', '#ffd23a', .13, true), punch: 26.15 };
  } };
});
// 16 Rosa on stage, spotlight, opens her mouth…
S(28.27, 29.8, () => {
  const { sh, scene, audience, spot } = hall({ seed: 16 }); const camera = sh.camera; const r = rosa('neutral'); r.g.position.set(0, 3, -20); scene.add(r.g); spot.intensity = 300; sh.hemi.intensity = .7;
  return { ...sh, update(T) {
    idlePose(r, T, .2); r.armL.rotation.x = -.6; r.armR.rotation.x = -.6; if (T > 29.05) r.setFace('shock'); audience(T, 0);
    const k = ease(seg(T, 28.27, 29.8)); look(camera, lerp(-3, 0, k), lerp(9, 7, k), lerp(14, -2, k), 0, 6.5, -20, 0, T); sh.focus(0, 0, -16);
    return { popups: P(T, 28.3, 'ROSA OPENS HER MOUTH...', '#ffffff', .13, true), punch: 28.3, vignette: .45 };
  } };
});
// 17 …a giant opera voice – sound blast hits the audience
S(29.8, 31.4, () => {
  const { sh, scene, audience, spot } = hall({ seed: 17 }); const camera = sh.camera; const r = rosa('shock'); r.g.position.set(0, 3, -20); scene.add(r.g); const wv = waves(scene, 8, 0xd29bff); spot.intensity = 300;
  return { ...sh, update(T) {
    resetPose(r); r.armL.rotation.z = -2.3; r.armR.rotation.z = 2.3; r.hips.position.y = 2 + Math.sin(T * 30) * .05; audience(T, 3);
    wv(T, V(0, 7.6, -18), V(0, -.05, 1), camera, 1, 2.4, 30, 16);
    const k = easeOut(seg(T, 29.8, 31.4)); look(camera, lerp(10, 16, k), lerp(9, 12, k), lerp(16, 24, k), 0, 5, -8, shake(T, 29.8, .8, 1.4), T); sh.focus(0, 0, -10);
    return { popups: P(T, 29.82, 'OPERA VOICE!', '#d29bff', .13, true), punch: 29.82, speed: .4 };
  } };
});
// 18 Windows crack
S(31.4, 32.3, () => {
  const { sh, scene, gl, audience } = hall({ seed: 18 }); const camera = sh.camera; const wv = waves(scene, 6, 0xd29bff);
  return { ...sh, update(T) {
    gl(T - 31.5); audience(T, 2); wv(T, V(0, 7.6, -18), V(0, 0, 1), camera, .6, 2.4, 30, 16);
    look(camera, 14, 10, 16, -31, 12, -4, shake(T, 31.5, .5, .7), T); sh.focus(0, 0, -4);
    return { popups: P(T, 31.42, 'WINDOWS CRACK!', '#4fc3ff', .13, true), punch: 31.42 };
  } };
});
// 19 The lights explode
S(32.3, 33.43, () => {
  const { sh, scene, bulbs, sp, lt, audience } = hall({ seed: 19 }); const camera = sh.camera; const sps = bulbs.map((b, i) => sparks(scene, 14));
  return { ...sh, update(T) {
    audience(T, 2); const t = T - 32.45; bulbs.forEach((b, i) => { const ti = t - i * .06; b.visible = ti < 0; sps[i](ti, b.position); }); lt.intensity = t > 0 ? 120 : 500; sh.hemi.intensity = t > 0 ? .55 : 1.0;
    const k = ease(seg(T, 32.3, 33.43)); look(camera, lerp(-6, 4, k), 8, 14, 0, 19, -8, shake(T, 32.45, .5, .7), T); sh.focus(0, 0, -6);
    return { popups: P(T, 32.4, 'LIGHTS EXPLODE!', '#ffd23a', .13, true), punch: 32.4, vignette: t > 0 ? .5 : .2 };
  } };
});
// 20 The judges fly out of their chairs
S(33.43, 35.25, () => {
  const { sh, scene, judges, gl } = hall({ seed: 20, audience: true, hemi: .7 }); const camera = sh.camera; gl(5);
  return { ...sh, update(T) {
    const t = Math.max(0, T - 33.9); judges.forEach((j, i) => { sit(j, T); j.setFace('shock'); j.armL.rotation.z = -2.5; j.armR.rotation.z = 2.5; j.g.position.set(-5 + i * 5 + (i - 1) * t * 3, 18 * t - 9 * t * t > 0 ? 18 * t - 9 * t * t : 0, -7 + t * 16); j.g.rotation.set(-t * 3, Math.PI, (i - 1) * t * 2); });
    const k = ease(seg(T, 33.43, 35.25)); look(camera, lerp(3, -3, k), 4.5, lerp(-12, -14, k), 0, lerp(5, 8, k), -4, shake(T, 33.95, .4, .6), T); sh.focus(0, 0, -6);
    return { popups: P(T, 33.45, 'THE JUDGES...', '#ffffff', .13, true, .48).concat(P(T, 33.93, 'FLY OUT OF THEIR CHAIRS!', '#ffd23a', .13, true)), punch: T > 33.9 ? 33.93 : 33.45 };
  } };
});
// 21 on the big screen… – a screen flickers on in the dark wrecked hall
S(35.25, 36.37, () => {
  const { sh, scene, gl } = hall({ seed: 21, hemi: .5, sun: .6 }); const camera = sh.camera; gl(5); const sc = screen(scene, 18, 13, -31.3, 16, 9, tvTex(false));
  return { ...sh, update(T) {
    sc.material.color.setScalar(T < 35.5 ? (Math.sin(T * 80) > 0 ? 1 : .2) : 1);
    const k = easeOut(seg(T, 35.25, 36.37)); look(camera, lerp(6, 14, k), 11, lerp(4, -12, k), 18, 13, -31, 0, T); sh.focus(10, 0, -20);
    return { popups: P(T, 35.6, 'THE BIG SCREEN!', '#ffffff', .13, true), punch: 35.6, vignette: .4 };
  } };
});
// 22 Bella starts her concert, live on TV
S(36.37, 38.73, () => {
  const { sh, scene, audience } = studio({ seed: 22 }); const camera = sh.camera; const b = bella('happy'); b.g.position.set(0, 2, -16); scene.add(b.g);
  return { ...sh, update(T) {
    idlePose(b, T, .3); b.armL.rotation.z = -1.6; b.armR.rotation.z = 1.6 + Math.sin(T * 3) * .2; b.armR.rotation.x = -.6; audience(T, 0);
    const k = ease(seg(T, 36.37, 38.73)); look(camera, lerp(-14, 6, k), lerp(12, 8, k), lerp(26, 6, k), 0, 6, -16, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 36.4, 'BELLA\'S CONCERT...', '#ff8fe0', .13, true, 1.2).concat(P(T, 37.6, 'LIVE ON TV!', '#ff2d55', .13, true)), punch: T > 37.55 ? 37.6 : 36.4 };
  } };
});
// 23 …with Rosa's tiny squeaky voice – "eep!"
S(38.73, 40.67, () => {
  const { sh, scene, audience } = studio({ seed: 23 }); const camera = sh.camera; const b = bella('shock'); b.g.position.set(0, 2, -16); scene.add(b.g); const bb = bubble('eep! eep!', '#ffffff', '#ff2d55', 2.6, 1.1); scene.add(bb);
  return { ...sh, update(T) {
    resetPose(b); b.armL.rotation.z = -2.2; b.armR.rotation.z = 2.2; audience(T, 3); if (T > 39.9) { b.armL.rotation.set(-2.6, 0, -.6); b.armR.rotation.set(-2.6, 0, .6); }
    bb.position.set(1.7, 10.3, -15); bb.scale.setScalar(T > 39.3 ? .7 + Math.abs(Math.sin(T * 14)) * .15 : 0); billboard(bb, camera);
    const k = easeOut(seg(T, 38.73, 40.67)); look(camera, lerp(4, 1, k), lerp(8, 8.4, k), lerp(4, -4, k), 0, 8, -16, 0, T); sh.focus(0, 0, -14);
    return { popups: P(T, 38.75, 'WITH ROSA\'S VOICE...', '#ffffff', .13, true, .6).concat(P(T, 39.4, 'SQUEAK!', '#ff5fa2', .13, true)), punch: T > 39.35 ? 39.4 : 38.75 };
  } };
});
// 24 Rosa jumps on her scooter (outside the school)
S(40.67, 42.33, () => {
  const { sh, scene } = city({ seed: 24 }); const camera = sh.camera; building(scene, -6, -26, 40, 16, 10, 0xf2c230); const rig = new THREE.Group(); scene.add(rig); const sc = scooter(rig); const r = rosa('determined'); rig.add(r.g); const ds = dustSystem(scene, 14);
  return { ...sh, update(T) {
    const j = seg(T, 40.7, 41.2); const go = Math.max(0, T - 41.3); rig.position.set(-6 + go * go * 9, 0, 3); rig.rotation.y = 0; r.g.position.set(lerp(-4, 0, j), .7 + Math.sin(j * Math.PI) * 2.5, 0); r.g.rotation.y = HALF; ride(r, T); if (j < 1) { r.legL.rotation.x = -.8; r.legR.rotation.x = .8; }
    sc.userData.ws.forEach(w => w.rotation.y = -go * 20); ds(T - 41.3, rig.position.x - 2, 3);
    look(camera, rig.position.x + 2, 4, 14, rig.position.x + 1, 3.5, 3, 0, T); sh.focus(rig.position.x, 0, 0);
    return { popups: P(T, 41.0, 'SCOOTER TIME!', '#3dd16b', .13, true), punch: 41.0 };
  } };
});
// 25 races through traffic – low fast tracking between cars
S(42.33, 43.73, () => {
  const { sh, scene } = city({ seed: 25, front: true }); const camera = sh.camera; const rig = new THREE.Group(); scene.add(rig); const sc = scooter(rig); const r = rosa('determined'); r.g.position.y = .7; r.g.rotation.y = HALF; rig.add(r.g);
  const cars = []; for (let i = 0; i < 7; i++) { const c = vehicle(scene, COLS[i] ^ 0x303030, i === 3 ? 14 : 8, i === 3); cars.push({ c, x: i * 14 - 10, z: i % 2 ? -3.8 : 3.8, v: 6 + (i % 3) * 3 }); }
  return { ...sh, update(T) {
    const u = T - 42.33; const x = u * 30; rig.position.set(x, 0, Math.sin(u * 5) * 1.6); rig.rotation.y = Math.cos(u * 5) * .25; ride(r, T); r.hips.rotation.z = Math.sin(u * 5) * .25; sc.userData.ws.forEach(w => w.rotation.y = -T * 25);
    cars.forEach(({ c, x: x0, z, v }) => { c.position.set(x0 + u * v, 0, z); });
    look(camera, x - 8, 3.5, 6, x + 6, 3, 0, .12, T); sh.focus(x, 0, 0);
    return { popups: P(T, 42.53, 'TRA– TRAFFIC!', '#ffd23a', .13, true), punch: 42.53, speed: .6 };
  } };
});
// 26 A dog wants a high-five… no way! – dog leaps, Rosa swerves
S(43.73, 46.0, () => {
  const { sh, scene } = city({ seed: 26 }); const camera = sh.camera; const rig = new THREE.Group(); scene.add(rig); const sc = scooter(rig); const r = rosa('shock'); r.g.position.y = .7; r.g.rotation.y = HALF; rig.add(r.g); const d = dog(); scene.add(d);
  return { ...sh, update(T) {
    const u = T - 43.73; const x = u * 14; const sw = easeOut(seg(T, 44.9, 45.4)); rig.position.set(x, 0, -sw * 5); rig.rotation.y = sw * .5 * (1 - seg(T, 45.4, 46)); ride(r, T); if (T > 44.9 && T < 45.6) { r.hips.rotation.z = .4; r.armL.rotation.z = -2.4; r.armL.rotation.x = 0; } if (T > 45.07) r.setFace('grin'); sc.userData.ws.forEach(w => w.rotation.y = -T * 20);
    const jl = seg(T, 44.3, 45.3); d.position.set(x + lerp(18, 4, jl), Math.sin(jl * Math.PI) * 4, lerp(6, 1, jl)); d.rotation.y = Math.PI * .8; d.rotation.z = -.7 * Math.sin(jl * Math.PI); d.userData.legs[0].rotation.z = 2; d.userData.legs[1].rotation.z = 2; d.userData.tail.rotation.z = .7 + Math.sin(T * 16) * .5; if (T > 45.3) d.position.set(x + 4 - (T - 45.3) * 6, 0, 1);
    const k = ease(seg(T, 43.73, 46.0)); look(camera, x + lerp(14, 8, k), 5, lerp(16, 18, k), x + 3, 3.5, 0, shake(T, 45.07, .25, .4), T); sh.focus(x, 0, 0);
    return { popups: P(T, 43.9, 'A DOG WANTS A HIGH-FIVE...', '#ffffff', .13, true, 1.15).concat(P(T, 45.07, 'NO WAY!', '#ff2d55', .13, true)), punch: T > 45 ? 45.07 : 43.9, speed: .3 };
  } };
});
// 27 CTA 2 – riding toward camera, Rosa points at the viewer
S(46.0, 48.5, () => {
  const { sh, scene } = city({ seed: 27, front: true }); const camera = sh.camera; const rig = new THREE.Group(); scene.add(rig); const sc = scooter(rig); const r = rosa('grin'); r.g.position.y = .7; r.g.rotation.y = HALF; rig.add(r.g);
  return { ...sh, update(T) {
    const u = T - 46.0; const x = u * 16; rig.position.set(x, 0, 0); ride(r, T); r.armR.rotation.set(-1.4, 0, -.6); r.head.rotation.y = -1.0; sc.userData.ws.forEach(w => w.rotation.y = -T * 20);
    look(camera, x + 8, 6, 8, x, 4.6, 0, .05, T); sh.focus(x, 0, 0);
    return { cta: { kind: 'follow', t0: 46.02, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 46.02, 'FOLLOW NOW!', '#ff2d55', .13, true), punch: 46.02, speed: .3 };
  } };
});
// 28 She ducks under a bus – side view, oncoming high bus, Rosa limbos underneath
S(48.5, 49.6, () => {
  const { sh, scene } = city({ seed: 28 }); const camera = sh.camera; const bus = vehicle(scene, 0xe94b3c, 16, true); bus.rotation.y = Math.PI; bus.scale.set(1, 2.2, 1); const rig = new THREE.Group(); scene.add(rig); const sc = scooter(rig); const r = rosa('determined'); r.g.position.y = .7; r.g.rotation.y = HALF; rig.add(r.g);
  return { ...sh, update(T) {
    const u = T - 48.5; bus.position.set(lerp(16, -16, u / 1.1), 0, 0); rig.position.set(lerp(-8, 8, u / 1.1), 0, 0); ride(r, T); const dk = Math.sin(seg(T, 48.7, 49.4) * Math.PI); r.hips.position.y = 2 - dk * 1.2; r.hips.rotation.x = .15 + dk * 1.3; r.setFace(dk > .3 ? 'shock' : 'determined'); sc.userData.ws.forEach(w => w.rotation.y = -T * 25);
    look(camera, 0, 1.6, 20, rig.position.x * .4, 3, 0, shake(T, 48.9, .2, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 48.52, 'DUCK!', '#ffd23a', .13, true), punch: 48.52, speed: .4 };
  } };
});
// 29 jumps the fountain
S(49.6, 50.47, () => {
  const { sh, scene, crowd } = city({ seed: 29, crowd: 6, cx0: -14, cx1: 14, cz: -8 }); const camera = sh.camera; fountain(scene, 0, 0); const rig = new THREE.Group(); scene.add(rig); const sc = scooter(rig); const r = rosa('grin'); r.g.position.y = .7; r.g.rotation.y = HALF; rig.add(r.g);
  return { ...sh, update(T) {
    const u = seg(T, 49.6, 50.47); rig.position.set(lerp(-12, 12, u), Math.sin(u * Math.PI) * 10, 0); rig.rotation.z = lerp(.4, -.4, u); ride(r, T); r.armL.rotation.set(0, 0, -2.6); crowd(T, 1);
    look(camera, 4, 3, 20, rig.position.x * .5, 6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 49.62, 'JUMP!', '#4fc3ff', .13, true), punch: 49.62 };
  } };
});
// 30 crashes into the TV studio – doors fly
S(50.47, 52.2, () => {
  const { sh, scene } = city({ seed: 30, gap: true, gapW: 26 }); const camera = sh.camera; building(scene, 0, -20, 40, 18, 14, 0x23314d); const ts = sign('TV STUDIO', 14, 3, '#ff2d55', '#ffffff'); ts.position.set(0, 15, -12.8); scene.add(ts); const oa = sign('ON AIR', 5, 1.6, '#ff2020', '#ffffff'); oa.position.set(0, 10.5, -12.8); scene.add(oa);
  const doors = [-1, 1].map(s => box(scene, 3, 6.5, .4, 0x9fd2ff, s * 1.6, 3.25, -12.8, .05)); const rig = new THREE.Group(); scene.add(rig); const sc = scooter(rig); const r = rosa('determined'); r.g.position.y = .7; r.g.rotation.y = HALF; rig.add(r.g); const bu = burst(scene); const ds = dustSystem(scene, 18);
  return { ...sh, update(T) {
    const u = seg(T, 50.47, 51.4); rig.position.set(0, 0, lerp(14, -12, u)); rig.rotation.y = HALF + HALF; ride(r, T); sc.userData.ws.forEach(w => w.rotation.y = -T * 25);
    const t = Math.max(0, T - 51.35); doors.forEach((d, i) => { const s = i ? 1 : -1; d.position.set(s * (1.6 + t * 8), 3.25 + t * 9 - 9 * t * t, -12.8 - t * 10); d.rotation.set(t * 4, s * t * 5, 0); d.visible = T < 51.35 || t < 1.2; }); bu(t > 0 ? t : -1, V(0, 4, -12), camera, 1.2); ds(t > 0 ? t : -1, 0, -11);
    rig.visible = T < 51.45;
    const k = ease(seg(T, 50.47, 52.2)); look(camera, lerp(7, 3, k), lerp(3, 6, k), lerp(20, 13, k), 0, 5.5, -12, shake(T, 51.35, .5, .7), T); sh.focus(0, 0, -10);
    return { popups: P(T, 50.49, 'CRASH!', '#ff2d55', .13, true), punch: T > 51.3 ? 51.35 : 50.49 };
  } };
});
// 31 countdown – Rosa sprints across the studio to Bella
S(52.2, 53.97, () => {
  const { sh, scene, audience } = studio({ seed: 31 }); const camera = sh.camera; const b = bella('shock'); b.g.position.set(3, 2, -16); b.g.rotation.y = -HALF; scene.add(b.g); const r = rosa('determined'); scene.add(r.g);
  return { ...sh, update(T) {
    const u = seg(T, 52.2, 53.97); r.g.position.set(lerp(-16, -2, u), u > .55 ? 2 : 0, lerp(2, -16, u)); r.g.rotation.y = Math.atan2(-2 - (-16), -16 - 2) * 0 + 2.4; runPose(r, T * 14); if (u > .7) { r.g.rotation.y = HALF; hi5(r, seg(T, 53.4, 53.9)); }
    idlePose(b, T); b.armL.rotation.x = -1.2; audience(T, 2);
    look(camera, -6, 7, 7, (r.g.position.x + 3) / 2, 5, (r.g.position.z - 16) / 2, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 52.22, 'THREE...', '#ffffff', .13, true, .72).concat(P(T, 52.95, 'TWO...', '#ffd23a', .13, true, .55)).concat(P(T, 53.5, 'ONE...', '#ff2d55', .13, true)), punch: T > 53.45 ? 53.5 : T > 52.9 ? 52.95 : 52.22 };
  } };
});
// 32 HIGH FIVE! – voices fly back
S(53.97, 54.87, () => {
  const { sh, scene } = studio({ seed: 32, audience: false }); const camera = sh.camera; const b = bella('shock'); b.g.position.set(2.6, 2, -16); b.g.rotation.y = -HALF; scene.add(b.g); const r = rosa('grin'); r.g.position.set(-2.2, 2, -16); r.g.rotation.y = HALF; scene.add(r.g); const sw = swapBubbles(scene, 'LA LA LAAA!', '#d29bff', 'eep!', '#ffafcc'); const bu = burst(scene); const cf = confettiSystem(scene, 40, V(0, 9, -16));
  return { ...sh, update(T) {
    resetPose(r); resetPose(b); hi5(r, 1); hi5(b, 1); bu(T - 53.99, V(0, 9.2, -16), camera, 1.4); cf(T - 54.0); sw(T, 54.1, V(-3, 9, -16), V(3.6, 10.8, -16), camera);
    look(camera, 0, 8, lerp(1, -1, seg(T, 53.97, 54.87)), 0, 7.6, -16, shake(T, 54.0, .5, .6), T); sh.focus(0, 0, -16);
    return { popups: P(T, 53.99, 'HIGH FIVE!', '#ffd23a', .13, true), punch: 53.99 };
  } };
});
// 33 Rosa gets her own voice back – crowd cheers, confetti
S(54.87, 57.65, () => {
  const { sh, scene, audience } = studio({ seed: 33 }); const camera = sh.camera; const r = rosa('love'); r.g.position.set(0, 2, -16); scene.add(r.g); const b = bella('neutral'); b.g.position.set(6, 2, -18); b.g.rotation.y = -.6; scene.add(b.g); const cf = confettiSystem(scene, 60, V(0, 16, -14)); const bb = bubble('la la la!', '#ffafcc', '#1a1a1a', 3.6, 1.5); scene.add(bb);
  return { ...sh, update(T) {
    cheerPose(r, T * .5); r.setFace(T > 56.3 ? 'grin' : 'love'); audience(T, T > 56.3 ? 1 : 0); cf((T - 54.9) % 2.2); idlePose(b, T); b.head.rotation.y = -.5;
    bb.position.set(-2.8, 8.2 + Math.sin(T * 4) * .2, -15); billboard(bb, camera);
    const k = ease(seg(T, 54.87, 57.65)); look(camera, lerp(-6, 8, k), lerp(6, 10, k), lerp(4, 14, k), 0, 6, -16, 0, T); sh.focus(0, 0, -12);
    return { popups: P(T, 54.9, 'HER VOICE IS BACK!', '#ff5fa2', .13, true, 1.45).concat(P(T, 56.4, 'EVERYBODY CHEERS!', '#ffd23a', .13, true)), punch: T > 56.35 ? 56.4 : 54.9 };
  } };
});
// 34 But wait… why is Bella running away? – Bella bolts out of the studio with a gold disc
S(57.65, 59.98, () => {
  const { sh, scene, audience } = studio({ seed: 34, hemi: .6 }); const camera = sh.camera; const b = bella('grin'); scene.add(b.g); const gd = goldDisc(b.armR); gd.position.set(0, -2.1, .8); const r = rosa('shock'); r.g.position.set(-4, 2, -16); scene.add(r.g);
  return { ...sh, update(T) {
    const u = seg(T, 58.3, 59.98); b.g.position.set(lerp(4, 22, u), u > .2 ? 0 : 2, lerp(-16, 6, u)); b.g.rotation.y = .9; if (T > 58.3) runPose(b, T * 12); else idlePose(b, T); b.armR.rotation.x = -1.4; idlePose(r, T); r.armR.rotation.x = -1.5; r.armR.rotation.y = .4; audience(T, 3);
    const k = ease(seg(T, 57.65, 59.98)); look(camera, lerp(-10, -2, k), 10, lerp(6, 14, k), lerp(0, 14, k), 5, lerp(-14, -2, k), 0, T); sh.focus(4, 0, -8);
    return { popups: P(T, 57.67, 'BUT WAIT...', '#ffffff', .13, true, .7).concat(P(T, 58.4, 'WHY IS BELLA RUNNING?', '#ff8fe0', .13, true)), punch: T > 58.35 ? 58.4 : 57.67, vignette: .4 };
  } };
});
// 35 Her squeaky song – #1 on the world chart board
S(59.98, 61.6, () => {
  const sh = makeShell({ sky: 0x10142e, fog: null, sun: .8, hemi: .8 }); const { scene } = sh; const camera = sh.camera; room(scene, 50, 40, 20, 0x2a2140, M(0x222222));
  const bd = sign('WORLD TOP HITS\n#1 "EEP EEP"\nBELLA GRANDE', 12, 9, '#111111', '#ffd23a', { border: '#ff2d55' }); bd.position.set(0, 9, -10); scene.add(bd); const n1 = sign('#1', 4, 4, '#ff2d55', '#ffffff'); n1.position.set(5.5, 14, -9.5); scene.add(n1); const lt = new THREE.PointLight(0xffd23a, 200, 40); lt.position.set(0, 10, 2); scene.add(lt); const cf = confettiSystem(scene, 40, V(0, 16, -6), [0xffd23a, 0xffffff]);
  return { ...sh, update(T) {
    n1.rotation.z = Math.sin(T * 5) * .2; n1.scale.setScalar(T > 61.27 ? 1.3 : 1); cf(T - 61.3);
    const k = easeOut(seg(T, 59.98, 61.6)); look(camera, lerp(-4, 1, k), 9.5, lerp(14, 18, k), 0, 9.5, -10, shake(T, 61.3, .2, .4), T); sh.focus(0, 0, -6);
    return { popups: P(T, 60.05, 'HER SQUEAKY SONG...', '#ff8fe0', .13, true, 1.2).concat(P(T, 61.27, 'NUMBER ONE!', '#ffd23a', .13, true)), punch: T > 61.2 ? 61.27 : 60.05, vignette: .35 };
  } };
});
// 36 …in the whole world – the town dances to "eep eep" on a giant screen
S(61.6, 63.1, () => {
  const { sh, scene, crowd } = city({ seed: 36, crowd: 14, cx0: -22, cx1: 22, cz: 6, cry: Math.PI, sky: 0xffc58a }); const camera = sh.camera; const sc = screen(scene, 0, 16, -14, 24, 13.5, tvTex(true));
  return { ...sh, update(T) {
    crowd(T, 4); const k = ease(seg(T, 61.6, 63.1)); look(camera, lerp(10, -6, k), lerp(4, 7, k), lerp(26, 22, k), 0, 10, -8, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 61.62, 'IN THE WHOLE WORLD!', '#ffffff', .13, true), punch: 61.62 };
  } };
});
// 37 And she wants to keep it forever! – Bella flees down the street, Rosa chasing
S(63.1, 64.6, () => {
  const { sh, scene, crowd } = city({ seed: 37, crowd: 6, cx0: -10, cx1: 30, cz: -9, sky: 0xffb38a }); const camera = sh.camera; const b = bella('grin'); scene.add(b.g); const gd = goldDisc(b.armR); gd.position.set(0, -2.1, .8); const r = rosa('angry'); scene.add(r.g);
  return { ...sh, update(T) {
    const u = T - 63.1; b.g.position.set(u * 13, 0, 1); b.g.rotation.y = HALF; runPose(b, T * 13); b.armR.rotation.x = -2.8; r.g.position.set(u * 13 - 8, 0, 2); r.g.rotation.y = HALF; runPose(r, T * 15); r.armR.rotation.x = -1.6; crowd(T, 2);
    look(camera, u * 13 + 8, 4.5, 15, u * 13 - 2, 4, 1, .08, T); sh.focus(u * 13, 0, 0);
    return { popups: P(T, 63.12, 'SHE WANTS TO KEEP IT...', '#ffffff', .13, true, .85).concat(P(T, 63.97, 'FOREVER!', '#ff8fe0', .13, true)), punch: T > 63.9 ? 63.97 : 63.12, speed: .3 };
  } };
});
// 38 Who should Rosa high-five next? – Rosa raises her hand to the viewer
S(64.6, 66.1, () => {
  const { sh, scene, crowd } = city({ seed: 38, crowd: 8, cx0: -16, cx1: 16, cz: -6, sky: 0xffb38a }); const camera = sh.camera; const r = rosa('grin'); r.g.position.set(0, 0, 4); scene.add(r.g); const bu = burst(scene, 0xff5fa2);
  return { ...sh, update(T) {
    idlePose(r, T, .3); r.armR.rotation.x = -2.9; r.armR.rotation.z = .3; crowd(T, 0); bu(((T - 64.7) % .9), V(1.4, 8.4, 4.2), camera, .5);
    const k = ease(seg(T, 64.6, 66.1)); look(camera, lerp(-3, 2, k), lerp(4.5, 5.5, k), lerp(14, 11, k), 0, 5.4, 4, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 64.62, 'WHO\'S NEXT?', '#ffd23a', .13, true), punch: 64.62 };
  } };
});
// 39 end – sunset town, Rosa and crowd high-fiving, end card
S(66.1, 68.0, () => {
  const { sh, scene, crowd } = city({ seed: 39, crowd: 12, cx0: -20, cx1: 20, cz: 0, sky: 0xffb38a }); const camera = sh.camera; const r = rosa('grin'); r.g.position.set(0, 0, 6); scene.add(r.g); const cf = confettiSystem(scene, 40, V(0, 12, 0));
  return { ...sh, update(T) {
    crowd(T, 1); cheerPose(r, T * .6); cf((T - 66.1) % 2);
    const k = ease(seg(T, 66.1, 68.0)); look(camera, lerp(-6, 6, k), lerp(5, 8, k), lerp(22, 24, k), 0, 7, 0, 0, T); sh.focus(0, 0, 0);
    return { endcard: T - 66.6, popups: P(T, 66.12, 'FOLLOW FOR PART 2!', '#ffd23a', .3, false, 1.1), punch: 66.12 };
  } };
});
