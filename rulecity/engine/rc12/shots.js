// RC12 – In a town where the richest person is the one who sleeps the most (English, timed to rc12/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, COP, pick, confettiSystem, room, checkerTex } from '../kit.js';

export const TOTAL = 71.6;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });
const P = (T, t0, text, color, y = .14, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const BENNY = { skin: SKINS.tan, shirt: 0x8fc4ff, pants: 0x8fc4ff, hair: 'curly', hairColor: 0x5a3825, shoes: 0xffffff, face: 'tired' };
const MAYOR = { skin: SKINS.pale, shirt: 0x5a2a7a, sleeve: 0x5a2a7a, pants: 0x1b1b1b, tie: 0xffd23a, hair: 'tophat', mustache: true, face: 'happy' };
const LANDLORD = { skin: SKINS.light, shirt: 0x6d4c41, vest: 0x3a2a20, pants: 0x2b2b2b, hair: 'side', hairColor: 0x888888, mustache: true, glasses: true, face: 'angry' };
const GRANNY = { skin: SKINS.tan, shirt: 0xd98cb3, pants: 0x6d4c41, dress: 0xd98cb3, hair: 'bun', hairColor: 0xdddddd, glasses: true, face: 'calm' };
const DCOLS = [0xf0b23a, 0x4f7fd9, 0x3fae6a, 0xe8503f, 0x9b6bd6, 0x2fa3a8, 0xe2725b];
const NCOLS = [0x5a4f8a, 0x3f5f8a, 0x4a7a6a, 0x8a5a6a, 0x6a6a9a, 0x3a6a8a];
const GOLD = 0xffc83a;

// ---------- helpers ----------
function moon(scene, x = -40, y = 70, z = -120) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6c8 })); m.position.set(x, y, z); scene.add(m);
  const r = rng(4); for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.35 + r() * .3, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.position.set((r() - .5) * 360, 40 + r() * 120, -150 - r() * 60); scene.add(s); }
  return m;
}
function nightShell(shadow = 30) {
  const sh = makeShell({ sky: 0x1b2350, fog: [120, 420], sun: 1.1, hemi: 1.0, shadowSize: shadow });
  sh.sun.color.setHex(0xbcd0ff); sh.hemi.color.setHex(0x9fb4ff); sh.hemi.groundColor.setHex(0x40406a); return sh;
}
function town(night = false, o = {}) {
  const sh = night ? nightShell(o.shadow ?? 30) : makeShell({ sky: 0x9fd6f7, fog: [150, 480], shadowSize: o.shadow ?? 40 }); const { scene } = sh;
  ground(scene, night ? 0x5a5f6e : 0xcfc4ae, 1200); patch(scene, 0, 12, 1200, 10, night ? 0x3a3e48 : 0x5f6670, .02);
  for (let x = -300; x < 300; x += 8) patch(scene, x, 12, 3.5, .35, 0xdddddd, .03);
  const C = night ? NCOLS : DCOLS;
  for (let i = 0; i < 16; i++) building(scene, -90 + i * 12, -10, 11, 12 + (i * 5) % 9, 10, C[i % C.length]);
  for (let i = 0; i < 14; i++) building(scene, -84 + i * 13, 40, 12, 12 + (i * 3) % 9, 10, C[(i + 2) % C.length]);
  if (night) { for (let x = -60; x <= 60; x += 20) { lamp(scene, x, 6.5); const l = new THREE.PointLight(0xffd890, 30, 18); l.position.set(x, 7, 7); scene.add(l); } moon(scene); }
  else[-30, -6, 18, 42].forEach(x => tree(scene, x, -3, 0x3fae4a, .9));
  return { sh, scene };
}
function lieDown(c, x, y, z, ry = 0) { c.g.rotation.order = 'YXZ'; c.g.position.set(x, y, z); c.g.rotation.set(-Math.PI / 2, ry, 0); }
function bed(parent, x, z, col = 0x4f7fd9, w = 5, l = 9, frame = 0x8a5a3a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const fm = frame === GOLD ? M(GOLD, { metalness: .55, roughness: .3 }) : frame;
  box(g, w, 1.6, l, fm, 0, .8, 0, .1); box(g, w - .2, .6, l - .2, 0xffffff, 0, 1.9, 0, .2); box(g, w - .1, .5, l * .6, col, 0, 2.3, l * .18, .2);
  box(g, w - .8, .6, 1.6, 0xffffff, 0, 2.4, -l / 2 + 1.2, .25); box(g, w, 3.5, .5, fm, 0, 1.75, -l / 2, .1);
  return g;
}
const zTex = canvasTex(128, 128, g => { g.font = `700 100px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a2a5a'; g.strokeText('Z', 64, 66); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 66); });
function zzz(scene, n = 4) {
  const ps = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false })); scene.add(s); ps.push(s); }
  return (T, x, y, z, on = true, sc = 1) => ps.forEach((s, i) => { s.visible = on; if (!on) return; const u = (T * .45 + i / n) % 1; s.position.set(x + u * 2.2 + Math.sin(T * 3 + i) * .3, y + u * 4, z); s.scale.setScalar((.6 + u * 1.2) * sc); s.material.opacity = Math.min(1, u * 5, (1 - u) * 4); });
}
const billTex = canvasTex(128, 64, g => { g.fillStyle = '#3fae4a'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#1e6a2a'; g.lineWidth = 6; g.strokeRect(5, 5, 118, 54); g.fillStyle = '#e8ffe0'; g.font = `700 44px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 64, 34); });
function moneyRain(scene, n, area) {
  const r = rng(21); const ps = []; const mat = new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide });
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .7), mat); m.castShadow = true; scene.add(m); ps.push({ m, x: (r() - .5) * area.w, z: (r() - .5) * area.d, o: r(), s: r() * 6 + 2 }); }
  return (T, on = true) => ps.forEach(p => { p.m.visible = on; if (!on) return; const u = (T * .35 + p.o) % 1; p.m.position.set(area.x + p.x + Math.sin(T * 2 + p.s) * .8, area.y - u * area.y, area.z + p.z); p.m.rotation.set(T * p.s * .5, T * p.s * .3, Math.sin(T * 3 + p.s)); });
}
function alarmClock(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .9, 28), M(0xe8403a)); body.rotation.x = Math.PI / 2; g.add(body);
  const ft = canvasTex(256, 256, c => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 12; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.moveTo(128, 128); c.lineTo(185, 150); c.stroke(); c.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * 7 * .897; c.fillRect(124 + Math.cos(a) * 100, 124 + Math.sin(a) * 100, 8, 8); } });
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.3, 28), new THREE.MeshBasicMaterial({ map: ft })); face.position.z = .47; g.add(face);
  const bells = [-1, 1].map(sx => { const b = new THREE.Mesh(new THREE.SphereGeometry(.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffd23a, { metalness: .5, roughness: .3 })); b.position.set(sx * .9, 1.3, 0); b.rotation.z = -sx * .5; g.add(b); return b; });
  [-1, 1].forEach(sx => box(g, .2, .8, .2, 0x333333, sx * 1.0, -1.5, 0, .05));
  g.userData.ring = (T, on) => { g.rotation.z = on ? Math.sin(T * 60) * .12 : 0; g.position.x = x + (on ? Math.sin(T * 47) * .08 : 0); };
  return g;
}
function sheep(parent) {
  const g = new THREE.Group(); parent.add(g);
  const wool = M(0xf8f8f8, { flatShading: true });
  [[0, 0, 0, 1.1], [.8, .1, .3, .8], [-.8, .1, -.2, .8], [.2, .6, -.3, .8], [-.3, .5, .4, .75]].forEach(([a, b, c, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), wool); m.position.set(a, 2 + b, c); m.castShadow = true; g.add(m); });
  box(g, .8, .9, .8, 0x2a2a2a, 1.5, 2.3, 0, .2); box(g, .5, .2, .1, 0xffffff, 1.9, 2.5, .3, .03).visible = false;
  const legs = [[-.6, -.4], [-.6, .4], [.6, -.4], [.6, .4]].map(([a, b]) => box(g, .3, 1.2, .3, 0x2a2a2a, a, .8, b, .05));
  return g;
}
function vaultRoom(o = {}) {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: o.sun ?? 1.5, hemi: o.hemi ?? 1.3, shadowSize: 22 }); const { scene } = sh;
  const ft = checkerTex('#9aa3ad', '#7d8691', 10); ft.repeat.set(4, 4);
  room(scene, 50, 40, 16, 0x8e98a4, new THREE.MeshStandardMaterial({ map: ft }));
  // round vault door on back wall
  const door = new THREE.Group(); door.position.set(0, 7.5, -19.6); scene.add(door);
  const d = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 1.2, 40), M(0xb8c0c8, { metalness: .7, roughness: .3 })); d.rotation.x = Math.PI / 2; door.add(d);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.6, 24), M(0x7a828a, { metalness: .7, roughness: .3 })); hub.rotation.x = Math.PI / 2; door.add(hub);
  const wheel = new THREE.Group(); wheel.position.z = .9; door.add(wheel); for (let i = 0; i < 3; i++) { const s = box(wheel, 5.2, .35, .35, 0x7a828a, 0, 0, 0, .05); s.rotation.z = i * Math.PI / 3; }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; box(door, .9, .9, .5, 0x9aa2aa, Math.cos(a) * 5.4, Math.sin(a) * 5.4, .8, .1); }
  const s = sign('VAULT', 7, 1.6, '#2b3440', '#ffd23a'); s.position.set(0, 15, -19.7); scene.add(s);
  return { sh, scene, door, wheel };
}
function guard() { return makeChar({ skin: pick([SKINS.light, SKINS.brown, SKINS.tan, SKINS.dark]), shirt: 0x2b2b2b, pants: 0x1b1b1b, hair: 'cap', capColor: 0x111111, badge: true, face: 'angry' }); }

// ---------- 1. Hook: sleepers get rich (0 - 3.3) ----------
S(0, 3.3, () => {
  const W = town(false); const { sh, scene } = W; const camera = sh.camera;
  bed(scene, 0, 4, 0xd94f8a, 6, 9, GOLD);
  const rich = makeChar({ ...MAYOR, shirt: 0xd94f8a, sleeve: 0xd94f8a, face: 'sleep' }); scene.add(rich.g); lieDown(rich, 0, 2.6, 7.6);
  const z = zzz(scene, 4); const rain = moneyRain(scene, 40, { x: 0, y: 16, z: 4, w: 22, d: 14 });
  const s = sign('RICHEST', 6, 1.6, '#ffd23a', '#7a4a00'); s.position.set(0, 4.5, -.6); scene.add(s);
  return {
    ...sh, update(T) {
      resetPose(rich); rich.setFace('sleep'); rich.hips.position.y = 2 + Math.sin(T * 2.5) * .05;
      z(T, .4, 4.2, 1.8); rain(T);
      const k = ease(T / 3.3); look(camera, lerp(-8, 6, k), lerp(14, 10, k), lerp(22, 20, k), 0, 2.5, 3.5);
      sh.focus(0, 0, 4);
      return { popups: [...P(T, .3, 'SLEEP = MONEY', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 2. Alarm clocks are a crime (3.3 - 5.75) ----------
S(3.3, 5.75, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 14 }); const { scene, camera } = sh;
  const ft = checkerTex('#f2e6d0', '#e0cfb0', 8); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0xffe0a0, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 6, 3, 4, 0x8a5a3a, 0, 1.5, -4, .1);
  const clk = alarmClock(scene, 0, 4.6, -4, 1);
  const cop = COP(); cop.g.position.set(-5, 0, 0); cop.g.rotation.y = .7; scene.add(cop.g);
  const cuffs = new THREE.Mesh(new THREE.TorusGeometry(.7, .15, 8, 20), M(0xcccccc, { metalness: .8, roughness: .2 })); scene.add(cuffs);
  return {
    ...sh, update(T) {
      const caught = T > 4.6;
      clk.userData.ring(T, !caught);
      if (caught) { const k = easeOut(seg(T, 4.6, 5.0)); clk.position.set(lerp(0, -2.6, k), lerp(4.6, 5.2, k), lerp(-4, -1.2, k)); clk.rotation.z = Math.sin(T * 9) * .2; }
      const w = seg(T, 3.3, 4.4); cop.g.position.x = lerp(-9, -4.2, w); cop.g.position.z = lerp(2, 0, w);
      if (w < 1) runPose(cop, T * 12, .8); else { resetPose(cop); cop.armR.rotation.x = -1.6; cop.armL.rotation.x = -1.2; }
      cop.setFace('angry');
      cuffs.visible = caught; cuffs.position.set(clk.position.x + .4, clk.position.y - 1.6, clk.position.z + .5); cuffs.rotation.set(1.2, T * 2, 0);
      look(camera, lerp(2, 0, seg(T, 3.3, 5.75)), 6, lerp(14, 11, seg(T, 3.3, 5.75)), -1, 4.2, -3, caught ? 0 : .06, T);
      sh.focus(0, 0, -3);
      return { popups: [...P(T, 3.4, 'ALARM CLOCK', '#ffffff', .13, true, 1.25), ...P(T, 4.65, 'ILLEGAL!', '#ff3b30', .13, true)] };
    }
  };
});

// ---------- 3. Every minute = $1 (5.75 - 9.35) ----------
S(5.75, 9.35, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.2, hemi: 1.1, shadowSize: 14 }); const { scene, camera } = sh;
  const ft = checkerTex('#c9b8e8', '#b5a2d8', 8); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0x8fa8e0, new THREE.MeshStandardMaterial({ map: ft }));
  bed(scene, 0, 0, 0xffb03a);
  const sl = makeChar({ skin: SKINS.light, shirt: 0xff7fae, pants: 0xff7fae, hair: 'long', hairColor: 0xc0392b, face: 'sleep' }); scene.add(sl.g); lieDown(sl, 0, 2.6, 2.4);
  // bank display
  const disp = new THREE.Group(); disp.position.set(6, 7, -11.5); scene.add(disp);
  box(disp, 8, 3.4, .4, 0x1a1a2a, 0, 0, 0, .1);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.8), new THREE.MeshBasicMaterial({ color: 0xffffff })); scr.position.z = .22; disp.add(scr);
  const tex = []; for (let i = 0; i <= 4; i++) tex.push(canvasTex(512, 192, g => { g.fillStyle = '#0d2a12'; g.fillRect(0, 0, 512, 192); g.fillStyle = '#4dff7a'; g.font = `700 120px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$' + (100 + i), 256, 100); }));
  const z = zzz(scene, 4);
  return {
    ...sh, update(T) {
      resetPose(sl); sl.setFace('sleep');
      const i = Math.min(4, Math.floor(seg(T, 6.4, 9.0) * 5)); scr.material.map = tex[i]; scr.material.needsUpdate = true;
      z(T, .5, 4, -1.5);
      const k = ease(seg(T, 5.75, 9.35)); look(camera, lerp(-8, -6, k), lerp(9, 10, k), lerp(14, 11, k), 2, 4.5, -3);
      sh.focus(0, 0, 0);
      const pops = []; [6.5, 7.3, 8.1, 8.9].forEach((t0, j) => { if (T > t0 && T < t0 + .7) pops.push({ text: '+$1', color: '#4dff7a', y: .34 - (T - t0) * .12, t0, big: false }); });
      return { popups: [...pops, ...P(T, 5.85, '1 MINUTE = $1', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 4. Kids beg to go to bed (9.35 - 11.25) ----------
S(9.35, 11.25, () => {
  const W = town(false, { shadow: 30 }); const { sh, scene } = W; const camera = sh.camera;
  const kids = []; [[-4.5, 0xff5fa2], [-1.5, 0x3dd16b], [1.5, 0xf2c230], [4.5, 0x2f7bd8]].forEach(([x, c], i) => { const k = makeChar({ skin: pick(Object.values(SKINS)), shirt: c, pants: c, hair: pick(['spiky', 'bun', 'curly', 'side']), hairColor: pick([0x2a1d14, 0x8a4b20, 0xf2c26b]), face: 'grin' }); k.g.scale.setScalar(.7); k.g.position.set(x, 0, 8); scene.add(k.g); kids.push(k); });
  const dad = makeChar({ skin: SKINS.light, shirt: 0x34495e, pants: 0x23314d, hair: 'side', face: 'shock', glasses: true }); dad.g.position.set(0, 0, 3); scene.add(dad.g);
  const s = sign('BEDTIME?!\nPLEASE!', 5, 2.4, '#ffffff', '#e8403a'); scene.add(s);
  return {
    ...sh, update(T) {
      kids.forEach((k, i) => { resetPose(k); const j = Math.abs(Math.sin(T * 8 + i)); k.hips.position.y = 2 + j * .6; k.armL.rotation.z = -2.6 + Math.sin(T * 10 + i) * .3; k.armR.rotation.z = 2.6 - Math.sin(T * 10 + i) * .3; k.g.rotation.y = (i - 1.5) * -.15; k.setFace(i % 2 ? 'grin' : 'love'); });
      idlePose(dad, T); dad.setFace('shock'); dad.armL.rotation.z = -.5; dad.armR.rotation.z = .5;
      s.position.set(-1.5, 6.6 + Math.sin(T * 6) * .2, 8.4); s.rotation.y = 0;
      const k = ease(seg(T, 9.35, 11.25)); look(camera, lerp(-3, 3, k), 5.5, lerp(27, 24, k), 0, 4, 5);
      sh.focus(0, 0, 4);
      return { popups: [...P(T, 9.45, 'KIDS BEG FOR BED', '#7fd0ff', .13, true)] };
    }
  };
});

// ---------- 5. Golden nap statues (11.25 - 14.1) ----------
S(11.25, 14.1, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [150, 480], shadowSize: 30 }); const { scene, camera } = sh;
  ground(scene, 0x6fbf5a, 1200); patch(scene, 0, 0, 14, 60, 0xd8c8a0, .02);
  [-14, 14].forEach(x => [-20, -6, 8].forEach(z => tree(scene, x, z, 0x3fae4a, 1.1)));
  box(scene, 12, 3, 8, 0xeeeeee, 0, 1.5, -4, .2);
  const gm = M(GOLD, { metalness: .8, roughness: .25 });
  const st = makeChar({ skin: GOLD, shirt: GOLD, pants: GOLD, hair: 'nightcap', face: 'sleep', shoes: GOLD }); st.g.traverse(m => { if (m.isMesh && m !== st.faceMesh) m.material = gm; }); scene.add(st.g); lieDown(st, 0, 3.5, -1.3, 0); st.g.rotation.y = Math.PI / 2; st.g.position.set(2.7, 3.5, -4);
  const pl = sign('NAP CHAMPION\n47 HOURS', 7, 2.2, '#3a2a10', '#ffd23a'); pl.position.set(0, 1.5, .05); scene.add(pl);
  const ppl = []; [[-8, 3], [8, 3], [-10, 6], [10, 6]].forEach(([x, z], i) => { const c = randomChar('love'); c.g.position.set(x, 0, z); c.g.rotation.y = Math.PI + (x < 0 ? -.7 : .7); scene.add(c.g); ppl.push(c); });
  const sp = []; const r = rng(3); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.25, 0), new THREE.MeshBasicMaterial({ color: 0xfff2a0 })); scene.add(m); sp.push({ m, a: r() * 7, x: (r() - .5) * 8, y: 3 + r() * 4 }); }
  return {
    ...sh, update(T) {
      ppl.forEach((c, i) => { resetPose(c); c.armL.rotation.z = -2.6 + Math.sin(T * 8 + i) * .2; c.armR.rotation.z = 2.6; c.setFace('love'); });
      sp.forEach(p => { p.m.position.set(p.x, p.y + Math.sin(T * 2 + p.a) * .5, -2.5); p.m.scale.setScalar(.5 + .5 * Math.abs(Math.sin(T * 4 + p.a))); });
      const k = ease(seg(T, 11.25, 14.1)); look(camera, lerp(8, -6, k), lerp(9, 10, k), lerp(18, 17, k), 0, 3.5, -3);
      sh.focus(0, 0, -2);
      return { popups: [...P(T, 11.4, 'GOLDEN STATUE', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 6. Bank vault full of beds (14.1 - 17.1) ----------
S(14.1, 17.1, () => {
  const V = vaultRoom(); const { sh, scene } = V; const camera = sh.camera;
  const cols = [0xd94f8a, 0x4f7fd9, 0x3fae6a, 0xf0b23a, 0x9b6bd6, 0xe8503f];
  const z = zzz(scene, 8); const sleepers = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = -15 + i * 10, zz = -6 + r * 13; bed(scene, x, zz, cols[(i + r * 2) % 6]); const c = randomChar('sleep'); scene.add(c.g); lieDown(c, x, 2.6, zz + 2.4); sleepers.push(c); }
  const gold = []; for (let i = 0; i < 6; i++) gold.push(box(scene, 2, 1, 1, M(GOLD, { metalness: .8, roughness: .3 }), 18 + (i % 3) * .1, .5 + Math.floor(i / 3), -14 + (i % 3) * 1.1, .05));
  return {
    ...sh, update(T) {
      sleepers.forEach(c => { resetPose(c); c.setFace('sleep'); });
      z(T, -4.5, 4, -9);
      const k = ease(seg(T, 14.1, 17.1)); look(camera, lerp(-6, 6, k), lerp(14, 12, k), lerp(19, 17, k), 0, 2, -3);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 14.2, 'BANK VAULT', '#ffffff', .13, true, 1.6), ...P(T, 15.7, '= BEDROOM', '#7fd0ff', .23, false)] };
    }
  };
});

// ---------- 7. Coffee in dark alleys (17.1 - 21.25) ----------
S(17.1, 21.25, () => {
  const sh = nightShell(20); const { scene, camera } = sh; sh.scene.background.setHex(0x10142a); sh.scene.fog.color.setHex(0x10142a);
  ground(scene, 0x3a3e48, 400);
  for (let i = 0; i < 6; i++) { building(scene, -7, -40 + i * 12, 6, 18 + (i % 3) * 4, 11, NCOLS[i % 6]); building(scene, 7, -40 + i * 12, 6, 16 + (i % 2) * 5, 11, NCOLS[(i + 3) % 6]); }
  const bulb = new THREE.PointLight(0xffb060, 60, 20); bulb.position.set(0, 7, 2); scene.add(bulb);
  const bl = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd090 })); bl.position.copy(bulb.position); scene.add(bl);
  const dealer = makeChar({ skin: SKINS.brown, shirt: 0x222222, pants: 0x222222, hair: 'cap', capColor: 0x111111, glasses: true, face: 'neutral' }); dealer.g.position.set(-1.5, 0, 0); dealer.g.rotation.y = .5; scene.add(dealer.g);
  const buyer = makeChar({ skin: SKINS.light, shirt: 0xf2c230, pants: 0x23314d, hair: 'spiky', hairColor: 0xf2c26b, face: 'tired' }); buyer.g.position.set(2.5, 0, 1.5); buyer.g.rotation.y = -1.6; scene.add(buyer.g);
  const cup = new THREE.Group(); scene.add(cup); const cm = new THREE.Mesh(new THREE.CylinderGeometry(.45, .35, 1, 16), M(0xffffff)); cup.add(cm); box(cup, .95, .12, .95, 0x7a4a2a, 0, .5, 0, .05); box(cup, .92, .35, .92, 0x6d4c41, 0, 0, 0, .05);
  const steam = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.25, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); scene.add(m); steam.push(m); }
  return {
    ...sh, update(T) {
      idlePose(dealer, T); dealer.armR.rotation.x = -1.3; dealer.head.rotation.y = Math.sin(T * 3) * .5;
      idlePose(buyer, T); buyer.armL.rotation.x = -1.2; buyer.setFace(T > 19.2 ? 'love' : 'tired');
      const give = seg(T, 18.8, 19.6); const hx = lerp(-.3, 1.4, give);
      cup.position.set(hx, 3.0, lerp(.8, 1.4, give));
      steam.forEach((m, i) => { const u = (T * .6 + i / 5) % 1; m.position.set(cup.position.x + Math.sin(T * 3 + i) * .2, cup.position.y + .6 + u * 2, cup.position.z); m.material.opacity = .5 * (1 - u); m.scale.setScalar(.6 + u); });
      bl.material.color.setHex(Math.sin(T * 13) > .85 ? 0x806040 : 0xffd090); bulb.intensity = Math.sin(T * 13) > .85 ? 10 : 60;
      const k = ease(seg(T, 17.1, 21.25)); look(camera, lerp(2, .5, k), lerp(6, 4.2, k), lerp(26, 9, k), .4, 3.4, .6);
      sh.focus(0, 0, 0);
      return { vignette: .55, popups: [...P(T, 17.2, 'COFFEE?', '#c98a4a', .13, true, 1.9), ...P(T, 19.2, 'BLACK MARKET!', '#ff3b30', .13, true)] };
    }
  };
});

// ---------- 8. Benny can't sleep (21.25 - 26.05) ----------
S(21.25, 26.05, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: .7, hemi: .7, shadowSize: 12 }); const { scene, camera } = sh;
  sh.hemi.color.setHex(0x8fa0ff); sh.sun.color.setHex(0x9fb0ff);
  const ft = checkerTex('#5a5f80', '#4a4f70', 8); ft.repeat.set(3, 3); room(scene, 26, 22, 11, 0x4a5a8a, new THREE.MeshStandardMaterial({ map: ft }));
  bed(scene, 0, 0, 0x7a6a5a, 5, 9, 0x6a5a4a);
  const b = makeChar(BENNY); scene.add(b.g); lieDown(b, 0, 2.6, 2.4);
  const clk = alarmClock(scene, 4.2, 3.2, -3, .55); box(scene, 2.4, 2.4, 2.4, 0x6a5a4a, 4.2, 1.2, -3, .1);
  const ct = []; for (let i = 0; i < 4; i++) ct.push(canvasTex(256, 128, g => { g.fillStyle = '#111'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff3b30'; g.font = `700 80px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['01:00', '02:00', '03:00', '04:00'][i], 128, 68); }));
  const dclock = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshBasicMaterial({ map: ct[0] })); dclock.position.set(-4, 8, -10.9); scene.add(dclock);
  return {
    ...sh, update(T) {
      resetPose(b); b.setFace(T > 23.3 ? 'shock' : 'tired'); b.head.rotation.y = Math.sin(T * 2) * .3;
      b.armL.rotation.z = -.2 + Math.sin(T * 5) * .1;
      dclock.material.map = ct[Math.min(3, Math.floor(seg(T, 21.5, 25.5) * 4))]; dclock.material.needsUpdate = true;
      const k = ease(seg(T, 21.25, 26.05)); look(camera, lerp(5, 2, k), lerp(11, 7.6, k), lerp(9, 6, k), 0, 2.8, -1.8);
      sh.focus(0, 0, 0);
      return { vignette: .45, popups: [...P(T, 21.4, 'BENNY', '#8fc4ff', .13, true, 1.8), ...P(T, 23.3, "CAN'T SLEEP!", '#ff3b30', .13, true)] };
    }
  };
});

// ---------- 9. Poorest guy, landlord tomorrow (26.05 - 29.75) ----------
S(26.05, 29.75, () => {
  const W = town(false, { shadow: 25 }); const { sh, scene } = W; const camera = sh.camera;
  // tiny shack
  const sh2 = new THREE.Group(); sh2.position.set(0, 0, 0); scene.add(sh2);
  box(sh2, 7, 5, 6, 0x9a7a5a, 0, 2.5, -1, .1); const roof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 3, 4), M(0x6a4a3a, { flatShading: true })); roof.position.set(0, 6.4, -1); roof.rotation.y = Math.PI / 4; sh2.add(roof);
  box(sh2, 1.8, 3.2, .2, 0x5a3a2a, 0, 1.6, 2.05, .05); box(sh2, 1.4, 1.2, .2, 0x9fd2ff, 2.2, 3.2, 2.05, .05);
  const b = makeChar({ ...BENNY, face: 'tired' }); b.g.position.set(-2.2, 0, 4.4); scene.add(b.g);
  const ll = makeChar(LANDLORD); ll.g.position.set(3.6, 0, 4.2); ll.g.rotation.y = -1.2; scene.add(ll.g);
  const bill = sign('RENT\nDUE!', 1.8, 2.2, '#ffffff', '#e8403a', { border: '#e8403a' }); scene.add(bill);
  const pocket = sign('$0', 1.6, 1, '#3a3a3a', '#ff6a6a'); scene.add(pocket);
  return {
    ...sh, update(T) {
      idlePose(b, T); b.setFace(T > 27.9 ? 'shock' : 'tired'); b.g.rotation.y = .5;
      b.armL.rotation.x = -1.3; pocket.position.set(-2.2 + .3, 3.0, 5.8); pocket.visible = T < 27.9;
      const arr = seg(T, 27.6, 28.6); ll.g.position.x = lerp(9, 2.4, arr); if (arr < 1) runPose(ll, T * 11, .7); else { resetPose(ll); ll.armR.rotation.x = -1.6; }
      ll.setFace('angry'); bill.position.set(ll.g.position.x - .6, 3.7, 5.5); bill.visible = arr > 0; bill.rotation.y = -.2;
      const k = ease(seg(T, 26.05, 29.75)); look(camera, lerp(-4, 1, k), lerp(5, 5.6, k), lerp(17, 15, k), 0, 3.4, 3);
      sh.focus(0, 0, 3);
      return { popups: [...P(T, 26.2, 'POOREST GUY', '#ffffff', .13, true, 1.6), ...P(T, 28.0, 'LANDLORD!', '#ff3b30', .13, true)] };
    }
  };
});

// ---------- 10. Tried everything: sheep + milk (29.75 - 33.72) ----------
S(29.75, 33.72, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: .8, hemi: .9, shadowSize: 14 }); const { scene, camera } = sh;
  sh.hemi.color.setHex(0x9fb0ff);
  const ft = checkerTex('#5a5f80', '#4a4f70', 8); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0x4a5a8a, new THREE.MeshStandardMaterial({ map: ft }));
  bed(scene, 0, 0, 0x7a6a5a, 5, 9, 0x6a5a4a);
  const b = makeChar(BENNY); scene.add(b.g);
  const sheeps = [0, 1, 2, 3].map(() => sheep(scene));
  const milk = new THREE.Group(); scene.add(milk); const mg = new THREE.Mesh(new THREE.CylinderGeometry(.45, .4, 1.4, 16), M(0xffffff, { transparent: true, opacity: .9 })); milk.add(mg);
  const cnt = []; for (let i = 1; i <= 4; i++) cnt.push(i);
  return {
    ...sh, update(T) {
      const milkOn = T > 32.8;
      // Benny sits up in bed
      b.g.rotation.set(0, 0, 0); b.g.position.set(0, .4, 1.2); resetPose(b); b.legL.rotation.x = -1.5; b.legR.rotation.x = -1.5; b.hips.position.y = 2;
      b.setFace(milkOn ? 'neutral' : 'tired'); b.head.rotation.y = milkOn ? 0 : Math.sin(T * 2.5) * .6;
      if (milkOn) { b.armR.rotation.x = -1.9; b.head.rotation.x = -.3; milk.visible = true; milk.position.set(1.0, 5.5, 2.6); milk.rotation.x = -.6; } else milk.visible = false;
      sheeps.forEach((s, i) => { const u = ((T - 29.9) * .7 - i * .25); s.visible = u > 0 && u < 1 && !milkOn; const uu = clamp(u); s.position.set(lerp(-12, 12, uu), Math.sin(uu * Math.PI) * 7, -4); s.rotation.z = (.5 - uu) * .6; });
      const k = ease(seg(T, 29.75, 33.72)); look(camera, lerp(0, 2, k), lerp(7, 7, k), lerp(20, milkOn ? 11 : 18, k), 0, 4, 0);
      sh.focus(0, 0, 0);
      const n = Math.min(4, Math.max(0, Math.floor((T - 30.2) * 2.4)));
      return { vignette: .35, popups: [...(T > 31.75 && !milkOn ? [{ text: 'SHEEP #' + (n * 7 + 1), color: '#ffffff', y: .13, t0: 31.75, big: true }] : []), ...(T < 31.75 ? P(T, 29.85, 'TRIED EVERYTHING', '#ffd23a', .13, true) : []), ...P(T, 32.85, 'WARM MILK', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 11. Grandma lullaby – nothing worked (33.72 - 36.75) ----------
S(33.72, 36.75, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: .8, hemi: .9, shadowSize: 14 }); const { scene, camera } = sh;
  sh.hemi.color.setHex(0x9fb0ff);
  const ft = checkerTex('#5a5f80', '#4a4f70', 8); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0x4a5a8a, new THREE.MeshStandardMaterial({ map: ft }));
  bed(scene, 0, 0, 0x7a6a5a, 5, 9, 0x6a5a4a);
  const b = makeChar(BENNY); scene.add(b.g); lieDown(b, 0, 2.6, 2.4);
  const gm = makeChar(GRANNY); gm.g.position.set(-4.5, 0, 0); gm.g.rotation.y = Math.PI / 2; scene.add(gm.g);
  const notesT = canvasTex(128, 128, g => { g.font = `700 100px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23a'; g.fillText('♪', 64, 66); });
  const ns = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: notesT, transparent: true, depthWrite: false })); scene.add(s); ns.push(s); }
  const z = zzz(scene, 3);
  return {
    ...sh, update(T) {
      const fail = T > 35.5;
      resetPose(b); b.setFace(fail ? 'angry' : 'tired');
      idlePose(gm, T); gm.setFace(fail ? 'sleep' : 'calm'); gm.hips.rotation.z = Math.sin(T * 2) * .08; gm.armR.rotation.x = -.8;
      if (fail) { gm.head.rotation.x = .4; z(T, -4.5, 6.5, .5); } else z(T, 0, 0, 0, false);
      ns.forEach((s, i) => { s.visible = !fail; const u = (T * .5 + i / 6) % 1; s.position.set(-3.5 + u * 4, 5.5 + u * 2.5 + Math.sin(T * 3 + i) * .3, .5); s.scale.setScalar(.9); s.material.opacity = Math.min(1, u * 5, (1 - u) * 4); });
      const k = ease(seg(T, 33.72, 36.75)); look(camera, lerp(5, 3, k), lerp(8, 8.5, k), lerp(12, 10, k), -1.5, 3.6, -.5);
      sh.focus(0, 0, 0);
      return { vignette: .35, popups: [...P(T, 33.8, 'LULLABY', '#ffd23a', .13, true, 1.7), ...P(T, 35.55, 'NOTHING WORKED', '#ff3b30', .13, true)] };
    }
  };
});

// ---------- 12. Midnight – sneaking to the bank (36.75 - 42.8) ----------
S(36.75, 42.8, () => {
  const W = town(true, { shadow: 30 }); const { sh, scene } = W; const camera = sh.camera;
  const bank = new THREE.Group(); bank.position.set(12, 0, -2); scene.add(bank);
  box(bank, 20, 13, 9, 0xe8e0d0, 0, 6.5, 0, .1); for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 10, 14), M(0xf8f4ea)); c.position.set(-8 + i * 4, 5, 5); c.castShadow = true; bank.add(c); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(12.5, 4, 3), M(0xf0ead8, { flatShading: true })); roof.rotation.set(Math.PI / 2, 0, 0); roof.scale.set(1, .3, 1); roof.position.set(0, 14.2, 3); bank.add(roof);
  const s = sign('BANK OF SLEEP', 11, 1.8, '#1a2a5a', '#ffd23a'); s.position.set(0, 11.2, 5.2); bank.add(s);
  const door = box(bank, 4, 6, .4, 0x5a3a20, 0, 3, 5.6, .05);
  const b = makeChar({ ...BENNY, face: 'determined' }); scene.add(b.g);
  return {
    ...sh, update(T) {
      const u = seg(T, 36.9, 41.6); const x = lerp(-14, 12, u);
      b.g.position.set(x, 0, lerp(9, 6.2, seg(T, 40.4, 41.6))); b.g.rotation.y = u < .95 ? Math.PI / 2 : Math.PI;
      // tiptoe
      resetPose(b); const ph = T * 7; b.legL.rotation.x = Math.sin(ph) * .5; b.legR.rotation.x = -Math.sin(ph) * .5; b.armL.rotation.x = -1.2; b.armR.rotation.x = -1.2; b.armL.rotation.z = -.4; b.armR.rotation.z = .4; b.hips.position.y = 2 + Math.abs(Math.cos(ph)) * .25; b.hips.rotation.x = .25;
      b.head.rotation.y = Math.sin(T * 3) * .7; b.setFace(T > 41.6 ? 'grin' : 'determined');
      door.position.x = T > 41.6 ? -2 * seg(T, 41.6, 42.2) : 0;
      const k = ease(seg(T, 36.75, 42.8)); look(camera, lerp(-12, 6, k), lerp(5, 7, k), lerp(26, 24, k), lerp(-10, 10, k), 4, 4);
      sh.focus(x, 0, 4);
      return { vignette: .4, popups: [...P(T, 36.85, 'MIDNIGHT', '#c9d4ff', .13, true, 2.2), ...P(T, 39.2, 'SNEAKING IN...', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 13. The mayor's golden bed – eyes close (42.8 - 47.42) ----------
S(42.8, 47.42, () => {
  const V = vaultRoom({ sun: .9, hemi: .8 }); const { sh, scene } = V; const camera = sh.camera; sh.hemi.color.setHex(0xa0b0ff);
  const gb = bed(scene, 0, 0, 0xd94f8a, 7, 10, GOLD);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.0, 1, 8, 1, true), M(GOLD, { metalness: .8, roughness: .2, side: THREE.DoubleSide })); crown.position.set(0, 4.6, -5); gb.add(crown);
  const glow = new THREE.PointLight(0xffd070, 40, 20); glow.position.set(0, 7, 2); scene.add(glow);
  const b = makeChar(BENNY); scene.add(b.g);
  const r = rng(9); const sp = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.22, 0), new THREE.MeshBasicMaterial({ color: 0xfff2a0 })); scene.add(m); sp.push({ m, a: r() * 7, x: (r() - .5) * 8, y: 3 + r() * 4, z: (r() - .5) * 8 }); }
  const z = zzz(scene, 4);
  return {
    ...sh, update(T) {
      const lie = T > 44.4;
      if (!lie) { b.g.rotation.set(0, 0, 0); b.g.position.set(-5 + seg(T, 42.8, 44.2) * 2, 0, 3); runPose(b, T * 7, .35); b.setFace('love'); b.g.rotation.y = Math.PI / 2; }
      else { resetPose(b); lieDown(b, 0, 2.6, 3.0); b.setFace(T > 46.4 ? 'sleep' : 'tired'); }
      z(T, .5, 4.3, -1.5, T > 46.6);
      sp.forEach(p => { p.m.position.set(p.x, p.y + Math.sin(T * 2 + p.a) * .4, p.z); p.m.scale.setScalar(.5 + .5 * Math.abs(Math.sin(T * 4 + p.a))); });
      let cp; if (!lie) { const k = ease(seg(T, 42.8, 44.4)); cp = [lerp(-10, -6, k), 7, lerp(16, 14, k), 0, 3, 0]; }
      else { const k = ease(seg(T, 44.4, 47.42)); cp = [lerp(3, 1.2, k), lerp(9, 7.4, k), lerp(7, 3.8, k), 0, 3, -1.6]; }
      look(camera, ...cp); sh.focus(0, 0, 0);
      return { vignette: .35, popups: [...P(T, 42.9, "MAYOR'S GOLDEN BED", '#ffd23a', .13, true, 2.4), ...P(T, 45.5, 'FINALLY...', '#c9d4ff', .13, true)] };
    }
  };
});

// ---------- 14. Alarms! Guards! Mayor screams! (47.42 - 50.95) ----------
S(47.42, 50.95, () => {
  const V = vaultRoom({ sun: 1.0, hemi: 1.0 }); const { sh, scene } = V; const camera = sh.camera;
  bed(scene, 0, 0, 0xd94f8a, 7, 10, GOLD);
  const b = makeChar(BENNY); scene.add(b.g); lieDown(b, 0, 2.6, 3.0);
  const red = new THREE.PointLight(0xff2020, 0, 60); red.position.set(0, 14, 0); scene.add(red);
  const gs = [0, 1, 2, 3].map(i => { const g = guard(); scene.add(g.g); return g; });
  const mayor = makeChar(MAYOR); scene.add(mayor.g);
  const z = zzz(scene, 4);
  return {
    ...sh, update(T) {
      resetPose(b); b.setFace('sleep'); z(T, .5, 4.3, -1.5);
      const on = Math.sin(T * 14) > 0; red.intensity = on ? 400 : 60; sh.hemi.intensity = on ? .6 : 1.0;
      gs.forEach((g, i) => { const u = seg(T, 48.5 + i * .12, 49.6 + i * .1); const tx = [-6, 6, -5, 5][i], tz = [2, 2, 7, 7][i]; g.g.position.set(lerp(tx * 3, tx, u), 0, lerp(-16, tz, u)); g.g.rotation.y = Math.atan2(-tx, -tz + 2) * (u >= 1 ? 1 : 0) + (u < 1 ? Math.atan2(tx - tx * 3, tz + 16) : 0); if (u < 1) runPose(g, T * 13 + i, 1); else { resetPose(g); g.armL.rotation.x = -1.5; g.armR.rotation.x = -1.5; } g.setFace('angry'); });
      const mu = seg(T, 49.6, 50.3); mayor.g.position.set(lerp(-3, 0, mu), 0, lerp(-14, -8.5, mu)); mayor.g.rotation.y = 0; if (mu < 1) runPose(mayor, T * 12, .8); else { resetPose(mayor); mayor.armL.rotation.z = -2.5; mayor.armR.rotation.z = 2.5; mayor.hips.position.y = 2 + Math.abs(Math.sin(T * 20)) * .3; }
      mayor.setFace('shock');
      const k = ease(seg(T, 47.42, 50.95)); look(camera, lerp(14, 0, k), lerp(12, 8, k), lerp(20, 18, k), 0, 3, -2, .12, T);
      sh.focus(0, 0, 0);
      return { flash: on ? .12 : 0, flashColor: '255,40,40', popups: [...P(T, 47.5, 'ALARM!', '#ff3b30', .13, true, 1.1), ...P(T, 48.6, 'GUARDS!', '#ffffff', .13, true, 1.1), ...P(T, 49.7, 'AAAAH!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 15. Snoring – +$1,000,000 (50.95 - 55.52) ----------
S(50.95, 55.52, () => {
  const V = vaultRoom({ sun: 1.2, hemi: 1.2 }); const { sh, scene } = V; const camera = sh.camera;
  bed(scene, 0, 0, 0xd94f8a, 7, 10, GOLD);
  const b = makeChar(BENNY); scene.add(b.g); lieDown(b, 0, 2.6, 3.0);
  const gs = [[-6, 2], [6, 2], [-5, 7], [5, 7]].map(([x, z], i) => { const g = guard(); g.g.position.set(x, 0, z); g.g.rotation.y = Math.atan2(-x, -z + 2); scene.add(g.g); return g; });
  const mayor = makeChar(MAYOR); mayor.g.position.set(0, 0, -8.5); scene.add(mayor.g);
  const z = zzz(scene, 6); const rain = moneyRain(scene, 60, { x: 0, y: 15, z: 0, w: 26, d: 20 });
  return {
    ...sh, update(T) {
      resetPose(b); b.setFace('sleep'); const sn = Math.max(0, Math.sin(T * 5)); b.hips.position.y = 2 + sn * .25; b.head.rotation.x = -sn * .15;
      z(T, .5, 4.3, -1.5, true, 1.4);
      const boom = T > 53.9; rain(T, boom);
      gs.forEach((g, i) => { resetPose(g); g.setFace(boom ? 'shock' : 'angry'); if (boom) { g.armL.rotation.z = -2.4; g.armR.rotation.z = 2.4; } else { g.armL.rotation.x = -1.4; g.armR.rotation.x = -1.4; } });
      resetPose(mayor); mayor.setFace(boom ? 'shock' : 'angry'); mayor.hips.rotation.x = boom ? -.2 : 0;
      const k = ease(seg(T, 50.95, 55.52)); look(camera, lerp(-4, 2, k), lerp(9, 14, k), lerp(12, 22, k), 0, 3, -1, boom && T < 54.4 ? .15 : 0, T);
      sh.focus(0, 0, 0);
      return { flash: boom ? Math.max(0, .6 - (T - 53.9) * 1.5) : 0, flashColor: '255,230,120', popups: [...P(T, 51.1, 'SNOOOORE', '#c9d4ff', .13, true, 2.7), ...P(T, 54.0, '+$1,000,000', '#4dff7a', .13, true)] };
    }
  };
});

// ---------- 16. Carried through town for a week (55.52 - 61.18) ----------
S(55.52, 61.18, () => {
  const W = town(false, { shadow: 30 }); const { sh, scene } = W; const camera = sh.camera;
  const skyDay = new THREE.Color(0x9fd6f7), skyNight = new THREE.Color(0x1b2350);
  const carry = new THREE.Group(); scene.add(carry);
  const bd = bed(carry, 0, 0, 0xd94f8a, 6, 9, GOLD); bd.rotation.y = Math.PI / 2;
  const b = makeChar(BENNY); carry.add(b.g); lieDown(b, -2.4, 2.6, 0, -Math.PI / 2);
  const gs = [[-3.5, -3.2], [3.5, -3.2], [-3.5, 3.2], [3.5, 3.2]].map(([x, z]) => { const g = guard(); g.g.position.set(x, 0, z); g.g.rotation.y = Math.PI / 2; scene.add(g.g); return { g, x, z }; });
  const crowd = []; for (let i = 0; i < 10; i++) { const c = randomChar('shock'); c.g.position.set(-40 + i * 9, 0, -2 + (i % 2) * 1.5); scene.add(c.g); crowd.push(c); }
  const z = zzz(scene, 4);
  return {
    ...sh, update(T) {
      const u = seg(T, 55.52, 61.18); const cx = lerp(-30, 25, u);
      carry.position.set(cx, 2.6 + Math.abs(Math.sin(T * 6)) * .2, 9);
      gs.forEach(({ g, x, z }, i) => { g.g.position.set(cx + x, 0, 9 + z); runPose(g, T * 8 + i, .6); g.armL.rotation.x = -3.0; g.armR.rotation.x = -3.0; g.setFace('tired'); });
      resetPose(b); b.setFace('sleep'); z(T, cx + .2, 7, 9);
      crowd.forEach((c, i) => { resetPose(c); c.g.rotation.y = Math.atan2(cx - c.g.position.x, 11) ; c.setFace(i % 3 ? 'shock' : 'grin'); c.armL.rotation.z = -.6; c.armR.rotation.z = .6; });
      // day / night flicker for "a whole week"
      const wk = seg(T, 59.6, 61.18); const ph = wk > 0 ? (Math.sin(wk * Math.PI * 12) * .5 + .5) : 0;
      scene.background.copy(skyDay).lerp(skyNight, ph); scene.fog.color.copy(scene.background); sh.sun.intensity = lerp(2.6, .6, ph); sh.hemi.intensity = lerp(1.25, .6, ph);
      look(camera, cx - 6, 8, 34, cx, 4, 9);
      sh.focus(cx, 0, 9);
      const day = Math.min(7, 1 + Math.floor(wk * 7));
      return { speed: wk > 0 ? .5 : 0, popups: [...P(T, 55.6, 'CARRIED OUT!', '#ffffff', .13, true, 2.4), ...P(T, 58.0, 'STILL ASLEEP', '#c9d4ff', .13, true, 1.6), ...(wk > 0 ? [{ text: 'DAY ' + day, color: '#ffd23a', y: .13, t0: 59.6, big: true }] : [])] };
    }
  };
});

// ---------- 17. Benny owns the bank (61.18 - 63.32) ----------
S(61.18, 63.32, () => {
  const W = town(false); const { sh, scene } = W; const camera = sh.camera;
  const bank = new THREE.Group(); bank.position.set(0, 0, -2); scene.add(bank);
  box(bank, 20, 13, 9, 0xe8e0d0, 0, 6.5, 0, .1); for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 10, 14), M(0xf8f4ea)); c.position.set(-8 + i * 4, 5, 5); c.castShadow = true; bank.add(c); }
  const s = sign("BENNY'S BANK", 11, 1.8, '#ffd23a', '#1a2a5a'); s.position.set(0, 11.2, 5.2); bank.add(s);
  const b = makeChar({ ...BENNY, hair: 'tophat', face: 'grin' }); b.g.position.set(0, 0, 9); scene.add(b.g);
  const rain = moneyRain(scene, 50, { x: 0, y: 16, z: 8, w: 24, d: 10 });
  const ppl = []; [[-6, 11], [6, 11], [-9, 8], [9, 8]].forEach(([x, z]) => { const c = randomChar('grin'); c.g.position.set(x, 0, z); c.g.rotation.y = x < 0 ? .7 : -.7; scene.add(c.g); ppl.push(c); });
  return {
    ...sh, update(T) {
      cheerPose(b, T); b.setFace('grin'); rain(T);
      ppl.forEach((c, i) => { cheerPose(c, T + i); });
      const k = ease(seg(T, 61.18, 63.32)); look(camera, lerp(0, 2, k), lerp(4, 6, k), lerp(26, 20, k), 0, 6, 4);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, 61.3, 'OWNS THE BANK!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 18. Twist: can't stay awake (63.32 - 67.7) ----------
S(63.32, 67.7, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 12 }); const { scene, camera } = sh;
  const ft = checkerTex('#7a4a3a', '#6a3a2a', 8); ft.repeat.set(3, 3); room(scene, 28, 22, 12, 0x2f5a4a, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 9, .5, 4, GOLD, 0, 3.6, 0, .1); [-4, 4].forEach(x => box(scene, .5, 3.4, 3.6, 0x6a4a2a, x, 1.7, 0, .05));
  const b = makeChar({ ...BENNY, shirt: 0x2b2b2b, sleeve: 0x2b2b2b, pants: 0x2b2b2b, tie: 0xffd23a, hair: 'tophat', face: 'tired' }); b.g.position.set(0, -.2, -2.6); scene.add(b.g);
  const ss = sign('THE BOSS', 4, 1, '#ffd23a', '#3a2a10'); ss.position.set(0, 4.4, 1.9); scene.add(ss);
  const papers = sign('$$$', 2, 1.2, '#ffffff', '#3fae4a'); papers.rotation.x = -Math.PI / 2; papers.position.set(-2, 3.9, .3); scene.add(papers);
  const pics = canvasTex(256, 256, g => { g.fillStyle = '#9fd6f7'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffd23a'; g.font = `700 150px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 128, 135); });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshStandardMaterial({ map: pics })); pic.position.set(-6, 7, -10.9); scene.add(pic);
  const z = zzz(scene, 4);
  return {
    ...sh, update(T) {
      resetPose(b);
      // nods off and jolts awake repeatedly
      const cyc = (T - 63.9) % 1.3; const asleep = T > 63.9 && cyc < .9; const deep = T > 65.6;
      const drop = deep ? 1 : asleep ? easeIn(cyc / .9) : 0;
      b.head.rotation.x = drop * .55; b.hips.rotation.x = drop * .35; b.armL.rotation.x = -1.2; b.armR.rotation.x = -1.2;
      b.setFace(deep || drop > .5 ? 'sleep' : (T > 63.9 ? 'shock' : 'tired'));
      z(T, .6, 7.5, -1.5, drop > .5);
      const k = ease(seg(T, 63.32, 67.7)); look(camera, lerp(3, 1, k), lerp(9, 8.5, k), lerp(12, 9, k), 0, 5.5, -2, !asleep && T > 63.9 && !deep ? .05 : 0, T);
      sh.focus(0, 0, 0);
      return { vignette: .2, popups: [...P(T, 63.4, 'THE TWIST...', '#ffffff', .13, true, 1.2), ...P(T, 64.65, "CAN'T STAY AWAKE!", '#ff3b30', .13, true, 1.6), ...P(T, 66.3, 'SLEEP FOR MONEY?', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 19. End – question (67.7 - end) ----------
S(67.7, TOTAL, () => {
  const W = town(true); const { sh, scene } = W; const camera = sh.camera;
  bed(scene, 10, 4, 0xd94f8a, 6, 9, GOLD);
  const b = makeChar({ ...BENNY, face: 'sleep' }); scene.add(b.g); lieDown(b, 10, 2.6, 6.4);
  const rain = moneyRain(scene, 40, { x: 10, y: 16, z: 4, w: 22, d: 14 }); const z = zzz(scene, 5);
  return {
    ...sh, update(T) {
      resetPose(b); b.setFace('sleep'); rain(T); z(T, 10.4, 4.2, 1.6, true, 1.2);
      const k = ease(seg(T, 67.7, TOTAL)); look(camera, lerp(4, 16, k), lerp(14, 12, k), lerp(20, 22, k), 10, 2.5, 3.5);
      sh.focus(10, 0, 4);
      return { endcard: T - 67.75, popups: [] };
    }
  };
});
export const CAPHIDE = 99;
