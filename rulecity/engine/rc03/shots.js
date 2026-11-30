// RC03 – In a town where every lie makes you 1 cm shorter (English, timed to rc03/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, SK, confettiSystem, dustSystem, room, checkerTex, picture } from '../kit.js';

export const TOTAL = 69.3;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });

const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6];
const MAX = { skin: SKINS.tan, shirt: 0xff8a1f, pants: 0x2b4a8a, hair: 'curly', hairColor: 0x3a2414, shoes: 0xd6332f, face: 'happy' };
const TEACHER = () => makeChar({ skin: SKINS.light, shirt: 0x8e44ad, pants: 0x4a2a6a, dress: 0x8e44ad, hair: 'bun', hairColor: 0x8a4b20, glasses: true, face: 'angry' });
const H = 5.3; // character height

function town(scene, n = 12, z = -28) { for (let i = 0; i < n; i++) building(scene, -78 + i * 13, z, 12, 14 + (i * 7) % 12, 12, COLS[i % 7]); }
function bigSign(text, w, h, bg = '#d6332f', fg = '#fff') { return sign(text, w, h, bg, fg); }
function shrinkPop(scene) { // white puff ring
  const parts = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .9, flatShading: true })); scene.add(m); m.visible = false; parts.push({ m, a: i / 12 * Math.PI * 2 }); }
  return (u, x, y, z, r = 2) => parts.forEach(p => { const on = u >= 0 && u < .5; p.m.visible = on; if (!on) return; const k = easeOut(u / .5); p.m.position.set(x + Math.cos(p.a) * r * k, y + Math.sin(p.a * 2) * .3, z + Math.sin(p.a) * r * k); p.m.material.opacity = .9 * (1 - u / .5); p.m.scale.setScalar(.6 + k); });
}
function coffeeCup(parent) {
  const g = new THREE.Group(); parent.add(g);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(1, .8, 2.2, 24), M(0xffffff)); c.position.y = 1.1; c.castShadow = true; g.add(c);
  const cof = new THREE.Mesh(new THREE.CylinderGeometry(.92, .92, .05, 24), M(0x5a3420)); cof.position.y = 2.1; g.add(cof);
  const h = new THREE.Mesh(new THREE.TorusGeometry(.5, .14, 8, 16), M(0xffffff)); h.position.set(1.05, 1.2, 0); g.add(h);
  box(g, 2.2, .2, .1, 0xd6332f, 0, 1.1, .95, .03);
  return g;
}
function pigeon(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.6, 1.4, 2.6, 0x9aa3ad, 0, 1.6, 0, .5);
  box(g, 1.1, 1.1, 1.1, 0x6f7a88, 0, 2.7, 1.2, .4);
  box(g, .3, .25, .6, 0xff9a1a, 0, 2.6, 1.95, .08);
  [-.3, .3].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), M(0xff7a1a)); e.position.set(x * 1.6, 2.85, 1.7); g.add(e); });
  const wl = new THREE.Group(); wl.position.set(-.8, 2, 0); g.add(wl); box(wl, 2.2, .15, 1.8, 0x7f8894, -1.1, 0, 0, .06);
  const wr = new THREE.Group(); wr.position.set(.8, 2, 0); g.add(wr); box(wr, 2.2, .15, 1.8, 0x7f8894, 1.1, 0, 0, .06);
  [-.4, .4].forEach(x => box(g, .15, .9, .15, 0xff9a1a, x, .45, 0, .03));
  g.userData.flap = (t) => { wl.rotation.z = Math.sin(t * 22) * .8; wr.rotation.z = -Math.sin(t * 22) * .8; };
  return g;
}
function cat(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.4, 1.3, 3, 0xf0a030, 0, 1.6, 0, .4);
  box(g, 1.3, 1.2, 1.2, 0xf0a030, 0, 2.4, 1.8, .35);
  [-.35, .35].forEach(x => { const e = new THREE.Mesh(new THREE.ConeGeometry(.25, .5, 4), M(0xf0a030)); e.position.set(x, 3.15, 1.8); g.add(e); const ey = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), M(0x2a8a2a)); ey.position.set(x, 2.55, 2.42); g.add(ey); });
  [[-.45, 1.1], [.45, 1.1], [-.45, -1.1], [.45, -1.1]].forEach(([x, z]) => box(g, .35, 1.1, .35, 0xf0a030, x, .55, z, .1));
  const tail = box(g, .25, .25, 2, 0xd98a20, 0, 2.3, -2.1, .1); tail.rotation.x = -.7;
  return g;
}
function mailbox(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 2.6, 3.6, 2.2, 0x1d4ed8, 0, 2.8, 0, .3);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.6, 20, 1, false, 0, Math.PI), M(0x1d4ed8)); top.rotation.z = Math.PI / 2; top.rotation.y = Math.PI / 2; top.position.y = 4.6; g.add(top);
  box(g, 1.6, .22, .1, 0x111111, 0, 4.0, 1.12, .04);
  box(g, .5, 1, .5, 0x333333, -.8, .5, 0, .05); box(g, .5, 1, .5, 0x333333, .8, .5, 0, .05);
  const s = sign('MAIL', 1.6, .6, '#ffffff', '#1d4ed8', { border: '#1d4ed8' }); s.position.set(0, 3.2, 1.15); g.add(s);
  return g;
}
function school(parent) {
  const g = new THREE.Group(); parent.add(g);
  building(g, 0, 0, 30, 14, 14, 0xe8b04a, { trim: 0xd6332f });
  box(g, 6, 7, .5, 0x8a5a3a, 0, 3.5, 7.1, .05);
  const s = sign('SCHOOL', 12, 3, '#d6332f', '#ffffff'); s.position.set(0, 11.6, 7.3); g.add(s);
  return g;
}
function shoutPose(c, T) { resetPose(c); c.armL.rotation.z = -2.2; c.armR.rotation.z = 2.2; c.head.rotation.x = -.3; c.hips.position.y = 2 + Math.abs(Math.sin(T * 10)) * .15; }

// ---------- 1. Hook: lie -> shrink (0 - 5.6) ----------
S(0, 5.6, () => {
  const sh = makeShell({ shadowSize: 40 }); const { scene, camera } = sh;
  ground(scene, 0x8e97a2); patch(scene, 0, 0, 60, 60, 0x9aa3ad, .01); town(scene);
  [[-22, -12], [22, -12], [-26, 10], [26, 12]].forEach(([x, z], i) => tree(scene, x, z, [0xf0a030, 0x3fae4a][i % 2], 1.1));
  const sg = bigSign('EVERY LIE\n= -1 CM', 9, 5); sg.position.set(-9, 8, -8); sg.rotation.y = .35; scene.add(sg); box(scene, .4, 6, .4, 0x333333, -9, 3, -8.2, .05);
  const liar = randomChar('grin', { shirt: 0x16a085, hair: 'side' }); scene.add(liar.g);
  const friend = randomChar('neutral', { shirt: 0xff5fa2, hair: 'long' }); scene.add(friend.g);
  const walkers = []; for (let i = 0; i < 8; i++) { const c = randomChar('happy'); scene.add(c.g); walkers.push({ c, x0: -30 + i * 8, z: 8 + (i % 3) * 3, d: i % 2 ? 1 : -1 }); }
  const puff = shrinkPop(scene);
  return {
    ...sh, update(T) {
      liar.g.position.set(1.5, 0, 0); liar.g.rotation.y = -.9; friend.g.position.set(-2.5, 0, 0); friend.g.rotation.y = 1.0; idlePose(friend, T);
      const sc = T < 1.4 ? 1 : T < 3.5 ? lerp(1, .82, easeOut(seg(T, 1.4, 1.7))) : lerp(.82, .64, easeOut(seg(T, 3.5, 3.8)));
      liar.g.scale.setScalar(sc); idlePose(liar, T); liar.setFace(T > 1.4 ? 'shock' : 'grin'); if (T < 1.4) { liar.armR.rotation.x = -1.2 + Math.sin(T * 10) * .3; }
      friend.setFace(T > 3.6 ? 'shock' : 'neutral');
      walkers.forEach((w, i) => { w.c.g.position.set(w.x0 + w.d * T * 4, 0, w.z); w.c.g.rotation.y = w.d * Math.PI / 2; runPose(w.c, T * 9 + i, .5); });
      puff(T - 1.4, 1.5, 1, 0); if (T > 3.5) puff(T - 3.5, 1.5, 1, 0);
      const k = ease(T / 5.6); look(camera, lerp(-14, 3, k), lerp(16, 5, k), lerp(26, 12, k), lerp(-4, 0, k), lerp(5, 3.5, k), 0);
      sh.focus(0, 0, 0);
      const pop = []; if (T > 1.45) pop.push({ text: '-1 CM', color: '#ff4040', y: .2, t0: 1.45, big: true }); if (T > 3.55) pop.push({ text: '-1 CM', color: '#ff4040', y: .3, t0: 3.55 });
      return { popups: pop };
    }
  };
});

// ---------- 2. Politicians the size of hamsters (5.6 - 7.8) ----------
S(5.6, 7.8, () => {
  const sh = makeShell({ shadowSize: 25 }); const { scene, camera } = sh;
  ground(scene, 0x8e97a2); town(scene, 10, -24);
  const stage = box(scene, 14, 1.2, 7, 0xd6332f, 0, .6, -4, .1);
  const banner = bigSign('VOTE FOR ME!', 10, 2.4, '#1d4ed8'); banner.position.set(0, 8, -7.4); scene.add(banner);
  const pod = new THREE.Group(); scene.add(pod); pod.position.set(0, 1.2, -3); box(pod, 2.4, 3.4, 1.6, 0x8a5a3a, 0, 1.7, 0, .1);
  const mic = box(pod, .12, 1.4, .12, 0x222222, 0, 4, .3, .02); const mh = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), M(0x333333)); mh.position.set(0, 4.75, .3); pod.add(mh);
  const pol = makeChar({ skin: SKINS.light, shirt: 0x2b2b2b, pants: 0x2b2b2b, tie: 0xd6332f, hair: 'side', hairColor: 0xdddddd, face: 'grin' }); pol.g.scale.setScalar(.16); pol.g.position.set(0, 4.6, 0); pod.add(pol.g);
  const crowd = []; for (let i = 0; i < 10; i++) { const c = randomChar('neutral'); c.g.position.set(-8 + (i % 5) * 4, 0, 5 + Math.floor(i / 5) * 3.5); c.g.rotation.y = Math.PI; scene.add(c.g); crowd.push(c); }
  return {
    ...sh, update(T) {
      cheerPose(pol, T * .7); pol.setFace('grin');
      crowd.forEach((c, i) => { idlePose(c, T + i); c.setFace(T > 6.9 ? 'grin' : 'neutral'); });
      const k = easeOut(seg(T, 5.6, 7.0)); look(camera, lerp(5, 1.2, k), lerp(8, 6.3, k), lerp(12, 2.6, k), 0, 6.1, -3);
      sh.focus(0, 0, -3);
      return { popups: T > 6.9 ? [{ text: 'HAMSTER SIZE!', color: '#ffd23a', y: .2, t0: 6.9 }] : [] };
    }
  };
});

// ---------- 3. Salesman on a ladder (7.8 - 11.25) ----------
S(7.8, 11.25, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.5, hemi: 1.3, shadowSize: 18 }); const { scene, camera } = sh;
  const ft = checkerTex('#f4e3c3', '#c9a77a', 8); ft.repeat.set(4, 4);
  room(scene, 30, 24, 14, 0x9fd3ff, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 16, 4.6, 3, 0xffffff, 0, 2.3, -3, .1); box(scene, 16.4, .4, 3.4, 0xd6332f, 0, 4.7, -3, .05);
  const reg = box(scene, 2, 1.2, 1.4, 0x333333, 2.5, 5.5, -3, .1);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) box(scene, 1.6, 1.6, 1, COLS[(i + j) % 7], -10 + j * 4, 2 + i * 2.5, -11.5, .2);
  const ss = bigSign('SHOP', 6, 1.8, '#ffd23a', '#d6332f'); ss.position.set(0, 11, -11.8); scene.add(ss);
  const ladder = new THREE.Group(); scene.add(ladder); ladder.position.set(-1, 0, -.9); ladder.rotation.x = -.18;
  [-.6, .6].forEach(x => box(ladder, .15, 5.6, .15, 0xc0c0c0, x, 2.8, 0, .03)); for (let i = 0; i < 7; i++) box(ladder, 1.3, .12, .15, 0xc0c0c0, 0, .5 + i * .8, 0, .02);
  const sm = makeChar({ skin: SKINS.brown, shirt: 0xffffff, pants: 0x111111, tie: 0x2f7bd8, hair: 'default', face: 'grin' }); sm.g.scale.setScalar(.32); scene.add(sm.g);
  const cust = randomChar('neutral', { shirt: 0xf2c230 }); cust.g.position.set(5.5, 0, 2.5); cust.g.rotation.y = Math.PI + .6; scene.add(cust.g);
  return {
    ...sh, update(T) {
      const u = clamp((T - 7.9) / 2.6);
      sm.g.position.set(-1, u * 4.6, -.6 - u * .9); sm.g.rotation.y = Math.PI; resetPose(sm);
      const s = Math.sin(T * 12); sm.armL.rotation.x = -2.6 + s * .4; sm.armR.rotation.x = -2.6 - s * .4; sm.legL.rotation.x = -.4 - s * .4; sm.legR.rotation.x = -.4 + s * .4;
      if (u >= 1) { sm.g.rotation.y = 0; cheerPose(sm, T); }
      idlePose(cust, T); cust.setFace(T > 10 ? 'tired' : 'neutral'); cust.head.rotation.y = 0;
      const k = ease(seg(T, 7.8, 11.25)); look(camera, lerp(3, 0, k), lerp(3.5, 6.5, k), lerp(11, 9, k), -1, lerp(2.5, 5, k), -1.5);
      sh.focus(0, 0, 0);
      return {};
    }
  };
});

// ---------- 4. Tallest man: honest grandpa (11.25 - 16.0) ----------
S(11.25, 16.0, () => {
  const sh = makeShell({ shadowSize: 60, sky: 0xaee0ff }); const { scene, camera } = sh;
  ground(scene, 0x7ed36a); patch(scene, 0, 0, 300, 10, 0xc7c2b8, .02);
  for (let i = 0; i < 9; i++) building(scene, -48 + i * 12, -20, 10, 8 + (i % 3) * 2, 10, [0xf2f2f2, 0xffe2c4, 0xd6f0ff, 0xffd6e8][i % 4]);
  [[-20, 10], [18, 12]].forEach(([x, z]) => tree(scene, x, z, 0x3fae4a, 1.2));
  const gp = makeChar({ skin: SKINS.pale, shirt: 0x6b8e5a, vest: 0x8a5a3a, pants: 0x5a4a3a, hair: 'bald', mustache: true, glasses: true, face: 'calm' }); gp.g.scale.setScalar(2.8); gp.g.position.set(0, 0, -4); scene.add(gp.g);
  const people = []; for (let i = 0; i < 6; i++) { const c = randomChar('shock'); c.g.position.set((i < 3 ? -14 : 6) + (i % 3) * 4, 0, 1 + (i % 2) * 2); c.g.rotation.y = Math.PI * .9; scene.add(c.g); people.push(c); }
  return {
    ...sh, update(T) {
      idlePose(gp, T, .5); gp.armR.rotation.z = 2.4 + Math.sin(T * 5) * .3; gp.setFace(T > 13.5 ? 'happy' : 'calm');
      people.forEach((c, i) => { idlePose(c, T + i); c.head.rotation.x = -.5; c.g.rotation.y = 0; c.g.rotation.y = Math.PI + Math.atan2(c.g.position.x, c.g.position.z + 4) * 0; });
      const k = ease(seg(T, 11.25, 16.0)); look(camera, lerp(2, 6, k), lerp(5, 9, k), lerp(16, 30, k), 0, lerp(5, 11, k), -4);
      sh.focus(0, 0, 0);
      return { popups: T > 14.5 ? [{ text: '0 LIES!', color: '#7dff6a', y: .2, t0: 14.5, big: true }] : [] };
    }
  };
});

// ---------- 5-7. Classroom: Max late, lies, shrinks (16.0 - 30.6) ----------
function classroom(variant) {
  return () => {
    const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.5, hemi: 1.3, shadowSize: 20 }); const { scene, camera } = sh;
    room(scene, 32, 26, 14, 0xf2e2b0, M(0xb07a4a, { roughness: .8 }));
    box(scene, 14, 6, .3, 0x2f5a3a, 0, 7, -12.8, .1); box(scene, 14.6, .4, .6, 0x8a5a3a, 0, 3.8, -12.6, .05);
    const bt = canvasTex(512, 220, g => { g.fillStyle = '#2f5a3a'; g.fillRect(0, 0, 512, 220); g.fillStyle = '#fff'; g.font = `700 60px ${FONT}`; g.textAlign = 'center'; g.fillText('2 + 2 = 4', 256, 90); g.font = `700 40px ${FONT}`; g.fillText('HOMEWORK DUE!', 256, 170); });
    const bp = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.6), new THREE.MeshBasicMaterial({ map: bt })); bp.position.set(0, 7, -12.6); scene.add(bp);
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .2, 24), M(0xffffff)); clock.rotation.x = Math.PI / 2; clock.position.set(10, 10, -12.8); scene.add(clock);
    box(scene, 4, 8, .3, 0x8a5a3a, -15.8, 4, 4, .05).rotation.y = Math.PI / 2;
    const desks = []; for (let i = 0; i < 6; i++) { const d = new THREE.Group(); d.position.set(-7 + (i % 3) * 7, 0, -1 + Math.floor(i / 3) * 6); scene.add(d); box(d, 4, .3, 2.6, 0xd9a060, 0, 3.4, 0, .05); box(d, .3, 3.4, .3, 0x666666, -1.6, 1.7, 0, .02); box(d, .3, 3.4, .3, 0x666666, 1.6, 1.7, 0, .02); desks.push(d); }
    const kids = []; for (let i = 0; i < 4; i++) { const c = randomChar('happy'); c.g.scale.setScalar(.85); const d = desks[[0, 2, 3, 5][i]]; c.g.position.set(d.position.x, 0, d.position.z + 1.8); c.g.rotation.y = Math.PI; scene.add(c.g); kids.push(c); }
    const teacher = TEACHER(); teacher.g.position.set(-4, 0, -9); scene.add(teacher.g);
    const max = makeChar(MAX); scene.add(max.g);
    const puff = shrinkPop(scene);
    const pops = [23.48, 26.68, 29.44, 29.72, 29.92]; const scales = [1, .8, .64, .5, .38, .26];
    return {
      ...sh, update(T) {
        kids.forEach((c, i) => { idlePose(c, T + i); c.g.rotation.y = 0; c.setFace(T > 24 ? 'grin' : 'happy'); c.head.rotation.y = 0; });
        idlePose(teacher, T, .3); teacher.g.rotation.y = .5;
        teacher.armL.rotation.x = teacher.armR.rotation.x = -1.3; teacher.armL.rotation.z = .6; teacher.armR.rotation.z = -.6;
        let out = {};
        if (variant === 'late') {
          // Max bursts in from the door (16.0 - 20.5)
          const u = clamp((T - 16.8) / 1.6);
          max.g.position.set(-15 + u * 10, 0, 4 - u * 6); max.g.rotation.y = Math.atan2(10, -6);
          if (u < 1) { runPose(max, T * 15, 1.1); max.setFace('shock'); } else { resetPose(max); max.g.rotation.y = -2.4; max.setFace('grin'); max.armR.rotation.x = -.4; max.head.rotation.z = .15; }
          teacher.setFace(T > 18.3 ? 'angry' : 'neutral'); teacher.g.rotation.y = T > 18 ? 1.0 : .2;
          if (T > 19.2) { teacher.armR.rotation.x = -1.6; teacher.armR.rotation.z = 0; }
          if (T < 18.4) look(camera, -12, 10, 13, -10 + u * 6, 3.5, 2 - u * 3); else { const k = ease(seg(T, 18.4, 20.5)); look(camera, lerp(4, 2, k), 5.6, lerp(6, 3, k), -4.5, 4.6, -5); }
          sh.focus(-4, 0, -3);
          const pop = []; if (T > 18.35) pop.push({ text: 'LATE!', color: '#ff4040', y: .2, t0: 18.35, big: true }); if (T > 19.5) pop.push({ text: 'WHY?!', color: '#ffd23a', y: .3, t0: 19.5 });
          out = { popups: pop };
        } else if (variant === 'excuse') {
          // 20.5 - 23.4 : close-up of Max lying
          max.g.position.set(-5, 0, -2); max.g.rotation.y = -2.4; resetPose(max); max.setFace(T > 21.8 ? 'grin' : 'neutral');
          max.armL.rotation.z = -.6 - Math.abs(Math.sin(T * 6)) * .8; max.armR.rotation.z = .6 + Math.abs(Math.sin(T * 6 + 1)) * .8; max.armL.rotation.x = max.armR.rotation.x = -.8;
          teacher.setFace('angry'); teacher.g.rotation.y = 1.0;
          const k = ease(seg(T, 20.5, 23.4)); look(camera, lerp(-9.5, -9, k), 5.2, lerp(-5, -6.2, k), -5, lerp(4.8, 5, k), -2);
          sh.focus(-4, 0, -3);
          out = { popups: T > 21.9 ? [{ text: 'A DRAGON ATE IT!', color: '#ff7a1a', y: .2, t0: 21.9 }] : [] };
        } else {
          // 23.4 - 30.6 : POP POP POP – shrinking
          let i = 0; while (i < pops.length && T >= pops[i]) i++;
          const prev = scales[Math.max(0, i - 1)], cur = scales[i];
          const sc = i === 0 ? 1 : lerp(i > 0 ? scales[i - 1] : 1, cur, easeOut(seg(T, pops[i - 1], pops[i - 1] + .18)));
          const bounce = i > 0 ? Math.sin(clamp((T - pops[i - 1]) / .35) * Math.PI) * .08 : 0;
          max.g.scale.set(sc * (1 + bounce), sc * (1 - bounce), sc * (1 + bounce));
          max.g.position.set(-5, 0, -2); max.g.rotation.y = -2.4; resetPose(max); max.setFace(i === 0 ? 'grin' : i < 3 ? 'shock' : 'tired');
          if (i < 3) { max.armL.rotation.z = -.9; max.armR.rotation.z = .9; max.armL.rotation.x = max.armR.rotation.x = -.8; } else { max.armL.rotation.z = -2.5; max.armR.rotation.z = 2.5; }
          teacher.setFace(i > 2 ? 'shock' : 'angry'); teacher.g.rotation.y = 1.0; teacher.head.rotation.x = .3;
          kids.forEach(c => { c.g.rotation.y = -2.0; c.setFace(i > 2 ? 'shock' : 'grin'); });
          if (i > 0) puff(T - pops[i - 1], -5, sc * 2, -2, 1.5 + sc * 2);
          const h = H * sc; const k = ease(seg(T, 23.4, 30.6));
          look(camera, -5 + lerp(-4.5, -3, k) * Math.max(sc, .4), lerp(5.2, 2.2, k), -2 + lerp(-4, -5, k) * Math.max(sc, .4) + 0, -5, h * .75, -2, T - (pops[i - 1] || -9) < .25 ? .12 : 0, T);
          sh.focus(-5, 0, -2);
          const pop = []; for (let j = 0; j < i; j++) if (T - pops[j] < 1.2) pop.push({ text: j < 2 ? '-1 CM' : 'POP!', color: '#ff4040', y: .16 + (j % 3) * .09, t0: pops[j], big: j === 0 });
          out = { popups: pop, flash: i > 0 && T - pops[i - 1] < .07 ? .5 : 0 };
        }
        return out;
      }
    };
  };
}
S(16.0, 20.5, classroom('late'));
S(20.5, 23.4, classroom('excuse'));
S(23.4, 30.6, classroom('shrink'));

// ---------- 8-12. Tiny world (30.6 - 41.4) – the world is scaled up 4.5x around Max ----------
function tiny(variant) {
  return () => {
    const sh = makeShell({ shadowSize: 30, sky: 0xaee0ff, fog: [120, 420] }); const { scene, camera } = sh;
    const W = new THREE.Group(); W.scale.setScalar(4.5); scene.add(W);
    ground(scene, 0xc7c2b8, 1200);
    for (let i = 0; i < 10; i++) building(W, -60 + i * 13, -18, 12, 14 + (i * 5) % 8, 12, COLS[i % 7]);
    patch(W, 0, 6, 400, 8, 0x6f7782, .01);
    lamp(W, -6, -6); lamp(W, 14, -6); bench(W, 4, -8, 0);
    const max = makeChar({ ...MAX, face: 'shock' }); scene.add(max.g);
    let cup, pg, shoes = [], car, kitty, mbox, conf;
    if (variant === 'cup') { cup = coffeeCup(W); cup.position.set(.6, 0, .2); pg = pigeon(W); }
    if (variant === 'shoes') { for (let i = 0; i < 4; i++) { const c = randomChar('happy'); W.add(c.g); shoes.push({ c, x0: -14 + i * 7, z: -2.4 + (i % 2) * 3.4, d: i % 2 ? -1 : 1 }); } }
    if (variant === 'car' || variant === 'cat') { car = vehicle(scene, 0xff3b6b, 7); car.scale.setScalar(.75); kitty = cat(W); }
    if (variant === 'mail') { mbox = mailbox(W); mbox.position.set(3, 0, -1); }
    const dust = dustSystem(scene, 20);
    return {
      ...sh, update(T) {
        let out = {};
        if (variant === 'cup') {
          // 30.6 - 35.0 : next to a coffee cup, pigeon dives at 33.3
          max.g.position.set(-7, 0, 6); max.g.rotation.y = .5; resetPose(max);
          if (T < 33.3) { max.setFace('shock'); max.armL.rotation.z = -.6; max.armR.rotation.z = .6; max.head.rotation.x = -.3; }
          else { runPose(max, T * 16, 1.1); max.setFace('shock'); max.g.rotation.y = -Math.PI / 2; max.g.position.x = -7 - (T - 33.3) * 7; max.armL.rotation.x = max.armR.rotation.x = -2.6; }
          const pu = clamp((T - 32.9) / 1.2);
          pg.position.set(lerp(6, -1.6 - (T > 34.1 ? (T - 34.1) * 2 : 0), easeOut(pu)), lerp(9, 0, easeOut(pu)), lerp(-6, 1.3, easeOut(pu))); pg.rotation.y = -1.9; pg.rotation.x = lerp(.5, 0, pu); pg.userData.flap(T); pg.visible = T > 32.9;
          if (T < 32.9) { const k = ease(seg(T, 30.6, 32.9)); look(camera, lerp(-12, -7, k), lerp(4, 6, k), lerp(16, 22, k), lerp(-8, -4, k), lerp(3.5, 6, k), 3); }
          else look(camera, -4, 9, 36, -9, 5, 0, T > 34 ? .15 : 0, T);
          sh.focus(0, 0, 2);
          const pop = []; if (T > 31.9 && T < 33.2) pop.push({ text: 'COFFEE CUP SIZE!', color: '#ffffff', y: .2, t0: 31.9 }); if (T > 33.4) pop.push({ text: 'PIGEON!!!', color: '#ffd23a', y: .2, t0: 33.4, big: true });
          out = { popups: pop };
        } else if (variant === 'shoes') {
          // 35.0 - 37.2 : run between giant feet
          const x = -12 + (T - 35.0) * 9; max.g.position.set(x, 0, 2); max.g.rotation.y = Math.PI / 2; runPose(max, T * 16, 1.15); max.setFace('shock');
          shoes.forEach((s, i) => { s.c.g.position.set(s.x0 + s.d * (T - 35) * 2.2, 0, s.z); s.c.g.rotation.y = s.d * Math.PI / 2; runPose(s.c, T * 5 + i * 1.7, .45); });
          look(camera, x - 3, 1.6, 9, x + 2, 3.5, 0, .05, T); sh.focus(x, 0, 0);
          out = { speed: .4, vignette: .3 };
        } else if (variant === 'car') {
          // 37.2 - 38.6 : jumps onto a toy car
          const u = T - 37.2; const cx = -6 + u * (u < .5 ? 4 : 16);
          car.position.set(cx, 0, 2); car.rotation.y = 0;
          if (u < .5) { const j = Math.sin(u / .5 * Math.PI); max.g.position.set(cx - 4 + u * 8, j * 3 + u / .5 * 3.2 * (1 - j * 0), 2); resetPose(max); max.armL.rotation.z = -2.4; max.armR.rotation.z = 2.4; max.setFace('determined'); max.g.position.y = Math.max(max.g.position.y, 0); }
          else { max.g.position.set(cx - .5, 3.55, 2); resetPose(max); max.legL.rotation.z = -.3; max.legR.rotation.z = .3; max.armL.rotation.z = -1.2; max.armR.rotation.z = 1.2; max.setFace('grin'); }
          max.g.rotation.y = Math.PI / 2; kitty.visible = false;
          look(camera, cx - 6, 5, 14, cx + 1, 4.5, 2, .06, T); sh.focus(cx, 0, 0);
          out = { speed: u > .5 ? .8 : 0, popups: u > .3 ? [{ text: 'TOY CAR!', color: '#ff3b6b', y: .2, t0: 37.5 }] : [] };
        } else if (variant === 'cat') {
          // 38.6 - 39.7 : cat pounces, misses
          const u = T - 38.6; const cx = 4 + u * 18; car.position.set(cx, 0, 2);
          max.g.position.set(cx - .5, 3.55, 2); max.g.rotation.y = Math.PI / 2; resetPose(max); max.armL.rotation.z = -2.4; max.armR.rotation.z = 2.4; max.setFace('shock');
          kitty.visible = true; const p = clamp(u / .7); kitty.position.set(lerp(4.6, 4.2, p) + 0, Math.sin(p * Math.PI) * 2.2, lerp(-4, 1, p)); kitty.rotation.y = .2; kitty.rotation.x = lerp(-.3, .4, p);
          look(camera, 30, 9, 30, 18 + u * 6, 6, 0, p > .9 ? .2 : 0, T); sh.focus(cx, 0, 0);
          out = { speed: .6, popups: u > .5 ? [{ text: 'MISSED!', color: '#7dff6a', y: .2, t0: 39.1 }] : [] };
        } else {
          // 39.7 - 41.4 : jump into the mailbox slot
          const u = T - 39.7; const slot = new THREE.Vector3(13.5, 18, 4);
          if (u < .6) { max.g.position.set(-2 + u * 12, 0, 6); max.g.rotation.y = Math.PI / 2; runPose(max, T * 16, 1.1); }
          else if (u < 1.2) { const v = (u - .6) / .6; max.g.position.set(lerp(5.2, slot.x, v), Math.sin(v * Math.PI) * 6 + v * slot.y, lerp(6, slot.z + 1, v)); resetPose(max); max.armL.rotation.z = -2.6; max.armR.rotation.z = 2.6; max.g.rotation.y = .4; max.g.rotation.x = v * 1.2; }
          else { max.g.visible = false; }
          max.setFace('determined');
          const k = ease(seg(u, 0, 1.7)); look(camera, lerp(-6, 0, k), lerp(5, 14, k), lerp(26, 30, k), lerp(4, 12, k), lerp(5, 15, k), 0);
          sh.focus(8, 0, 0);
          out = { popups: u > 1.15 ? [{ text: 'HIDE!', color: '#4fc3ff', y: .2, t0: 40.85 }] : [] };
        }
        return out;
      }
    };
  };
}
S(30.6, 35.0, tiny('cup'));
S(35.0, 37.2, tiny('shoes'));
S(37.2, 38.6, tiny('car'));
S(38.6, 39.7, tiny('cat'));
S(39.7, 41.4, tiny('mail'));

// ---------- 13. Inside the mailbox: the tiny letter (41.4 - 47.15) ----------
S(41.4, 47.15, () => {
  const sh = makeShell({ sky: 0x0b1a40, fog: null, sun: .25, hemi: .35, shadowSize: 15 }); const { scene, camera } = sh;
  room(scene, 24, 20, 16, 0x1a3a9a, M(0x1a3a9a));
  const r = rng(4); for (let i = 0; i < 26; i++) { const l = box(scene, 4 + r() * 3, .15, 2.6 + r() * 1.4, [0xffffff, 0xf7efd6, 0xe6f0ff][i % 3], (r() - .5) * 18, .1 + r() * .6, (r() - .5) * 14, .05); l.rotation.y = r() * 3; }
  const slit = box(scene, 8, .8, .2, M(0xfff6d0, { emissive: 0xfff2c0, emissiveIntensity: 2 }), 0, 12, -9.8, .05);
  const beam = new THREE.SpotLight(0xfff2c0, 400, 40, .45, .5); beam.position.set(0, 12, -9); beam.target.position.set(0, 0, 1); scene.add(beam, beam.target);
  const lt = canvasTex(512, 340, g => { g.fillStyle = '#fff7e0'; g.fillRect(0, 0, 512, 340); g.strokeStyle = '#d6332f'; g.lineWidth = 12; g.strokeRect(14, 14, 484, 312); g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.font = `700 52px ${FONT}`; g.fillText('EVERY TRUTH', 256, 120); g.fillText('MAKES YOU', 256, 190); g.fillStyle = '#1f9a3a'; g.font = `700 70px ${FONT}`; g.fillText('+1 CM TALLER', 256, 275); });
  const letter = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4), new THREE.MeshStandardMaterial({ map: lt, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: .35 })); letter.rotation.x = -Math.PI / 2; letter.position.set(0, .9, 1); scene.add(letter);
  const glow = new THREE.PointLight(0xfff0a0, 0, 10); glow.position.set(0, 2.5, 1); scene.add(glow);
  const max = makeChar({ ...MAX, face: 'shock' }); scene.add(max.g);
  const dust = dustSystem(scene, 18, 0xffffff);
  return {
    ...sh, update(T) {
      const u = T - 41.4;
      if (u < .4) { max.g.position.set(-1, lerp(11, .7, easeIn(u / .4)), -6 + u * 10); resetPose(max); max.armL.rotation.z = -2.6; max.armR.rotation.z = 2.6; }
      else { max.g.position.set(-1, .7, -2); resetPose(max); max.g.rotation.y = .2; }
      max.setFace(u < .8 ? 'shock' : T > 43.3 ? 'happy' : 'neutral');
      if (T > 42.3 && T < 43.3) { max.hips.rotation.x = .5; max.armL.rotation.x = max.armR.rotation.x = -1.2; }
      if (T > 43.3) { max.armL.rotation.x = max.armR.rotation.x = -1.0; max.head.rotation.x = .5; }
      if (T > 45.0) { max.setFace('grin'); max.head.rotation.x = .1; max.armR.rotation.z = 2.3; }
      glow.intensity = T > 42.8 ? 20 + Math.sin(T * 4) * 5 : 0;
      dust(u - .4, -1, -2);
      if (T < 42.8) look(camera, 5, 6, 8, -1, 3, -2, u > .4 && u < .7 ? .2 : 0, T);
      else if (T < 45.0) { const k = ease(seg(T, 42.8, 44.2)); look(camera, lerp(2, 0, k), lerp(6, 6.5, k), lerp(6, 2.4, k), 0, .9, lerp(-.5, .9, k)); }
      else look(camera, 4, 4.5, 8, -.5, 3, -1);
      sh.focus(0, 0, 0);
      const pop = []; if (T > 46.0) pop.push({ text: '+1 CM!', color: '#7dff6a', y: .2, t0: 46.0, big: true });
      return { popups: pop, vignette: .5 };
    }
  };
});

// ---------- 14-17. Truths: Max grows ... and grows (47.15 - 69.3) ----------
function street(variant) {
  return () => {
    const sh = makeShell({ shadowSize: variant === 'grow' ? 30 : 80, sky: 0xaee0ff, fog: [150, 500] }); const { scene, camera } = sh;
    ground(scene, 0x8e97a2, 1200); patch(scene, 0, 8, 600, 10, 0x6f7782, .02);
    for (let i = 0; i < 6; i++) building(scene, -110 + i * 13, -20, 12, 16 + (i * 5) % 8, 12, COLS[i % 7]);
    for (let i = 0; i < 4; i++) building(scene, 50 + i * 13, -20, 12, 14 + (i * 3) % 6, 12, COLS[(i + 3) % 7]);
    const sc = school(scene); sc.position.set(0, 0, -26);
    const mb = mailbox(scene); mb.position.set(-14, 0, 0);
    [[-26, 2], [26, 2]].forEach(([x, z]) => tree(scene, x, z, 0x3fae4a, 1.1));
    const max = makeChar({ ...MAX, face: 'determined' }); scene.add(max.g);
    const teacher = TEACHER(); scene.add(teacher.g);
    const people = []; for (let i = 0; i < 7; i++) { const c = randomChar('shock'); c.g.position.set(4 + i * 4.5, 0, 12 + (i % 2) * 3); scene.add(c.g); people.push(c); }
    const booms = [49.84, 52.72, 54.88]; const sizes = [.26, .55, .8, 1.1];
    const ring = shrinkPop(scene);
    return {
      ...sh, update(T) {
        let out = {};
        teacher.visible = variant !== 'grow';
        people.forEach((c, i) => { idlePose(c, T + i); c.g.rotation.y = Math.PI + Math.atan2(c.g.position.x - max.g.position.x, c.g.position.z - max.g.position.z) - Math.PI; c.head.rotation.x = variant === 'grow' ? -.2 : -.6; });
        if (variant === 'grow') {
          // 47.15 - 55.5 : three truths, three booms
          let i = 0; while (i < booms.length && T >= booms[i]) i++;
          const s = i === 0 ? sizes[0] : lerp(sizes[i - 1], sizes[i], easeOut(seg(T, booms[i - 1], booms[i - 1] + .25)));
          max.g.scale.setScalar(s); max.g.position.set(-10, 0, 3); max.g.rotation.y = .3;
          const shouting = (T > 48.2 && T < 49.8) || (T > 51.1 && T < 52.5) || (T > 53.2 && T < 54.9);
          if (shouting) { shoutPose(max, T); max.setFace('shock'); } else { cheerPose(max, T); max.setFace('grin'); }
          if (i > 0) ring(T - booms[i - 1], -10, s * 2, 3, 2 + s * 3);
          const h = H * s; look(camera, -10 + 3 + h * .9, h * .8 + 1, 3 + 6 + h * 1.4, -10, h * .6, 3, i > 0 && T - booms[i - 1] < .3 ? .2 : 0, T);
          sh.focus(-10, 0, 3);
          const pop = []; booms.forEach((b, j) => { if (T > b && T - b < 1.5) pop.push({ text: '+1 CM!', color: '#7dff6a', y: .18, t0: b, big: true }); });
          if (T > 48.4 && T < 49.8) pop.push({ text: 'NO HOMEWORK!', color: '#ffffff', y: .3, t0: 48.4 });
          if (T > 51.3 && T < 52.7) pop.push({ text: 'SCARED OF THE DARK!', color: '#ffffff', y: .3, t0: 51.3 });
          if (T > 53.4 && T < 54.9) pop.push({ text: 'TEDDY BEAR!', color: '#ffffff', y: .3, t0: 53.4 });
          out = { popups: pop, flash: booms.some(b => T > b && T - b < .08) ? .6 : 0, flashColor: '180,255,180' };
        } else if (variant === 'huge') {
          // 55.5 - 58.85 : keeps growing
          const s = lerp(1.1, 4.5, easeIn(seg(T, 55.5, 58.85)) * .7 + seg(T, 55.5, 58.85) * .3);
          max.g.scale.setScalar(s); max.g.position.set(-10, 0, 3); max.g.rotation.y = .3; resetPose(max); max.setFace(T > 57.2 ? 'shock' : 'grin');
          max.armL.rotation.z = -.5; max.armR.rotation.z = .5; max.head.rotation.x = .3;
          teacher.g.position.set(4, 0, 6); teacher.g.rotation.y = -1.2; idlePose(teacher, T); teacher.setFace('shock');
          const h = H * s; look(camera, 14 + h * .6, 3 + h * .3, 22 + h * .9, -10, h * .5, 3, .06, T);
          sh.focus(-10, 0, 3);
          out = { popups: T > 57.4 ? [{ text: "IT WON'T STOP!", color: '#ff7a1a', y: .2, t0: 57.4 }] : [] };
        } else {
          // school + end
          const s = 6.2; max.g.scale.setScalar(s); max.g.position.set(-8, 0, -6); max.g.rotation.y = .25; resetPose(max);
          teacher.g.position.set(6, 0, 15); teacher.g.rotation.y = Math.PI + .5; idlePose(teacher, T, .2); teacher.head.rotation.x = -.7;
          if (variant === 'school') {
            max.setFace(T > 63.6 ? 'grin' : 'shock'); max.head.rotation.x = .35; max.armR.rotation.x = T > 63.6 ? -2.6 : 0; max.armR.rotation.z = T > 63.6 ? .3 : .2; max.head.rotation.z = T > 63.6 ? .2 : 0;
            teacher.setFace(T > 62.0 ? 'angry' : 'shock'); if (T > 62.0) { teacher.armR.rotation.x = -2.4; }
            if (T < 61.1) { const k = ease(seg(T, 58.85, 61.1)); look(camera, lerp(30, 40, k), lerp(10, 22, k), lerp(50, 70, k), -4, lerp(14, 22, k), -12); }
            else { const k = ease(seg(T, 61.1, 64.75)); look(camera, lerp(2, 1, k), 2.2, lerp(25, 24, k), lerp(-2, -6, k), lerp(12, 22, k), -6); }
            sh.focus(-4, 0, -6);
            const pop = []; if (T > 59.6 && T < 61.1) pop.push({ text: 'TALLER THAN THE SCHOOL!', color: '#ffd23a', y: .2, t0: 59.6 });
            if (T > 62.8) pop.push({ text: 'MAX...', color: '#ffffff', y: .2, t0: 62.8 }); if (T > 63.75) pop.push({ text: 'IS THAT THE TRUTH?', color: '#ffd23a', y: .29, t0: 63.75 });
            out = { popups: pop };
          } else {
            cheerPose(max, T * .6); max.setFace('grin'); teacher.setFace('shock');
            const k = ease(seg(T, 64.75, TOTAL)); look(camera, lerp(30, 24, k), lerp(14, 18, k), lerp(70, 62, k), -6, lerp(18, 20, k), -8);
            sh.focus(-4, 0, -6);
            out = { endcard: T - 64.9 };
          }
        }
        return out;
      }
    };
  };
}
S(47.15, 55.5, street('grow'));
S(55.5, 58.85, street('huge'));
S(58.85, 64.75, street('school'));
S(64.75, TOTAL, street('end'));
