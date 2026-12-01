// RC09 – In a town where laughing costs $100 (English, timed to rc09/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, COP, pick, confettiSystem, room, checkerTex } from '../kit.js';

export const TOTAL = 77.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });
const P = (T, t0, text, color, y = .14, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0x9b6bd6, 0x2fa3a8, 0xf0b23a, 0xe8503f, 0x4f7fd9, 0x3fae6a, 0xe2725b];
const OLLIE = { skin: SKINS.light, shirt: 0x2fa3a8, pants: 0x6d4c41, hair: 'side', hairColor: 0xc0392b, shoes: 0xf2c230, face: 'neutral' };
const GRANDPA = { skin: SKINS.pale, shirt: 0xb5853a, pants: 0x34495e, hair: 'bald', glasses: true, mustache: true, face: 'grin' };
const COLLECTOR = { skin: SKINS.light, shirt: 0x2b2b2b, sleeve: 0x2b2b2b, pants: 0x1b1b1b, tie: 0xd6332f, hair: 'side', hairColor: 0x111111, glasses: true, face: 'angry' };

// ---------- helpers ----------
function laughPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 22); c.hips.rotation.x = -.25 * k + s * .08; c.head.rotation.x = -.35 * k + s * .12; c.armL.rotation.z = -.5 - Math.abs(s) * .3; c.armR.rotation.z = .5 + Math.abs(s) * .3; c.armL.rotation.x = -1.0; c.armR.rotation.x = -1.0; c.hips.position.y = 2 + Math.abs(s) * .2 * k; c.setFace('grin'); }
function skinHead(c) { const m = c.head.children[0]; m.material = m.material.clone(); const base = m.material.color.clone(); return (r) => { m.material.color.copy(base).lerp(new THREE.Color(0xff2a2a), r); }; }
function duck(parent, rich = false) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 2.2, 1.6, 1.6, 0xffd23a, 0, 1.6, 0, .5); const head = new THREE.Group(); head.position.set(.9, 2.9, 0); g.add(head);
  box(head, 1.2, 1.2, 1.2, 0xffd23a, 0, 0, 0, .45); box(head, .7, .25, .7, 0xff8a20, .8, -.15, 0, .1);
  box(head, .2, .32, 1.3, 0x111111, .58, .2, 0, .06); box(head, .12, .32, .45, 0x111111, .62, .2, .35, .05); box(head, .12, .32, .45, 0x111111, .62, .2, -.35, .05);
  if (rich) { box(head, .9, .1, .9, 0x111111, 0, .64, 0, .03); box(head, .6, .6, .6, 0x111111, 0, .96, 0, .05); }
  const lf = box(g, .3, .8, .3, 0xff8a20, -.1, .5, .4, .05), rf = box(g, .3, .8, .3, 0xff8a20, -.1, .5, -.4, .05); box(g, .7, .14, .5, 0xff8a20, .1, .1, .4, .05); box(g, .7, .14, .5, 0xff8a20, .1, .1, -.4, .05);
  box(g, .5, .5, .4, 0xffe066, -1.2, 2.0, 0, .15).rotation.z = .6;
  g.userData.waddle = (T) => { g.rotation.x = Math.sin(T * 9) * .12; g.position.y = Math.abs(Math.sin(T * 9)) * .2; };
  g.scale.setScalar(1.1); return g;
}
function cashFly(scene, n = 30) { // dollar bills + coins flying
  const r = rng(11); const parts = [];
  for (let i = 0; i < n; i++) { const isBill = i % 3 !== 0; const m = isBill ? new THREE.Mesh(new THREE.BoxGeometry(.9, .04, .45), M(0x3dbb5a)) : new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .08, 14), M(0xffcc33, { metalness: .6, roughness: .3 })); m.visible = false; scene.add(m); parts.push({ m, v: new THREE.Vector3((r() - .5) * 8, 4 + r() * 6, (r() - .5) * 6), s: r() * 8 }); }
  return (t, o) => parts.forEach(p => { if (t < 0) { p.m.visible = false; return; } const tt = t % 1.6; p.m.visible = true; p.m.position.set(o.x + p.v.x * tt, Math.max(.05, o.y + p.v.y * tt - 6 * tt * tt), o.z + p.v.z * tt); p.m.rotation.set(p.s * tt, p.s * tt * .7, p.s * tt * .3); });
}
function moneyRain(scene, n = 50, cx = 0, cy = 0, cz = 0, w = 14) {
  const r = rng(21); const parts = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.9, .04, .45), M(0x3dbb5a)); scene.add(m); parts.push({ m, x: (r() - .5) * w, z: (r() - .5) * w * .6, o: r() * 3, s: r() * 5 }); }
  return (T) => parts.forEach(p => { const u = (T * .5 + p.o) % 3; p.m.position.set(cx + p.x + Math.sin(T * 2 + p.s) * .5, cy + 14 - u * 4.7, cz + p.z); p.m.rotation.set(Math.sin(T * 3 + p.s), T + p.s, Math.cos(T * 2 + p.s) * .6); });
}
function meterPole(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, .35, 7, .35, 0x555a60, 0, 3.5, 0, .05); const s = sign('LAUGH = $100', 5, 1.8, '#111111', '#3dff8a', { border: '#3dff8a' }); s.position.set(0, 7.6, 0); g.add(s); return g; }

function townWorld(o = {}) {
  const sh = makeShell({ shadowSize: o.shadow ?? 40, sky: 0xffe0a8, fog: [150, 480] }); const { scene } = sh;
  sh.scene.background = new THREE.Color(0xa6dcff); sh.scene.fog.color = new THREE.Color(0xa6dcff);
  ground(scene, 0xcfc4ae, 1200);
  patch(scene, 0, 14, 1200, 10, 0x5f6670, .02); for (let x = -400; x < 400; x += 8) patch(scene, x, 14, 3.5, .35, 0xffffff, .03);
  for (let i = 0; i < 14; i++) building(scene, -78 + i * 12, -12, 11, 12 + (i * 5) % 9, 10, COLS[i % 7]);
  for (let i = 0; i < 12; i++) building(scene, -70 + i * 13, 44, 12, 12 + (i * 3) % 9, 10, COLS[(i + 2) % 7]);
  [-30, -6, 18, 42].forEach(x => tree(scene, x, -3, 0x3fae4a, .9));
  return { sh, scene };
}
function indoor(wall, a = '#ffffff', b = '#d9c09a', sky = 0x000000) {
  const sh = makeShell({ sky, fog: null, sun: 1.6, hemi: 1.35, shadowSize: 15 }); const ft = checkerTex(a, b, 10); ft.repeat.set(3, 3); room(sh.scene, 30, 24, 12, wall, new THREE.MeshStandardMaterial({ map: ft })); return sh;
}
// Grandpa's living room (birthday)
function partyRoom() {
  const sh = indoor(0xbfe0ff, '#ffffff', '#ffd23a'); const { scene } = sh;
  box(scene, 7, .3, 4, 0xffffff, 0, 3, 0, .05); box(scene, 6.4, 2.8, 3.4, 0xffffff, 0, 1.5, 0, .1);
  const cake = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.0, 24), M(0xff9ac0)); cake.position.set(0, 3.65, 0); scene.add(cake);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, .2, 24), M(0xffffff)); top.position.set(0, 4.2, 0); scene.add(top);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; box(scene, .12, .6, .12, [0xff3b30, 0x4fc3ff, 0x7dff6a, 0xffd23a, 0xffffff][i], Math.cos(a) * .6, 4.6, Math.sin(a) * .6, .03); const fl = new THREE.Mesh(new THREE.SphereGeometry(.1, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffb030 })); fl.position.set(Math.cos(a) * .6, 5.0, Math.sin(a) * .6); scene.add(fl); }
  const ban = sign('HAPPY BIRTHDAY GRANDPA!', 14, 1.6, '#ff5fa2', '#ffffff'); ban.position.set(0, 9, -11.8); scene.add(ban);
  [[-8, 8], [8, 8], [-12, 4], [12, 4]].forEach(([x, y], i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(.9, 14, 10), M([0xff3b30, 0x4fc3ff, 0xffd23a, 0x7dff6a][i])); b.position.set(x, y, -10); b.scale.y = 1.2; scene.add(b); });
  const door = box(scene, 4, 7.5, .3, 0x8a5a3a, 10, 3.75, -11.8, .05); box(scene, .4, .4, .3, 0xffcc33, 8.6, 3.8, -11.6, .1);
  const win = box(scene, 5, 4, .1, M(0x9fd2ff, { roughness: .2 }), -9, 6, -11.85, .02);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.4, 14), M(0x4f7fd9)); hat.castShadow = true; scene.add(hat);
  return { sh, scene, door, hat };
}
// rooftops
function roofWorld() {
  const sh = makeShell({ shadowSize: 40, sky: 0xffc49a, fog: [120, 420] }); const { scene } = sh;
  ground(scene, 0x8f98a3, 1200);
  for (let i = 0; i < 12; i++) { building(scene, -20 + i * 14, 0, 13, 14, 12, COLS[i % 7]); box(scene, 1.4, 2.2, 1.4, 0x8a4a3a, -20 + i * 14 + 3, 15.8, -3.5, .1); if (i % 3 === 1) box(scene, 2.4, 1.6, 2.4, 0xbfc5cc, -20 + i * 14 - 3, 15.6, 3, .1); }
  for (let i = 0; i < 12; i++) building(scene, -26 + i * 16, -30, 14, 22 + (i * 7) % 12, 12, COLS[(i + 3) % 7]);
  for (let i = 0; i < 12; i++) building(scene, -26 + i * 16, 34, 14, 10 + (i * 5) % 6, 12, COLS[(i + 5) % 7]);
  return { sh, scene };
}
const RY = 14.8; // roof top
const rx = (T) => -16 + (T - 46.92) * 6.4; // Ollie on rooftops

// ---------- 1. Hook: laugh = $100 (0 - 5.36) ----------
S(0, 5.36, () => {
  const W = townWorld(); const { sh, scene } = W; const camera = sh.camera;
  meterPole(scene, 4, 3);
  const man = randomChar('happy', { shirt: 0xff7f50, hair: 'curly' }); man.g.position.set(0, 0, 7); scene.add(man.g);
  const friend = randomChar('grin', { shirt: 0x4f7fd9 }); friend.g.position.set(-3.5, 0, 6); friend.g.rotation.y = .9; scene.add(friend.g);
  const cash = cashFly(scene, 18);
  return {
    ...sh, update(T) {
      if (T > .9 && T < 3.4) laughPose(man, T); else { idlePose(man, T); man.setFace(T > 3.4 ? 'shock' : 'happy'); if (T > 3.4) { man.armL.rotation.z = -2.6; man.armR.rotation.z = 2.6; } }
      idlePose(friend, T); friend.armR.rotation.x = -1.5 + Math.sin(T * 8) * .3;
      cash(T > 1.3 ? T - 1.3 : -1, new THREE.Vector3(0, 4, 7));
      const k = ease(T / 5.36); look(camera, lerp(-2, 2, k), lerp(6, 5.5, k), lerp(22, 16, k), 1.5, 4.6, 5, T > 1 && T < 3 ? .05 : 0, T);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, .3, 'LAUGH = $100', '#3dff8a', .14, true), ...P(T, 1.4, '-$100', '#ff4040', .3, false, 1), ...P(T, 2.4, '-$200', '#ff4040', .3, false, 1), ...P(T, 3.6, 'BILL!', '#ffffff', .3, true)] };
    }
  };
});

// ---------- 2. Comedians are criminals (5.36 - 7.84) ----------
S(5.36, 7.84, () => {
  const W = townWorld({ shadow: 20 }); const { sh, scene } = W; const camera = sh.camera;
  const wp = sign('WANTED\nCOMEDIAN', 4.2, 5, '#f2e2b0', '#5a3010', { border: '#5a3010' }); wp.position.set(1.5, 6, -6.7); scene.add(wp);
  const com = randomChar('grin', { shirt: 0xff5fa2, hair: 'curly', hairColor: 0xf2c26b }); scene.add(com.g); const mic = box(com.armR, .3, .9, .3, 0x333333, 0, -2.0, .2, .1);
  const cop = COP(); scene.add(cop.g);
  return {
    ...sh, update(T) {
      const x = 4 - (T - 5.36) * 6; com.g.position.set(x, 0, 4); com.g.rotation.y = -Math.PI / 2; runPose(com, T * 14); com.setFace('shock');
      cop.g.position.set(x + 6, 0, 5); cop.g.rotation.y = -Math.PI / 2; runPose(cop, T * 14 + 1);
      const k = ease(seg(T, 5.36, 7.84)); look(camera, lerp(-4, -6, k), lerp(5, 5, k), lerp(16, 18, k), lerp(0, -1, k), 4.5, 0);
      sh.focus(-2, 0, 2);
      return { popups: P(T, 6.2, 'WANTED!', '#ffd23a', .14, true) };
    }
  };
});

// ---------- 3. Cinema with tape (7.84 - 11.5) ----------
S(7.84, 11.5, () => {
  const sh = indoor(0x3a1a2a, '#5a1a2a', '#3a0f1a'); const { scene, camera } = sh; sh.sun.intensity = .6; sh.hemi.intensity = .7;
  const scr = canvasTex(512, 288, g => { g.fillStyle = '#7fd0ff'; g.fillRect(0, 0, 512, 288); g.fillStyle = '#3fae4a'; g.fillRect(0, 210, 512, 78); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(400, 60, 34, 0, 7); g.fill(); g.fillStyle = '#ff7f50'; g.fillRect(170, 120, 90, 90); g.fillStyle = '#fff'; g.beginPath(); g.arc(195, 150, 14, 0, 7); g.arc(235, 150, 14, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(198, 152, 6, 0, 7); g.arc(238, 152, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `700 40px ${FONT}`; g.fillText('HA HA!', 290, 140); });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(20, 11.25), new THREE.MeshBasicMaterial({ map: scr })); sc.position.set(0, 6.5, -11.8); scene.add(sc);
  const ppl = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const c = randomChar('shock'); c.g.position.set(-8 + i * 4, .2 + r * .8, -2 + r * 4); c.g.rotation.y = Math.PI; scene.add(c.g); box(scene, 3, 1.2, 2, 0x8a1a2a, -8 + i * 4, .6 + r * .8, -1.6 + r * 4, .2); box(c.head, .9, .3, .1, 0xbfbfbf, 0, .42, .68, .03); ppl.push(c); }
  return {
    ...sh, update(T) {
      ppl.forEach((c, i) => { resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -1.5; c.hips.position.y = 1.1; c.hips.rotation.x = Math.sin(T * 20 + i) * .04 * (T > 9.5 ? 1 : 0); c.setFace(T > 9.5 ? 'grin' : 'shock'); });
      const k = ease(seg(T, 7.84, 11.5));
      if (T < 9.9) look(camera, lerp(0, 0, k), lerp(9, 8, k), lerp(14, 12, k), 0, 5, -8); else look(camera, -4, 4.3, -7.5, -4, 3.9, 0);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 8.2, 'CINEMA', '#ffffff', .14, true, 1.6), ...P(T, 9.95, 'TAPED MOUTHS!', '#bfbfbf', .14, true)] };
    }
  };
});

// ---------- 4. Tickling crime + grandma guard (11.5 - 15.8) ----------
S(11.5, 15.8, () => {
  const W = townWorld({ shadow: 20 }); const { sh, scene } = W; const camera = sh.camera;
  const ns = sign('NO\nTICKLING!', 4, 3.4, '#d6332f', '#ffffff'); ns.position.set(-6, 6.6, -1); scene.add(ns); box(scene, .3, 6, .3, 0x333333, -6, 3, -1.2, .04);
  const feather = box(scene, .25, 2.2, .1, 0xffffff, 0, 0, 0, .1);
  const gm = makeChar({ skin: SKINS.pale, shirt: 0x9b6bd6, dress: 0x9b6bd6, pants: 0x9b6bd6, hair: 'bun', hairColor: 0xdddddd, glasses: true, face: 'angry' }); scene.add(gm.g);
  const kid = makeChar({ skin: SKINS.tan, shirt: 0xffd23a, pants: 0x3b5bdb, hair: 'spiky', face: 'happy' }); kid.g.scale.setScalar(.65); scene.add(kid.g);
  const vault = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, .6, 28), M(0x9aa0a8, { metalness: .7, roughness: .3 })); vault.rotation.x = Math.PI / 2; vault.position.set(2, 4, -6.6); scene.add(vault);
  const vh = box(scene, 3.4, .35, .35, 0x666666, 2, 4, -6.2, .1);
  const tick = randomChar('grin', { shirt: 0xe8503f }); scene.add(tick.g);
  return {
    ...sh, update(T) {
      const ph = T < 13.2;
      tick.g.position.set(ph ? -1.2 : 7, 0, 4); tick.g.rotation.y = ph ? Math.PI / 2 : -Math.PI / 2; idlePose(tick, T); tick.armR.rotation.x = -1.5;
      feather.position.set(tick.g.position.x + (ph ? .2 : -.2), 3.0 + Math.sin(T * 14) * .2, 4 + 2.1); feather.rotation.z = Math.sin(T * 14) * .5;
      if (ph) { gm.g.visible = false; kid.g.position.set(1.8, 0, 4); kid.g.scale.setScalar(1); laughPose(kid, T, .7); kid.g.rotation.y = -Math.PI / 2; look(camera, .5, 5, 16, .3, 3.5, 4); }
      else { gm.g.visible = true; kid.g.scale.setScalar(.65); kid.g.position.set(1.5, 0, 3); kid.g.rotation.y = 0; idlePose(kid, T); kid.setFace('happy'); gm.g.position.set(3.5, 0, 4.2); gm.g.rotation.y = Math.PI / 2; resetPose(gm); gm.armL.rotation.z = -1.5; gm.armR.rotation.z = 1.5; gm.setFace('angry'); vh.rotation.z = T * .6; const k = ease(seg(T, 13.2, 15.8)); look(camera, lerp(10, 9, k), lerp(5, 4.6, k), lerp(14, 12, k), 3.4, 3.4, 3.6); }
      sh.focus(2, 0, 4);
      return { popups: [...P(T, 11.7, 'TICKLING = CRIME', '#ff4040', .14, true, 1.5), ...P(T, 13.3, 'GRANDMA SECURITY', '#9b6bd6', .14, true)] };
    }
  };
});

// ---------- 5. Babies with savings accounts (15.8 - 19.08) ----------
S(15.8, 19.08, () => {
  const sh = indoor(0xffe6ef, '#ffffff', '#bfe6ff'); const { scene, camera } = sh;
  const crib = new THREE.Group(); scene.add(crib); box(crib, 6, .4, 4, 0xffffff, 0, 2, 0, .05); for (let i = 0; i < 9; i++) { box(crib, .18, 2.4, .18, 0xffffff, -2.8 + i * .7, 3.1, 1.9, .04); box(crib, .18, 2.4, .18, 0xffffff, -2.8 + i * .7, 3.1, -1.9, .04); } box(crib, 6, .3, .3, 0xffffff, 0, 4.3, 1.9, .05); box(crib, 6, .3, .3, 0xffffff, 0, 4.3, -1.9, .05);
  [[-2.8, -1.8], [2.8, -1.8], [-2.8, 1.8], [2.8, 1.8]].forEach(([x, z]) => box(crib, .3, 2, .3, 0xffffff, x, 1, z, .05));
  const baby = makeChar({ skin: SKINS.brown, shirt: 0xbfe6ff, pants: 0xbfe6ff, hair: 'bald', face: 'happy' }); baby.g.scale.setScalar(.45); baby.g.position.set(-.6, 2.2, 0); scene.add(baby.g);
  const pig = new THREE.Group(); scene.add(pig); pig.position.set(1.2, 2.2, .2); box(pig, 1.6, 1.2, 1.1, 0xff9ac0, 0, .8, 0, .45); box(pig, .4, .4, .3, 0xff7fae, .9, .85, 0, .12); [[-.5, .35], [.5, .35], [-.5, -.35], [.5, -.35]].forEach(([x, z]) => box(pig, .3, .4, .3, 0xff9ac0, x, .15, z, .08)); box(pig, .5, .08, .1, 0x333333, 0, 1.42, 0, .02);
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .06, 14), M(0xffcc33, { metalness: .6, roughness: .3 })); coin.rotation.x = Math.PI / 2; scene.add(coin);
  const bk = sign('BABY BANK', 6, 1.3, '#3dbb5a', '#ffffff'); bk.position.set(0, 8, -11.7); scene.add(bk);
  return {
    ...sh, update(T) {
      resetPose(baby); baby.legL.rotation.x = baby.legR.rotation.x = -1.5; baby.hips.position.y = 1.1; baby.armR.rotation.x = -1.6 - Math.sin(T * 6) * .2; baby.g.rotation.y = .6; baby.setFace(T > 17.6 ? 'grin' : 'happy');
      const u = ((T - 15.8) % 1.1) / 1.1; coin.position.set(lerp(.2, 1.2, u), 4.2 - u * u * 1.2 + Math.sin(u * Math.PI) * .6, .2); coin.visible = u < .9;
      const k = ease(seg(T, 15.8, 19.08)); look(camera, lerp(-1, 1, k), lerp(6.5, 5.5, k), lerp(11, 8.5, k), .3, 3, 0);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 16.3, 'SAVINGS ACCOUNT', '#3dbb5a', .14, true), ...P(T, 17.8, 'JUST IN CASE', '#ffffff', .25)] };
    }
  };
});

// ---------- 6. Meet Ollie, $0 (19.08 - 25.4) ----------
S(19.08, 25.4, () => {
  const W = townWorld({ shadow: 25 }); const { sh, scene } = W; const camera = sh.camera;
  const o = makeChar(OLLIE); scene.add(o.g);
  const wallet = new THREE.Group(); scene.add(wallet); const wl = box(wallet, 1.2, .8, .2, 0x6b4a2f, -.62, 0, 0, .08); const wr = box(wallet, 1.2, .8, .2, 0x6b4a2f, .62, 0, 0, .08);
  const moth = new THREE.Group(); scene.add(moth); box(moth, .3, .3, .5, 0xdddddd, 0, 0, 0, .1); const wa = box(moth, .1, .5, .6, 0xeeeeee, .2, .1, 0, .03), wb = box(moth, .1, .5, .6, 0xeeeeee, -.2, .1, 0, .03);
  const ppl = []; for (let i = 0; i < 4; i++) { const c = randomChar('calm'); c.g.position.set(-10 + i * 6, 0, 0); scene.add(c.g); ppl.push(c); }
  return {
    ...sh, update(T) {
      const walk = T < 21.0; const x = walk ? -6 + (T - 19.08) * 3 : -6 + 1.92 * 3;
      o.g.position.set(x, 0, 6); o.g.rotation.y = walk ? Math.PI / 2 : 0;
      if (walk) runPose(o, T * 9, .5); else { resetPose(o); o.armL.rotation.x = o.armR.rotation.x = -1.3; o.armL.rotation.z = .3; o.armR.rotation.z = -.3; }
      o.setFace(T > 23.6 ? 'determined' : T > 21.6 ? 'tired' : 'neutral');
      wallet.visible = !walk; wallet.position.set(x, 3.2, 8.0); const op = ease(seg(T, 21.2, 21.8)); wl.rotation.y = -op * .9; wr.rotation.y = op * .9;
      moth.visible = T > 21.9 && T < 23.6; const mu = T - 21.9; moth.position.set(x + Math.sin(mu * 3) * 1.2, 3.6 + mu * 1.2, 8.2); wa.rotation.z = Math.sin(T * 40) * .6; wb.rotation.z = -Math.sin(T * 40) * .6;
      ppl.forEach((c, i) => { idlePose(c, T + i); if (T > 23.6) { laughPose(c, T + i, .6); } });
      if (walk) { const k = ease(seg(T, 19.08, 21.0)); look(camera, x + lerp(8, 6, k), 5, 6 + 12, x, 3.6, 6); }
      else { const k = ease(seg(T, 21.0, 25.4)); look(camera, x + lerp(1, -.5, k), lerp(4.6, 4.8, k), 6 + lerp(9, 7.5, k), x, 3.9, 6); }
      sh.focus(x, 0, 6);
      return { popups: [...P(T, 19.8, 'OLLIE', '#2fa3a8', .14, true, 2.0), ...P(T, 21.9, '$0', '#ff4040', .14, true, 1.7), ...P(T, 23.7, 'NEVER LAUGHS', '#ffffff', .14, true)] };
    }
  };
});

// ---------- 7-8. Birthday, the joke, Ollie holds it in (25.4 - 35.0) ----------
function party(variant) {
  return () => {
    const R = partyRoom(); const { sh, scene, hat, door } = R; const camera = sh.camera;
    const gp = makeChar(GRANDPA); scene.add(gp.g); gp.g.position.set(-2.5, 0, -3.2); gp.g.rotation.y = .25;
    const o = makeChar(OLLIE); scene.add(o.g); o.g.position.set(3.2, 0, 2.8); o.g.rotation.y = -.7; const red = skinHead(o);
    const fam = []; [[-5, 2.5, .8], [-4.5, -1, .9]].forEach(([x, z, ry]) => { const c = randomChar('happy'); c.g.position.set(x, 0, z); c.g.rotation.y = ry; scene.add(c.g); box(c.head, 2, .1, .12, 0x9a9a9a, 0, .45, .68, .03); fam.push(c); });
    const dk = duck(scene, false);
    return {
      ...sh, update(T) {
        hat.position.copy(gp.g.position).add(new THREE.Vector3(0, 7.4, 0)); hat.rotation.z = .15;
        fam.forEach((c, i) => { idlePose(c, T + i); c.setFace('calm'); });
        dk.visible = false; red(0); o.head.scale.set(1, 1, 1);
        let out = {};
        if (variant === 'joke') {
          resetPose(gp); gp.armL.rotation.z = -1.2 - Math.sin(T * 5) * .5; gp.armR.rotation.z = 1.2 + Math.sin(T * 5 + 1) * .5; gp.head.rotation.x = Math.sin(T * 6) * .08; gp.setFace('grin');
          idlePose(o, T); o.setFace('neutral');
          if (T < 27.6) { const k = ease(seg(T, 25.4, 27.6)); look(camera, lerp(0, 1, k), lerp(9, 7, k), lerp(16, 13, k), 0, 4.5, -1); }
          else { const k = ease(seg(T, 27.6, 29.72)); look(camera, lerp(1.5, 1, k), lerp(5.6, 5.4, k), lerp(6, 4.8, k), -2.4, 5.4, -3.2); }
          sh.focus(0, 0, 0);
          out = { popups: [...P(T, 25.6, 'GRANDPA\'S BIRTHDAY', '#ff5fa2', .14, true, 2.0), ...P(T, 28.1, 'THE FAMOUS JOKE', '#ffd23a', .14, true)] };
        } else if (variant === 'hold') {
          resetPose(gp); gp.armL.rotation.z = -1.0; gp.armR.rotation.z = 1.0; gp.setFace('grin');
          resetPose(o); const r = seg(T, 31.2, 32.6), pf = ease(seg(T, 32.7, 34.6));
          red(r * .85); o.head.scale.set(1 + pf * .45, 1 + pf * .2, 1 + pf * .45); o.setFace(T > 30.0 ? 'tired' : 'neutral'); o.hips.position.y = 2 + Math.sin(T * 30) * .03 * r;
          o.armL.rotation.x = -2.2; o.armR.rotation.x = -2.2; o.armL.rotation.z = .5; o.armR.rotation.z = -.5;
          o.g.rotation.y = -.25;
          const k = ease(seg(T, 29.72, 35.0)); look(camera, lerp(1.5, 2.2, k), lerp(5.8, 5.4, k), lerp(11, 8, k), 3.0, lerp(4.8, 5.2, k), 2.8, T > 32.7 ? .03 : 0, T);
          sh.focus(2, 0, 2);
          out = { popups: [...P(T, 30.1, 'HOLD IT IN!', '#ffffff', .14, true, 1.8), ...P(T, 31.95, 'RED!', '#ff2a2a', .14, true, .8), ...P(T, 33.3, 'BALLOON!', '#ff9ac0', .14, true)], vignette: .3 };
        } else if (variant === 'duck') {
          resetPose(gp); gp.setFace('shock'); gp.g.rotation.y = .9;
          resetPose(o); red(.85); o.head.scale.set(1.45, 1.2, 1.45); o.setFace('tired'); o.armL.rotation.x = o.armR.rotation.x = -2.2; o.armL.rotation.z = .5; o.armR.rotation.z = -.5;
          dk.visible = true; door.rotation.y = 0; const dx = lerp(10, 5.5, seg(T, 35.0, 37.6)); dk.position.set(dx, 0, -8 + seg(T, 35.0, 37.6) * 4); dk.rotation.y = -1.9; dk.userData.waddle(T);
          if (T < 36.9) look(camera, dx - 4, 4, dk.position.z + 9, dx, 2.4, dk.position.z); else look(camera, dx - 2.8, 4.2, dk.position.z + 6.5, dx - .3, 3.0, dk.position.z);
          sh.focus(5, 0, -4);
          out = { popups: [...P(T, 35.5, 'A DUCK?!', '#ffd23a', .14, true, 1.6), ...P(T, 37.3, 'SUNGLASSES!', '#ffffff', .14, true)] };
        } else if (variant === 'laugh') {
          resetPose(gp); gp.setFace('shock'); gp.g.rotation.y = .5; dk.visible = true; dk.position.set(5.5, 0, -4); dk.rotation.y = -1.9; dk.userData.waddle(T);
          const pop = seg(T, 38.7, 38.9); o.head.scale.set(1.45 - pop * .45, 1.2 - pop * .2, 1.45 - pop * .45); red(.85 * (1 - seg(T, 38.7, 40)));
          laughPose(o, T, 1.2); o.g.position.y = Math.abs(Math.sin(T * 11)) * .6;
          if (!R.cash) R.cash = cashFly(scene, 34); R.cash(T > 39.9 ? T - 39.9 : -1, new THREE.Vector3(3.2, 5, 2.8));
          const k = ease(seg(T, 38.7, 43.55)); look(camera, lerp(1.2, -1, k), lerp(5.4, 7, k), lerp(9, 14, k), 3.2, 4.6, 2.8, .06, T);
          sh.focus(2, 0, 2);
          const amounts = [[39.95, '$100'], [40.3, '$200'], [40.5, '$300'], [40.7, '$400'], [40.9, '$500'], [41.1, '$600'], [41.3, '$700'], [41.5, '$800']];
          let cur = null; amounts.forEach(a => { if (T > a[0]) cur = a; });
          const pops = [...P(T, 38.9, 'HA HA HA!', '#ffd23a', .14, true, 1.0)]; if (cur && T < 41.8) pops.push({ text: '-' + cur[1], color: '#ff4040', y: .14, t0: cur[0], big: true });
          if (T > 41.8) pops.push({ text: '-$900!', color: '#ff2020', y: .14, t0: 41.8, big: true });
          out = { popups: pops, flash: T > 38.7 && T < 38.85 ? .4 : 0 };
        }
        return out;
      }
    };
  };
}
S(25.4, 29.72, party('joke'));
S(29.72, 35.0, party('hold'));
S(35.0, 38.7, party('duck'));
S(38.7, 43.55, party('laugh'));

// ---------- 11. Door slams: the Laugh Collector (43.55 - 46.92) ----------
S(43.55, 46.92, () => {
  const R = partyRoom(); const { sh, scene, door } = R; const camera = sh.camera;
  const col = makeChar(COLLECTOR); col.g.scale.setScalar(1.25); scene.add(col.g);
  const brief = box(col.armR, .5, 1.1, 1.4, 0x3a2a1a, 0, -2.2, 0, .1);
  const tag = sign('LAUGH\nCOLLECTOR', 3, 1.4, '#ffffff', '#111111', { border: '#d6332f' }); tag.scale.setScalar(.38); tag.position.set(.45, 1.25, .56); col.hips.add(tag);
  const o = makeChar(OLLIE); scene.add(o.g); o.g.position.set(3.2, 0, 2.8); o.g.rotation.y = Math.PI * .8;
  return {
    ...sh, update(T) {
      const sl = ease(seg(T, 43.7, 44.0)); door.position.x = 10; door.rotation.y = 0; door.visible = T < 43.85;
      const cx = 10, cz = lerp(-11, -7, ease(seg(T, 44.2, 45.4))); col.g.position.set(cx, 0, cz); col.g.rotation.y = -.5 + Math.PI * 0;
      col.g.rotation.y = Math.atan2(3.2 - cx, 2.8 - cz); if (T > 44.2 && T < 45.4) runPose(col, T * 8, .4); else idlePose(col, T); col.armL.rotation.x = T > 45.6 ? -1.6 : 0; col.setFace('angry');
      resetPose(o); o.setFace('shock'); o.armL.rotation.z = -2.6; o.armR.rotation.z = 2.6;
      if (T < 45.4) look(camera, 4, 5.5, 4, cx, 5, cz, T > 43.85 && T < 44.2 ? .3 : 0, T);
      else { const k = ease(seg(T, 45.4, 46.92)); look(camera, lerp(6.5, 7, k), lerp(4.5, 3.8, k), lerp(-1.5, -2.5, k), cx, 6.2, cz); }
      sh.focus(6, 0, -6);
      return { popups: [...P(T, 43.85, 'SLAM!', '#ffffff', .14, true, 1.4), ...P(T, 45.5, 'LAUGH COLLECTOR', '#ff4040', .14, true)], flash: T > 43.85 && T < 44.0 ? .5 : 0, vignette: .4 };
    }
  };
});

// ---------- 12-14. Rooftop chase (46.92 - 59.3) ----------
const BAN = 50; // banana x
function roof(variant) {
  return () => {
    const W = roofWorld(); const { sh, scene } = W; const camera = sh.camera;
    const o = makeChar(OLLIE); scene.add(o.g); const col = makeChar(COLLECTOR); col.g.scale.setScalar(1.25); scene.add(col.g);
    const tag = sign('LAUGH\nCOLLECTOR', 3, 1.4, '#ffffff', '#111111', { border: '#d6332f' }); tag.scale.setScalar(.38); tag.position.set(.45, 1.25, .56); col.hips.add(tag);
    const peel = new THREE.Group(); scene.add(peel); peel.position.set(BAN, RY + .1, 0); [0, 1, 2].forEach(i => { const p = box(peel, .4, .1, 1.1, 0xffe066, 0, 0, 0, .05); p.rotation.y = i * 2.1; p.position.set(Math.sin(i * 2.1) * .4, 0, Math.cos(i * 2.1) * .4); });
    return {
      ...sh, update(T) {
        let out = {};
        if (variant === 'run') {
          const x = rx(T); const jump = T < 47.9; const y = jump ? RY + 6 - easeIn(seg(T, 46.92, 47.9)) * 6 : RY;
          o.g.position.set(jump ? -16 : x, y, jump ? lerp(-10, 0, seg(T, 46.92, 47.9)) : 0); o.g.rotation.y = jump ? 0 : Math.PI / 2;
          if (jump) { resetPose(o); o.armL.rotation.z = -2.5; o.armR.rotation.z = 2.5; o.legL.rotation.x = -.8; } else { runPose(o, T * 14); o.armR.rotation.x = -2.6; o.armR.rotation.z = .5; }
          o.setFace(T > 49.8 ? 'tired' : 'shock'); col.g.visible = false;
          const ox = o.g.position.x;
          if (T < 48.4) look(camera, ox + 8, RY + 4, 14, ox, RY + 2, 0); else look(camera, ox - 6, RY + 5, 12, ox + 2, RY + 3, 0, .04, T);
          sh.focus(ox, RY, 0);
          // gap jumps
          const gx = (x + 20 - 6.5) % 14; if (!jump && gx > 12.4) o.g.position.y = RY + Math.sin((gx - 12.4) / 1.6 * Math.PI) * 1.2;
          out = { popups: [...P(T, 47.3, 'RUN!', '#ffd23a', .14, true, 2.3), ...P(T, 49.9, 'DON\'T LAUGH...', '#ffffff', .14, true)], speed: jump ? 0 : .5 };
        } else if (variant === 'banana') {
          o.g.visible = true; const ox = BAN + 7 + (T - 51.9) * .5; o.g.position.set(ox, RY, 0); o.g.rotation.y = -Math.PI / 2 + Math.PI * 0; resetPose(o); o.g.rotation.y = -Math.PI / 2; o.setFace('shock'); o.armR.rotation.x = -2.6;
          const slipT = 54.55; let cx; if (T < slipT) cx = BAN - 14 + (T - 51.9) * (14 / (slipT - 51.9)); else cx = BAN + Math.min(3, (T - slipT) * 5);
          col.g.position.set(cx, RY, 0); col.g.rotation.y = Math.PI / 2;
          if (T < slipT) { runPose(col, T * 13); col.setFace('angry'); peel.visible = true; }
          else { const u = T - slipT; resetPose(col); col.g.position.y = RY + Math.max(0, Math.sin(Math.min(u, .7) / .7 * Math.PI) * 3) + .4; col.g.rotation.z = -Math.min(Math.PI / 2, u * 4); col.g.rotation.x = Math.sin(u * 5) * .1; col.legL.rotation.x = -1.5; col.legR.rotation.x = -1.2; col.armL.rotation.z = -2.6; col.armR.rotation.z = 2.6; col.setFace('shock'); peel.position.x = BAN + u * 6; peel.rotation.y = u * 10; }
          if (T < 53.3) { look(camera, cx - 6, RY + 4, 10, cx + 2, RY + 3, 0); } else { const k = ease(seg(T, 53.3, 55.3)); look(camera, BAN + lerp(-3, -1, k), RY + lerp(3, 4, k), lerp(9, 11, k), BAN + 1, RY + 2, 0, T > slipT && T < slipT + .3 ? .2 : 0, T); }
          sh.focus(BAN, RY, 0);
          out = { popups: [...P(T, 53.75, 'BANANA!', '#ffe066', .14, true, .8), ...P(T, slipT + .05, 'SPLAT!', '#ff4040', .14, true)] };
        } else if (variant === 'snort') {
          peel.visible = false; const cx = BAN + 5; col.g.position.set(cx, RY + .7, 1.5); col.g.rotation.set(-Math.PI / 2, 0, 0);
          o.g.position.set(BAN + 9, RY, 0); o.g.rotation.y = -Math.PI / 2;
          if (T < 57.0) { laughPose(o, T, 1.2); o.g.position.y = RY + Math.abs(Math.sin(T * 10)) * .5; } else laughPose(o, T, .8);
          resetPose(col); col.legL.rotation.x = -1.2; col.legR.rotation.x = -1.0;
          if (T > 57.4) { const s = Math.sin(T * 22); col.armL.rotation.z = -.5 - Math.abs(s) * .4; col.armR.rotation.z = .5 + Math.abs(s) * .4; col.hips.position.y = 2 + Math.abs(s) * .2; col.setFace('grin'); } else col.setFace('shock');
          if (T < 57.2) { const k = ease(seg(T, 55.3, 57.2)); look(camera, BAN + lerp(14, 13, k), RY + 4, lerp(8, 6.5, k), BAN + 9, RY + 4, 0); }
          else { const k = ease(seg(T, 57.2, 59.3)); look(camera, BAN + lerp(7.5, 8.5, k), RY + lerp(7, 8, k), lerp(3, 5, k), BAN + 5.5, RY + 1, -3, .03, T); }
          sh.focus(BAN + 5, RY, 0);
          out = { popups: [...P(T, 55.8, 'SNORT!', '#ff9ac0', .14, true, 1.6), ...P(T, 57.6, 'HE LAUGHS TOO!', '#3dd16b', .14, true)] };
        }
        return out;
      }
    };
  };
}
S(46.92, 51.9, roof('run'));
S(51.9, 55.3, roof('banana'));
S(55.3, 59.3, roof('snort'));

// ---------- 15. Phone: +$100 x3 (59.3 - 65.02) ----------
S(59.3, 65.02, () => {
  const W = roofWorld(); const { sh, scene } = W; const camera = sh.camera;
  const o = makeChar(OLLIE); scene.add(o.g); o.g.position.set(BAN + 9, RY, 0); o.g.rotation.y = 0;
  const ph = new THREE.Group(); o.armR.add(ph); ph.position.set(0, -2.1, .55); box(ph, 1.0, 1.7, .12, 0x111111, 0, 0, 0, .1);
  const scr = canvasTex(200, 340, g => { g.fillStyle = '#0d2a18'; g.fillRect(0, 0, 200, 340); g.fillStyle = '#3dff8a'; g.font = `700 46px ${FONT}`; g.textAlign = 'center'; g.fillText('+$100', 100, 120); g.fillText('+$100', 100, 190); g.fillText('+$100', 100, 260); g.font = `700 26px ${FONT}`; g.fillStyle = '#ffffff'; g.fillText('LAUGH BANK', 100, 50); });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(.86, 1.5), new THREE.MeshBasicMaterial({ map: scr })); sm.position.z = .07; ph.add(sm);
  return {
    ...sh, update(T) {
      resetPose(o); o.armR.rotation.x = -1.5; o.armR.rotation.z = .25; o.head.rotation.x = .25; o.setFace(T > 61.3 ? 'shock' : 'neutral'); if (T > 63.8) o.setFace('grin');
      ph.rotation.y = .0; const buzz = (T > 60.3 && T < 61.1) ? Math.sin(T * 60) * .05 : 0; ph.rotation.z = buzz;
      const p = new THREE.Vector3(); ph.getWorldPosition(p);
      if (T < 61.0) { const k = ease(seg(T, 59.3, 61.0)); look(camera, p.x + lerp(4, 2, k), p.y + lerp(2, 1, k), p.z + lerp(8, 5, k), p.x - .5, p.y + .8, p.z); }
      else look(camera, p.x + .4, p.y + .5, p.z + 3.6, p.x, p.y + .2, p.z);
      sh.focus(p.x, RY, 0);
      return { popups: [...P(T, 60.4, 'BEEP!', '#ffffff', .14, true, .8), ...P(T, 61.2, '+$100', '#3dff8a', .14, true), ...P(T, 62.5, '+$100', '#3dff8a', .25, true), ...P(T, 63.7, '+$100', '#3dff8a', .36, true)] };
    }
  };
});

// ---------- 16. The law + Ollie getting rich (65.02 - 69.72) ----------
S(65.02, 69.72, () => {
  const W = roofWorld(); const { sh, scene } = W; const camera = sh.camera;
  const law = sign('LAUGH LAW:\nTHE MONEY GOES TO\nWHOEVER MADE\nYOU LAUGH', 9, 6, '#f2e2b0', '#3a2010', { border: '#8a5a3a' }); law.position.set(BAN + 5, RY + 6.5, -5); scene.add(law); box(scene, .4, 6, .4, 0x6b4a2f, BAN + 5, RY + 3, -5.3, .05);
  const o = makeChar(OLLIE); scene.add(o.g); const col = makeChar(COLLECTOR); col.g.scale.setScalar(1.25); scene.add(col.g);
  const rain = moneyRain(scene, 60, BAN + 6, RY, 0, 16);
  return {
    ...sh, update(T) {
      o.g.position.set(BAN + 9.5, RY, 1); o.g.rotation.y = -.2; col.g.position.set(BAN - .5, RY, 1.5); col.g.rotation.y = .5;
      if (T < 68.0) { idlePose(o, T); o.setFace('happy'); laughPose(col, T, .6); }
      else { cheerPose(o, T); o.setFace('grin'); laughPose(col, T, .8); }
      rain(T > 68.0 ? T : -100);
      if (T < 68.0) { const k = ease(seg(T, 65.02, 68.0)); look(camera, BAN + 5, RY + lerp(6.5, 6.6, k), lerp(12, 10.5, k), BAN + 5, RY + 6.3, -5); }
      else { const k = ease(seg(T, 68.0, 69.72)); look(camera, BAN + 6, RY + lerp(5, 6, k), lerp(14, 18, k), BAN + 6, RY + 3.5, 0); }
      sh.focus(BAN + 5, RY, 0);
      return { popups: [...P(T, 68.1, 'OLLIE IS RICH!', '#3dff8a', .14, true)], speed: T > 68 ? .3 : 0 };
    }
  };
});

// ---------- 17. Millionaire duck (69.72 - 72.38) ----------
S(69.72, 72.38, () => {
  const sh = makeShell({ sky: 0x7fd0ff, fog: [80, 300], shadowSize: 20 }); const { scene, camera } = sh;
  ground(scene, 0xf2d06b, 600);
  const pool = new THREE.Mesh(new THREE.BoxGeometry(18, .3, 10), M(0x3aa0e8, { roughness: .15 })); pool.position.set(0, .1, -8); scene.add(pool);
  const pile = new THREE.Group(); scene.add(pile); const r = rng(9);
  for (let i = 0; i < 90; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .15, 14), M(0xffcc33, { metalness: .7, roughness: .25 })); const a = r() * Math.PI * 2, d = r() * 3.4; const h = Math.max(0, 2.6 - d * .75) * r(); c.position.set(Math.cos(a) * d, h + .1, Math.sin(a) * d); c.rotation.set(r() * .6, r(), r() * .6); c.castShadow = true; pile.add(c); }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.6, 18), M(0xe6b020, { metalness: .6, roughness: .3 })); cone.position.y = 1.2; pile.add(cone);
  const dk = duck(scene, true); dk.position.set(0, 2.5, 0); dk.rotation.y = -Math.PI / 2 + .4;
  const ys = sign('DUCK BANK', 5, 1.4, '#ffcc33', '#111111'); ys.position.set(5, 5, -4); scene.add(ys);
  const rain = moneyRain(scene, 40, 0, 0, 0, 14);
  return {
    ...sh, update(T) {
      dk.position.y = 2.5 + Math.abs(Math.sin(T * 4)) * .15; dk.rotation.z = Math.sin(T * 3) * .05; rain(T);
      const k = ease(seg(T, 69.72, 72.38)); look(camera, lerp(-2, 1, k), lerp(4, 5.5, k), lerp(12, 10, k), 0, 3.6, 0);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 70.3, 'MILLIONAIRE', '#ffcc33', .14, true)] };
    }
  };
});

// ---------- 18. End: question (72.38 - end) ----------
S(72.38, TOTAL, () => {
  const W = roofWorld(); const { sh, scene } = W; const camera = sh.camera;
  const o = makeChar(OLLIE); scene.add(o.g); const col = makeChar(COLLECTOR); col.g.scale.setScalar(1.25); scene.add(col.g);
  const gp = makeChar(GRANDPA); scene.add(gp.g); const dk = duck(scene, true);
  const rain = moneyRain(scene, 60, BAN + 6, RY, 0, 18);
  return {
    ...sh, update(T) {
      o.g.position.set(BAN + 6, RY, 1); o.g.rotation.y = 0; laughPose(o, T, .8); col.g.position.set(BAN + 1.5, RY, 0); col.g.rotation.y = .4; laughPose(col, T + 1, .8);
      gp.g.position.set(BAN + 10.5, RY, 0); gp.g.rotation.y = -.4; laughPose(gp, T + 2, .8); dk.position.set(BAN + 8.3, RY, 3); dk.rotation.y = -Math.PI / 2; dk.userData.waddle(T); dk.position.y += RY;
      rain(T);
      const k = ease(seg(T, 72.38, TOTAL)); look(camera, BAN + 6, RY + lerp(5, 7, k), lerp(15, 21, k), BAN + 6, RY + 3.5, 0);
      sh.focus(BAN + 6, RY, 0);
      return { endcard: T - 73.7, popups: T < 73.7 ? [{ text: 'WOULD YOU PAY TO LAUGH?', color: '#3dff8a', y: .14, t0: 72.45, big: true }] : [] };
    }
  };
});
