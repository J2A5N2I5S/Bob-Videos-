// RC05 – In a town where you have to say every thought out loud (English, timed to rc05/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, checkerTex } from '../kit.js';

export const TOTAL = 63.9;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });

const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6];
const LEO = { skin: SKINS.tan, shirt: 0xf2c230, pants: 0x23314d, hair: 'side', hairColor: 0x8a4b20, shoes: 0xd6332f, face: 'happy' };
const MIA = { skin: SKINS.dark, shirt: 0x9b6bd6, pants: 0x2b2b2b, hair: 'bun', hairColor: 0x1a120c, shoes: 0xffffff, face: 'happy' };
const MOM = { skin: SKINS.tan, shirt: 0x16a085, dress: 0x16a085, pants: 0x1e824c, hair: 'long', hairColor: 0x8a4b20, face: 'angry' };

// ---------- helpers ----------
function bubble(text, col = '#ffffff', fg = '#111') {
  const lines = text.split('\n'); const w = 512, h = 120 + lines.length * 70;
  const tex = canvasTex(w, h, g => {
    g.fillStyle = col; g.strokeStyle = '#111'; g.lineWidth = 10; const r = 50;
    g.beginPath(); g.moveTo(r, 8); g.arcTo(w - 8, 8, w - 8, h - 40, r); g.arcTo(w - 8, h - 40, 8, h - 40, r); g.lineTo(w / 2 + 30, h - 40); g.lineTo(w / 2 - 10, h - 4); g.lineTo(w / 2 - 30, h - 40); g.arcTo(8, h - 40, 8, 8, r); g.arcTo(8, 8, w - 8, 8, r); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 64; g.font = `700 ${fs}px ${FONT}`;
    const mw = Math.max(...lines.map(l => g.measureText(l).width)); if (mw > w * .86) { fs *= w * .86 / mw; g.font = `700 ${fs}px ${FONT}`; }
    lines.forEach((l, i) => g.fillText(l, w / 2, (h - 40) / 2 + (i - (lines.length - 1) / 2) * fs * 1.1));
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false })); sp.renderOrder = 10; sp.scale.set(6, 6 * h / w, 1); sp.center.set(.5, 0); return sp;
}
function popIn(sp, T, t0, base = 1) { const u = T - t0; sp.visible = u >= 0; if (u < 0) return; const s = u < .15 ? u / .15 * 1.15 : u < .25 ? 1.15 - (u - .15) / .1 * .15 : 1; sp.scale.set(sp.userData.w * s * base, sp.userData.h * s * base, 1); }
function bub(parent, text, x, y, z, col) { const b = bubble(text, col); b.userData.w = b.scale.x; b.userData.h = b.scale.y; b.position.set(x, y, z); parent.add(b); b.visible = false; return b; }
function sitPose(c) { resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -Math.PI / 2; }
function town(scene, n = 12, z = -24) { for (let i = 0; i < n; i++) building(scene, -78 + i * 13, z, 12, 14 + (i * 7) % 12, 12, COLS[i % 7]); }
function street(o = {}) {
  const sh = makeShell({ shadowSize: o.shadow ?? 40, sky: 0xa7dcff, fog: [120, 400] }); const { scene } = sh;
  ground(scene, 0x9aa3ad, 900); patch(scene, 0, 0, 900, 10, 0x5f6670, .02); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .03);
  town(scene); [[-30, -9], [30, -9], [-10, -9]].forEach(([x, z]) => tree(scene, x, z, 0x3fae4a, 1));
  lamp(scene, -20, -7); lamp(scene, 20, -7);
  return sh;
}
function bigHead(c, col = 0xff3b3b) { // red face overlay
  const m = box(c.head, 1.36, 1.3, 1.28, M(col, { transparent: true, opacity: 0 }), 0, .7, 0, .3); m.castShadow = false; return m;
}
function stall(parent, x, z, col) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, 6, 3, 3, 0x8a5a3a, 0, 1.5, 0, .1);
  [-2.8, 2.8].forEach(px => box(g, .25, 6, .25, 0x666666, px, 3, -1.3, .03));
  for (let i = 0; i < 6; i++) box(g, 1, .25, 3.6, i % 2 ? 0xffffff : col, -2.5 + i, 6.2, -.3, .05);
  const r = rng(x | 0); for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.4, 10, 8), M([0xff3b3b, 0xffa500, 0x7dff6a, 0xffe14a][i % 4])); f.position.set(-2.3 + r() * 4.6, 3.3, -1 + r() * 2); f.castShadow = true; g.add(f); }
  return g;
}
function fruitCart(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 6, 1.2, 3, 0x2f9a5a, 0, 2.6, 0, .1);
  for (let i = 0; i < 18; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 8), M([0xff3b3b, 0xffa500, 0xffe14a][i % 3])); f.position.set(-2.4 + (i % 6) * .95, 3.6 + Math.floor(i / 6) * .3, -.8 + Math.floor(i / 6) * .8); g.add(f); }
  [[-2.4, 1.4], [2.4, 1.4], [-2.4, -1.4], [2.4, -1.4]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .3, 16), M(0x333333)); w.rotation.x = Math.PI / 2; w.position.set(x, 1, z); g.add(w); });
  return g;
}
function phoneBooth(parent) {
  const g = new THREE.Group(); parent.add(g); const red = 0xd6332f;
  box(g, 3.6, .4, 3.6, red, 0, .2, 0, .05); box(g, 3.8, .6, 3.8, red, 0, 8.3, 0, .1);
  [[-1.65, -1.65], [1.65, -1.65], [-1.65, 1.65], [1.65, 1.65]].forEach(([x, z]) => box(g, .35, 8, .35, red, x, 4.2, z, .05));
  const glass = M(0xbfe6ff, { transparent: true, opacity: .35 });
  box(g, 3.2, 7.4, .1, glass, 0, 4.2, -1.65, .02); box(g, .1, 7.4, 3.2, glass, -1.65, 4.2, 0, .02); box(g, .1, 7.4, 3.2, glass, 1.65, 4.2, 0, .02);
  const s = sign('PHONE', 3, .7, '#d6332f', '#ffffff'); s.position.set(0, 7.6, 1.85); g.add(s);
  box(g, 1, 1.4, .5, 0x222222, 0, 4.5, -1.4, .1);
  const door = new THREE.Group(); door.position.set(-1.6, 0, 1.75); g.add(door);
  box(door, 3.2, 7.4, .12, glass, 1.6, 4.2, 0, .02); box(door, 3.3, .3, .2, red, 1.6, 7.8, 0, .03); box(door, 3.3, .3, .2, red, 1.6, .6, 0, .03); box(door, 3.3, .2, .2, red, 1.6, 4.2, 0, .03);
  g.userData.door = door; return g;
}
function busInterior(scene) {
  room(scene, 12, 40, 7, 0xffd23a, M(0x555b66, { roughness: .9 }));
  const glass = M(0xbfe6ff, { emissive: 0xbfe6ff, emissiveIntensity: .5 });
  for (let i = 0; i < 6; i++) { box(scene, .1, 2.2, 4.4, glass, -5.95, 4.6, -16 + i * 6, .02); box(scene, .1, 2.2, 4.4, glass, 5.95, 4.6, -16 + i * 6, .02); }
  const seats = []; for (let i = 0; i < 6; i++) for (const sx of [-3.4, 3.4]) { const z = -15 + i * 5.2; box(scene, 4.4, 1.6, 2, 0x2f5bd8, sx, .8, z, .1); box(scene, 4.4, 3, .5, 0x2f5bd8, sx, 2.6, z - 1.1, .15); seats.push([sx, z]); }
  return seats;
}

// ---------- 1. Hook: everyone says their thoughts (0 - 4.5) ----------
S(0, 4.5, () => {
  const sh = street({ shadow: 40 }); const { scene, camera } = sh;
  const txt = ['I\'M HUNGRY!', 'NICE SHOES...\nNOT!', 'I FORGOT\nMY HOMEWORK', 'I\'M SO BORED', 'IS THAT A\nWIG?', 'I LOVE CATS!'];
  const ppl = []; for (let i = 0; i < 6; i++) { const c = randomChar(['grin', 'neutral', 'shock', 'tired', 'happy', 'love'][i]); c.g.position.set(-12 + i * 5, 0, 4 + (i % 2) * 4); scene.add(c.g); const b = bub(scene, txt[i], c.g.position.x, 6.6, c.g.position.z, ['#ffffff', '#ffe14a', '#c6f6ff', '#ffffff', '#ffd6e8', '#d4ffc4'][i]); ppl.push({ c, b, d: i % 2 ? 1 : -1 }); }
  return {
    ...sh, update(T) {
      ppl.forEach((o, i) => { o.c.g.position.x = -12 + i * 5 + o.d * T * 1.2; o.b.position.x = o.c.g.position.x; o.c.g.rotation.y = o.d * Math.PI / 2 * .6; runPose(o.c, T * 7 + i, .4); popIn(o.b, T, .5 + i * .45, .95); });
      const k = ease(T / 4.5); look(camera, lerp(-2, 1, k), lerp(16, 10, k), lerp(46, 36, k), 0, lerp(5, 5.5, k), 4);
      sh.focus(0, 0, 4);
      return { popups: T > 2.0 ? [{ text: 'NO SECRETS!', color: '#ffd23a', y: .17, t0: 2.0, big: true }] : [] };
    }
  };
});

// ---------- 2. Waiter (4.5 - 7.0) ----------
S(4.5, 7.0, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.5, hemi: 1.3, shadowSize: 15 }); const { scene, camera } = sh;
  const ft = checkerTex('#ffffff', '#d6332f', 10); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0xffe2b0, new THREE.MeshStandardMaterial({ map: ft }));
  const tb = new THREE.Group(); scene.add(tb); box(tb, 5, .3, 3.4, 0xffffff, 0, 3.2, 0, .05); box(tb, .4, 3.2, .4, 0x555555, 0, 1.6, 0, .05);
  const s = sign('PIZZERIA', 8, 2, '#3fae4a', '#ffffff'); s.position.set(0, 9, -11.8); scene.add(s);
  const cust = randomChar('happy', { shirt: 0x4f7fd9 }); scene.add(cust.g); cust.g.position.set(1.2, 1.5 - 2 + .5, 2.6); cust.g.rotation.y = Math.PI;
  box(scene, 2.2, 1.8, 2, 0x8a5a3a, 1.2, .9, 2.9, .1);
  const waiter = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x111111, tie: 0xd6332f, pants: 0x111111, hair: 'side', hairColor: 0x111111, mustache: true, face: 'grin' }); scene.add(waiter.g); waiter.g.position.set(-3.2, 0, .3); waiter.g.rotation.y = .9;
  const pz = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, .2, 24), M(0xf0b23a)); pz.position.set(.2, 3.45, .2); scene.add(pz);
  for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .06, 10), M(0xc0392b)); p.position.set(.2 + Math.cos(i) * .8, 3.58, .2 + Math.sin(i * 1.7) * .7); scene.add(p); }
  const b = bub(scene, 'I SNEEZED ON\nYOUR PIZZA!', -3.2, 6.5, .3);
  const spray = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.08, 6, 4), M(0xbfe6ff, { transparent: true, opacity: .8 })); scene.add(m); spray.push(m); }
  return {
    ...sh, update(T) {
      idlePose(waiter, T); waiter.armL.rotation.x = -1.2; waiter.setFace(T > 5.5 ? 'grin' : 'happy');
      sitPose(cust); cust.armL.rotation.x = cust.armR.rotation.x = -1.2; cust.setFace(T > 6.3 ? 'shock' : 'happy'); cust.g.position.y = -.4;
      const su = T - 5.2; spray.forEach((m, i) => { m.visible = su > 0 && su < .6; const a = i * .5; m.position.set(-2.4 + su * 5 + Math.sin(a) * .5 * su, 4.8 - su * 2.4 + Math.cos(a) * .3 * su, .6 + Math.cos(a * 2) * su); });
      popIn(b, T, 5.55, .55);
      const k = ease(seg(T, 4.5, 7.0)); look(camera, lerp(11, 9, k), lerp(7.5, 6.5, k), lerp(12, 10.5, k), -1.2, 4.6, .8);
      sh.focus(0, 0, 0);
      return { popups: T > 6.4 ? [{ text: 'EWWW!', color: '#7dff6a', y: .14, t0: 6.4 }] : [] };
    }
  };
});

// ---------- 3. Barber (7.0 - 9.7) ----------
S(7.0, 9.7, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.5, hemi: 1.3, shadowSize: 15 }); const { scene, camera } = sh;
  const ft = checkerTex('#ffffff', '#222222', 10); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0xbfe6ff, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 8, 5, .2, M(0xe8f6ff, { roughness: .1, metalness: .4 }), 0, 6, -11.8, .05);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 4, 16), M(0xffffff)); pole.position.set(6, 6, -11.4); scene.add(pole);
  for (let i = 0; i < 4; i++) box(scene, 1.05, .35, 1.05, 0xd6332f, 6, 4.5 + i * 1, -11.4, .1).rotation.y = i;
  box(scene, 3, 1.6, 3, 0x111111, 0, 2.4, 0, .2); box(scene, 3, 3.4, .6, 0x111111, 0, 4, -1.4, .2); box(scene, .6, 1.6, .6, 0x777777, 0, .8, 0, .05);
  const cust = makeChar({ skin: SKINS.light, shirt: 0xffffff, pants: 0x2b2b2b, hair: 'curly', hairColor: 0xf2c26b, face: 'happy' }); scene.add(cust.g); cust.g.position.set(0, 1.4, .2);
  const bald = makeChar({ skin: SKINS.light, shirt: 0xffffff, pants: 0x2b2b2b, hair: 'bald', face: 'shock' }); scene.add(bald.g); bald.g.position.set(0, 1.4, .2);
  const cape = box(scene, 3.2, 2.8, 1.6, 0x2f7bd8, 0, 4.9, .3, .3);
  const barber = makeChar({ skin: SKINS.brown, shirt: 0xffffff, pants: 0x2b2b2b, hair: 'default', glasses: true, face: 'neutral' }); scene.add(barber.g); barber.g.position.set(3, 0, 1); barber.g.rotation.y = -1.3;
  const sc = box(barber.armR, .2, .9, .2, 0xc0c0c0, 0, -2, .3, .05);
  const b = bub(scene, 'OOPS...\nWAY TOO SHORT!', 3, 6.6, 1);
  const hair = []; for (let i = 0; i < 10; i++) { const m = box(scene, .35, .35, .35, 0xf2c26b, 0, 0, 0, .1); hair.push(m); }
  return {
    ...sh, update(T) {
      const cut = T > 8.1; cust.g.visible = !cut; bald.g.visible = cut; [cust, bald].forEach(c => { sitPose(c); c.armL.rotation.x = c.armR.rotation.x = -1.4; });
      idlePose(barber, T); barber.armR.rotation.x = -1.5 + Math.sin(T * 20) * .2; barber.armR.rotation.z = .4; barber.setFace(cut ? 'shock' : 'neutral');
      hair.forEach((m, i) => { const u = T - 8.1 - i * .02; m.visible = u > 0 && u < 1; m.position.set(Math.sin(i * 1.9) * (1 + u), 6.2 - u * u * 8, .3 + Math.cos(i * 2.3) * (1 + u)); m.rotation.set(u * 6, u * i, 0); });
      popIn(b, T, 8.05, .55);
      const k = ease(seg(T, 7.0, 9.7)); look(camera, lerp(-5, -3.5, k), lerp(7, 6.5, k), lerp(16, 14, k), 1.4, 5, .4);
      sh.focus(0, 0, 0);
      return { popups: T > 8.9 ? [{ text: 'BALD!', color: '#ff4040', y: .14, t0: 8.9, big: true }] : [] };
    }
  };
});

// ---------- 4. Wedding cake (9.7 - 12.95) ----------
S(9.7, 12.95, () => {
  const sh = makeShell({ shadowSize: 25, sky: 0xbfe6ff }); const { scene, camera } = sh;
  ground(scene, 0x7ed36a); for (let i = 0; i < 8; i++) tree(scene, -30 + i * 9, -20 - (i % 2) * 4, i % 2 ? 0xffb3d1 : 0x3fae4a, 1.2);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(5, .4, 8, 24, Math.PI), M(0xffffff)); arch.position.set(0, 0, -6); scene.add(arch);
  for (let i = 0; i < 12; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.5, 8, 6), M(i % 2 ? 0xff7aa8 : 0xffffff)); const a = i / 11 * Math.PI; f.position.set(Math.cos(a) * 5, Math.sin(a) * 5, -5.6); scene.add(f); }
  const tb = box(scene, 4, 3, 2.6, 0xffffff, 0, 1.5, 0, .1);
  const cake = new THREE.Group(); scene.add(cake); cake.position.set(0, 3, 0);
  [[1.6, 1.2], [1.2, 1.1], [.8, 1]].reduce((y, [r, h]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), M(0xfff4f8)); c.position.y = y + h / 2; c.castShadow = true; cake.add(c); const rim = new THREE.Mesh(new THREE.TorusGeometry(r, .1, 6, 24), M(0xff7aa8)); rim.rotation.x = Math.PI / 2; rim.position.y = y + .1; cake.add(rim); return y + h; }, 0);
  const bride = makeChar({ skin: SKINS.light, shirt: 0xffffff, dress: 0xffffff, pants: 0xffffff, hair: 'veil', hairColor: 0xf2c26b, face: 'happy' }); scene.add(bride.g); bride.g.position.set(-4, 0, .5); bride.g.rotation.y = .4;
  const groom = makeChar({ skin: SKINS.brown, shirt: 0x111111, tie: 0xffffff, pants: 0x111111, hair: 'tophat', face: 'happy' }); scene.add(groom.g); groom.g.position.set(4, 0, .5); groom.g.rotation.y = -.4;
  const gp = makeChar({ skin: SKINS.pale, shirt: 0x6b8e5a, vest: 0x8a5a3a, pants: 0x5a4a3a, hair: 'bald', mustache: true, glasses: true, face: 'neutral' }); scene.add(gp.g); gp.g.position.set(1.6, 0, 4); gp.g.rotation.y = -.5;
  const fork = box(gp.armR, .15, .9, .15, 0xc0c0c0, 0, -2, .3, .03);
  const b = bub(scene, 'THIS CAKE TASTES\nLIKE SOCKS!', 1.6, 6.4, 4, '#fff6c4');
  return {
    ...sh, update(T) {
      const said = T > 11.05;
      idlePose(bride, T); bride.setFace(said ? 'shock' : 'love'); idlePose(groom, T); groom.setFace(said ? 'shock' : 'happy');
      if (said) { bride.armL.rotation.z = -2.2; bride.armR.rotation.z = 2.2; groom.head.rotation.y = .5; }
      resetPose(gp); gp.setFace(T > 10.6 ? 'angry' : 'neutral'); if (T < 10.6) gp.armR.rotation.x = -1.6 + Math.sin(T * 8) * .4; else { gp.armL.rotation.z = -2.4 + Math.sin(T * 12) * .3; gp.armR.rotation.z = 2.4; gp.hips.position.y = 2 + Math.abs(Math.sin(T * 12)) * .2; }
      popIn(b, T, 11.05, .65);
      const k = ease(seg(T, 9.7, 12.95)); look(camera, lerp(8, 5, k), lerp(6, 6.5, k), lerp(23, 20, k), .6, 4.5, 1.5);
      sh.focus(0, 0, 0);
      return { popups: T > 12.1 ? [{ text: 'SOCKS?!', color: '#ff7aa8', y: .14, t0: 12.1, big: true }] : [] };
    }
  };
});

// ---------- 5. Mayor's speech (12.95 - 17.1) ----------
S(12.95, 17.1, () => {
  const sh = street({ shadow: 25 }); const { scene, camera } = sh;
  box(scene, 14, 1.2, 7, 0x1d4ed8, 0, .6, -6, .1);
  const banner = sign('MAYOR SPEECH', 10, 2.2, '#d6332f'); banner.position.set(0, 8.4, -9.4); scene.add(banner);
  const pod = new THREE.Group(); scene.add(pod); pod.position.set(0, 1.2, -4.6); box(pod, 2.6, 3.4, 1.4, 0x8a5a3a, 0, 1.7, 0, .1); box(pod, .12, 1.4, .12, 0x222222, 0, 4, .3, .02);
  const mayor = makeChar({ skin: SKINS.light, shirt: 0x2b2b2b, pants: 0x2b2b2b, tie: 0xffd23a, hair: 'side', hairColor: 0xdddddd, glasses: true, face: 'grin' }); scene.add(mayor.g); mayor.g.position.set(0, 1.2, -6.2);
  const crowd = []; for (let i = 0; i < 10; i++) { const c = randomChar('neutral'); c.g.position.set(-9 + (i % 5) * 4.5, 0, 3 + Math.floor(i / 5) * 3.5); c.g.rotation.y = Math.PI; scene.add(c.g); crowd.push(c); }
  const b = bub(scene, 'I REALLY NEED\nTHE BATHROOM!', 0, 6.8, -6.2, '#c6f6ff');
  return {
    ...sh, update(T) {
      const said = T > 15.15; resetPose(mayor);
      mayor.legL.rotation.x = Math.sin(T * 14) * .25; mayor.legR.rotation.x = -Math.sin(T * 14) * .25; mayor.legL.rotation.z = .25; mayor.legR.rotation.z = -.25;
      mayor.armL.rotation.x = -.6; mayor.armR.rotation.x = -.6; mayor.armL.rotation.z = .5; mayor.armR.rotation.z = -.5; mayor.setFace(said ? 'tired' : 'grin'); mayor.hips.position.y = 2 + Math.abs(Math.sin(T * 14)) * .15;
      crowd.forEach((c, i) => { if (T > 16.0) { cheerPose(c, T + i); c.setFace('grin'); } else idlePose(c, T + i); c.g.rotation.y = 0; });
      popIn(b, T, 15.15, .6);
      const k = ease(seg(T, 12.95, 17.1)); look(camera, lerp(8, 1, k), lerp(11, 7.5, k), lerp(24, 1.5, k), 0, 5, -6);
      sh.focus(0, 0, -4);
      return { popups: T > 16.1 ? [{ text: 'HAHAHA!', color: '#ffd23a', y: .14, t0: 16.1 }] : [] };
    }
  };
});

// ---------- 6. Leo + crush on Mia (17.1 - 20.2) ----------
S(17.1, 20.2, () => {
  const sh = street({ shadow: 25 }); const { scene, camera } = sh;
  const leo = makeChar(LEO); scene.add(leo.g); leo.g.position.set(-3, 0, 6); leo.g.rotation.y = .7;
  const mia = makeChar(MIA); scene.add(mia.g); mia.g.position.set(6, 0, 3); mia.g.rotation.y = -.5;
  const hearts = []; for (let i = 0; i < 6; i++) { const h = bubble('❤', '#ffffff', '#ff3b6b'); h.material.depthTest = true; h.scale.set(1.4, 1.4 * .5, 1); scene.add(h); hearts.push(h); }
  return {
    ...sh, update(T) {
      idlePose(leo, T); idlePose(mia, T + 1); mia.head.rotation.y = 0;
      leo.setFace(T > 19.3 ? 'love' : 'happy'); if (T < 18.4) { leo.armR.rotation.z = 2.5 + Math.sin(T * 10) * .3; }
      hearts.forEach((h, i) => { const u = ((T - 19.3) * .8 + i * .17) % 1; h.visible = T > 19.3; h.position.set(-3 + Math.sin(i * 2 + T * 3) * .8, 6.5 + u * 3, 6); h.material.opacity = 1 - u; });
      if (T < 19.2) { const k = ease(seg(T, 17.1, 19.2)); look(camera, lerp(-6, -3, k), lerp(6, 5.5, k), lerp(18, 15, k), -3, 4, 6); }
      else { const k = ease(seg(T, 19.2, 20.2)); look(camera, lerp(-6, -7, k), 6, lerp(13, 12, k), lerp(4, 5, k), 4, 3); }
      sh.focus(0, 0, 4);
      const pop = []; if (T > 17.7) pop.push({ text: 'LEO', color: '#f2c230', y: .14, t0: 17.7, big: true }); if (T > 19.6) pop.push({ text: 'CRUSH: MIA', color: '#ff3b6b', y: .25, t0: 19.6 });
      return { popups: pop };
    }
  };
});

// ---------- 7-11. On the bus (20.2 - 33.1) ----------
function bus(variant) {
  return () => {
    const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.4, hemi: 1.4, shadowSize: 22 }); const { scene, camera } = sh;
    const seats = busInterior(scene);
    const leo = makeChar(LEO); scene.add(leo.g); const mia = makeChar(MIA); scene.add(mia.g);
    const red = bigHead(leo);
    const kids = []; seats.forEach(([sx, z], i) => { if (i === 6 || i === 8) return; const c = randomChar('happy'); c.g.scale.setScalar(.85); c.g.position.set(sx + (i % 3 === 0 ? -1 : 1), .1, z + .2); c.g.rotation.y = Math.PI; scene.add(c.g); kids.push(c); });
    const L = [-2.3, .1, 0.4], Mx = [-4.4, .1, 0.4]; // seat i=6 -> z=0.6 row 3 left
    const b1 = bub(scene, "DON'T THINK\nABOUT MIA...", -2.3, 5.5, .4, '#ffffff');
    return {
      ...sh, update(T) {
        let out = {};
        kids.forEach((c, i) => { sitPose(c); c.g.rotation.y = Math.PI; c.setFace('happy'); c.head.rotation.y = Math.sin(T * 1.5 + i) * .2;
          if (T > 30.3) { const k = ease(seg(T, 30.3 + i * .05, 31.0 + i * .05)); c.g.rotation.y = Math.PI + (c.g.position.z > 0 ? 0 : Math.PI * k); c.setFace('shock'); c.head.rotation.y = 0; } });
        leo.g.position.set(...L); leo.g.rotation.y = Math.PI; sitPose(leo); leo.setFace('happy'); red.material.opacity = 0;
        mia.g.position.set(...Mx); mia.g.rotation.y = Math.PI; sitPose(mia); mia.setFace('happy');
        if (variant === 'sit') {
          // 20.2 - 23.6 : Mia walks in and sits next to Leo
          const u = seg(T, 20.4, 21.5);
          if (T < 21.5) { mia.g.position.set(0, 0, lerp(12, .4, u)); mia.g.rotation.y = Math.PI; runPose(mia, T * 8, .4); }
          else if (T < 21.9) { mia.g.position.set(lerp(0, Mx[0], seg(T, 21.5, 21.9)), .1, .4); }
          leo.setFace(T > 21.6 ? 'shock' : 'happy'); leo.head.rotation.y = T > 21.6 ? -.5 : 0;
          const k = ease(seg(T, 20.2, 23.6)); look(camera, lerp(2.6, 1.8, k), lerp(6, 5.6, k), lerp(-5, -4.2, k), -3.2, 3.8, .5);
          sh.focus(0, 0, 0);
          out = { popups: T > 22.0 ? [{ text: 'RIGHT NEXT TO HIM!', color: '#ff3b6b', y: .14, t0: 22.0 }] : [] };
        } else if (variant === 'think') {
          // 23.6 - 28.3 : don't think about Mia
          leo.setFace('tired'); leo.head.rotation.y = Math.sin(T * 2) * .1; mia.head.rotation.y = -.3;
          b1.material.rotation = 0; popIn(b1, T, 25.4, .35);
          const k = ease(seg(T, 23.6, 28.3)); look(camera, lerp(1.6, .9, k), lerp(5.6, 5.2, k), lerp(-4.6, -3.6, k), -2.4, 4.3, .4, T > 27.4 ? .03 : 0, T);
          sh.focus(-3, 0, 0);
          const pop = []; if (T > 24.4) pop.push({ text: "DON'T THINK!", color: '#ffffff', y: .14, t0: 24.4 }); if (T > 27.1) pop.push({ text: "DON'T THINK!!", color: '#ffd23a', y: .23, t0: 27.1 });
          out = { popups: pop, vignette: .5 };
        } else if (variant === 'love') {
          // 28.3 - 30.0 : I LOVE YOU MIA
          b1.visible = false; leo.g.position.set(-1.2, 0, .4); resetPose(leo); leo.armL.rotation.z = -1.3; leo.armR.rotation.z = 1.3; leo.head.rotation.x = -.15; leo.setFace('shock'); leo.hips.position.y = 2 + Math.abs(Math.sin(T * 10)) * .2;
          mia.setFace('shock'); mia.head.rotation.y = -.6;
          look(camera, 2.4, 6.2, -6.5, -1.6, 4.8, .4, .12, T); sh.focus(-3, 0, 0);
          out = { popups: T > 28.4 ? [{ text: 'I LOVE YOU, MIA!', color: '#ff3b6b', y: .16, t0: 28.4, big: true }] : [], flash: T < 28.55 ? .5 : 0, flashColor: '255,120,160' };
        } else if (variant === 'turn') {
          // 30.0 - 32.05 : the whole bus turns around
          leo.g.position.set(-1.2, 0, .4); resetPose(leo); leo.setFace('shock'); leo.armL.rotation.z = -.4; leo.armR.rotation.z = .4; mia.setFace('love');
          const k = ease(seg(T, 30.0, 32.05)); look(camera, lerp(1, 0, k), lerp(5.6, 6.4, k), lerp(17, 19, k), -1, 3.2, -4);
          sh.focus(0, 0, 0);
          out = { popups: T > 31.2 ? [{ text: 'EVERYONE HEARD!', color: '#ffd23a', y: .14, t0: 31.2 }] : [] };
        } else {
          // 32.05 - 33.1 : Leo panics
          leo.g.position.set(-1.2, 0, .4); resetPose(leo); leo.setFace('shock'); red.material.opacity = .45;
          leo.armL.rotation.z = -1.5 - Math.sin(T * 20) * .4; leo.armR.rotation.z = 1.5 + Math.sin(T * 20) * .4; leo.g.rotation.y = Math.PI + Math.sin(T * 18) * .3;
          look(camera, 2.4, 6, -6, -1.3, 4.8, .4, .15, T); sh.focus(-3, 0, 0);
          out = { popups: T > 32.35 ? [{ text: 'PANIC!', color: '#ff4040', y: .14, t0: 32.35, big: true }] : [], vignette: .4 };
        }
        return out;
      }
    };
  };
}
S(20.2, 23.6, bus('sit'));
S(23.6, 28.3, bus('think'));
S(28.3, 30.0, bus('love'));
S(30.0, 32.05, bus('turn'));
S(32.05, 33.1, bus('panic'));

// ---------- 12-19. Escape & phone booth (33.1 - end) ----------
function market(variant) {
  return () => {
    const sh = street({ shadow: 30 }); const { scene, camera } = sh;
    for (let i = 0; i < 6; i++) stall(scene, 30 + i * 8, -9, [0xd6332f, 0x2f7bd8, 0x3fae4a][i % 3]);
    const cart = fruitCart(scene); cart.position.set(66, 0, 4);
    const booth = phoneBooth(scene); booth.position.set(82, 0, 6);
    const theBus = vehicle(scene, 0xffc21a, 14, true);
    const leo = makeChar(LEO); scene.add(leo.g); const red = bigHead(leo);
    const mia = makeChar(MIA); scene.add(mia.g); const mom = makeChar(MOM); scene.add(mom.g);
    const kids = []; const kt = ['HE\'S SO\nRED!', 'PENGUIN!', 'I LOVE\nDRAMA!', 'HE JUMPED!', 'WOW!'];
    for (let i = 0; i < 5; i++) { const c = randomChar('grin'); c.g.scale.setScalar(.85); scene.add(c.g); kids.push({ c, b: bub(scene, kt[i], 0, 6, 0, ['#ffffff', '#c6f6ff', '#ffd6e8', '#fff6c4', '#d4ffc4'][i]) }); }
    const hearts = confettiSystem(scene, 40, new THREE.Vector3(82, 8, 9), [0xff3b6b, 0xff7aa8, 0xffffff]);
    return {
      ...sh, update(T) {
        let out = {};
        const door = booth.userData.door; door.rotation.y = -lerp(0, 1.9, ease(seg(T, 44.1, 45.0)));
        theBus.visible = variant === 'jump'; mia.g.visible = T > 44 ; mom.g.visible = T > 52; kids.forEach(k => { k.c.g.visible = false; k.b.visible = false; });
        red.material.opacity = 0; resetPose(leo); leo.g.rotation.set(0, 0, 0);
        mia.g.position.set(82, 0, 10.2); mia.g.rotation.y = Math.PI; idlePose(mia, T); mia.setFace('happy');
        mom.g.position.set(82.5, 0, 15); mom.g.rotation.y = Math.PI; resetPose(mom); mom.setFace('angry');
        if (variant === 'jump') {
          // 33.1 - 34.2 : out the window
          const bx = 10 + (T - 33.1) * 10; theBus.position.set(bx, 0, -1.5);
          const u = seg(T, 33.15, 34.0); leo.g.position.copy(new THREE.Vector3(lerp(bx - 2, bx - 4, u), lerp(4.6, 0, u) + Math.sin(u * Math.PI) * 2.5, lerp(.6, 6, u))); leo.g.rotation.y = 0; leo.armL.rotation.z = -2.6; leo.armR.rotation.z = 2.6; leo.legL.rotation.x = -1; leo.setFace('shock');
          look(camera, bx + 4, 4, 18, bx - 2, 3.5, 1, .05, T); sh.focus(bx, 0, 2);
          out = { speed: .5, popups: T > 33.4 ? [{ text: 'OUT THE WINDOW!', color: '#ffd23a', y: .14, t0: 33.4 }] : [] };
        } else if (variant === 'run') {
          // 34.2 - 35.2 : market
          const x = 28 + (T - 34.2) * 16; leo.g.position.set(x, 0, 3); leo.g.rotation.y = Math.PI / 2; runPose(leo, T * 16, 1.1); leo.setFace('shock');
          look(camera, x + 13, 4.5, 16, x, 3.2, 2, .05, T); sh.focus(x, 0, 2);
          out = { speed: .7 };
        } else if (variant === 'slide') {
          // 35.2 - 37.0 : slide under the fruit cart
          const u = seg(T, 35.2, 37.0); const x = lerp(56, 74, u); const sl = T > 35.7 && T < 36.4;
          leo.g.position.set(x, sl ? .5 : 0, 4); leo.g.rotation.y = Math.PI / 2;
          if (sl) { leo.g.rotation.z = 0; leo.g.rotation.x = 0; leo.hips.rotation.x = -1.35; leo.legL.rotation.x = -1.4; leo.legR.rotation.x = -1.2; leo.armL.rotation.x = leo.armR.rotation.x = -2.8; leo.hips.position.y = .6; }
          else runPose(leo, T * 16, 1.1);
          leo.setFace('determined');
          look(camera, 64, 3.5, 22, x, 2.5, 4, .04, T); sh.focus(66, 0, 4);
          out = { speed: .4, popups: T > 35.8 && T < 36.9 ? [{ text: 'SLIDE!', color: '#7dff6a', y: .14, t0: 35.8, big: true }] : [] };
        } else if (variant === 'hide') {
          // 37.0 - 37.9 : into the booth
          const u = seg(T, 37.0, 37.6); leo.g.position.set(lerp(76, 82, u), 0, lerp(8, 6, u)); leo.g.rotation.y = u < 1 ? Math.PI / 2 : Math.PI; if (u < 1) runPose(leo, T * 16, 1); leo.setFace('shock');
          look(camera, 76, 5, 20, 82, 4, 6); sh.focus(82, 0, 6);
          out = { popups: T > 37.3 ? [{ text: 'HIDE!', color: '#ffffff', y: .14, t0: 37.3 }] : [] };
        } else if (variant === 'chase') {
          // 37.9 - 40.85 : kids run past, shouting
          leo.g.position.set(82, .4, 6); leo.g.rotation.y = Math.PI; leo.setFace('shock'); leo.hips.position.y = 1.5;
          kids.forEach((k, i) => { const x = 50 + (T - 37.9) * 11 - i * 3.2; k.c.g.visible = true; k.c.g.position.set(x, 0, 11 + (i % 2) * 3); k.c.g.rotation.y = Math.PI / 2; runPose(k.c, T * 14 + i, 1); k.b.position.set(x, 5.6, k.c.g.position.z); popIn(k.b, T, 38.4 + i * .35, .75); });
          const k = ease(seg(T, 37.9, 40.85)); look(camera, lerp(70, 78, k), lerp(6, 7, k), lerp(28, 30, k), lerp(66, 78, k), 4, 9);
          sh.focus(76, 0, 9);
          out = { popups: T > 39.3 ? [{ text: 'THEY SAY EVERYTHING!', color: '#ffd23a', y: .14, t0: 39.3 }] : [] };
        } else if (variant === 'red') {
          // 40.85 - 43.65 : red-faced Leo in the booth / penguin run
          if (T < 42.1) { leo.g.position.set(82, .4, 6); leo.g.rotation.y = 0; red.material.opacity = .7; leo.setFace('shock'); leo.armL.rotation.z = -.3 - Math.sin(T * 16) * .2; leo.armR.rotation.z = .3 + Math.sin(T * 16) * .2; leo.hips.rotation.z = Math.sin(T * 9) * .08;
            look(camera, 82, 5.4, 13, 82, 5, 6, .02, T); out = { popups: T > 41.3 ? [{ text: "HE'S SO RED!", color: '#ff3b3b', y: .14, t0: 41.3, big: true }] : [] }; }
          else { const x = 40 + (T - 42.1) * 4; leo.g.position.set(x, 0, 3); leo.g.rotation.y = Math.PI / 2 + Math.sin(T * 14) * .3; leo.armL.rotation.z = -.35; leo.armR.rotation.z = .35; leo.g.rotation.z = Math.sin(T * 14) * .2; leo.legL.rotation.x = Math.sin(T * 14) * .3; leo.legR.rotation.x = -Math.sin(T * 14) * .3; leo.setFace('shock');
            look(camera, x + 6, 4, 12, x, 3, 3); out = { popups: T > 42.5 ? [{ text: 'LIKE A PENGUIN!', color: '#ffffff', y: .14, t0: 42.5, big: true }] : [] }; }
          sh.focus(leo.g.position.x, 0, 4);
        } else if (variant === 'door') {
          // 43.65 - 47.85 : the door opens, it's Mia, Leo closes his eyes
          leo.g.position.set(82, .4, 6); leo.g.rotation.y = 0; leo.setFace(T > 46.5 ? 'sleep' : 'shock'); red.material.opacity = .35;
          if (T < 46.2) { const k = ease(seg(T, 43.65, 46.2)); look(camera, lerp(90, 88, k), 6, lerp(18, 16, k), 82, 4.5, 8); }
          else { const k = ease(seg(T, 46.2, 47.85)); look(camera, lerp(83.4, 83.1, k), 6.5, lerp(13, 12.2, k), 82, 5.3, 6); }
          sh.focus(82, 0, 8);
          out = { popups: T > 45.4 && T < 46.2 ? [{ text: "IT'S MIA!", color: '#9b6bd6', y: .14, t0: 45.4, big: true }] : [] };
        } else if (variant === 'mia') {
          // 47.85 - 52.05 : "I thought you'd never say it" + both smile
          leo.g.position.set(82, .4, 6); leo.g.rotation.y = 0; red.material.opacity = T > 50.6 ? .25 : .35; leo.setFace(T > 50.6 ? 'love' : 'sleep');
          mia.setFace(T > 48.8 ? 'love' : 'happy'); mia.g.position.set(82, 0, 9.4);
          if (T > 50.6) cheerPose(leo, T * .5);
          hearts(T > 50.7 ? T - 50.7 : -1);
          if (T < 50.6) { const k = ease(seg(T, 47.85, 50.6)); look(camera, lerp(80.9, 81, k), 7.2, lerp(5.4, 5.8, k), 82, 5, 9.4); }
          else { const k = ease(seg(T, 50.6, 52.05)); look(camera, lerp(90, 92, k), lerp(6, 7, k), lerp(14, 17, k), 82, 4.4, 8); }
          sh.focus(82, 0, 8);
          const pop = []; if (T > 48.85 && T < 50.6) pop.push({ text: "I THOUGHT YOU'D\nNEVER SAY IT", color: '#ffd6e8', y: .15, t0: 48.85 }); if (T > 51.2) pop.push({ text: 'AWWW!', color: '#ff7aa8', y: .14, t0: 51.2, big: true });
          return { popups: pop.map(p => ({ ...p, text: p.text.replace('\n', ' ') })) };
        } else if (variant === 'mom') {
          // 52.05 - 55.9 : mom behind her
          leo.g.position.set(82, .4, 6); leo.g.rotation.y = 0; leo.setFace(T > 53.6 ? 'shock' : 'love'); mia.g.position.set(lerp(82, 79.8, ease(seg(T, 52.1, 52.9))), 0, 9.6); mia.setFace('happy');
          mom.armL.rotation.x = mom.armR.rotation.x = -1.4; mom.armL.rotation.z = .9; mom.armR.rotation.z = -.9; mom.g.position.set(82.6, 0, lerp(16, 13.4, ease(seg(T, 52.2, 53.3))));
          const k = ease(seg(T, 52.05, 55.9)); look(camera, lerp(83.6, 83.2, k), lerp(7.4, 7, k), lerp(5.0, 6.0, k), 82.6, 5.2, 13.4);
          sh.focus(82, 0, 10);
          out = { popups: T > 53.5 ? [{ text: "LEO'S MOM!", color: '#16a085', y: .14, t0: 53.5, big: true }] : [], vignette: .3 };
        } else if (variant === 'grounded') {
          // 55.9 - 58.7
          leo.g.position.set(82, .4, 6); leo.g.rotation.y = 0; leo.setFace('shock'); mia.g.position.set(79.8, 0, 9.6); mia.g.rotation.y = .6 + Math.PI; mia.setFace('shock');
          mom.g.position.set(82.6, 0, 13.4); mom.armR.rotation.x = -1.6; mom.armL.rotation.z = .4; mom.hips.position.y = 2 + Math.abs(Math.sin(T * 9)) * .2;
          const k = ease(seg(T, 55.9, 58.7)); look(camera, lerp(88, 89, k), lerp(7.5, 8.5, k), lerp(25, 28, k), 82, 4.6, 10, T < 56.3 ? .1 : 0, T);
          sh.focus(82, 0, 10);
          out = { popups: T > 56.0 ? [{ text: 'SO GROUNDED!', color: '#ff4040', y: .14, t0: 56.0, big: true }] : [] };
        } else {
          // 58.7 - end
          leo.g.position.set(82, .4, 6); leo.g.rotation.y = 0; leo.setFace('tired'); leo.head.rotation.x = .3; mia.g.position.set(84.5, 0, 10); mia.g.rotation.y = 2.6; mia.setFace('happy'); mia.armR.rotation.z = 2.4 + Math.sin(T * 8) * .3;
          mom.g.position.set(81, 0, 11); mom.g.rotation.y = Math.PI - .4; mom.armR.rotation.x = -1.6;
          const k = ease(seg(T, 58.7, TOTAL)); look(camera, lerp(88, 92, k), lerp(8, 12, k), lerp(24, 32, k), 82.5, 5, 9);
          sh.focus(82, 0, 9);
          out = { endcard: T - 59.9, popups: T < 59.9 ? [{ text: 'WOULD YOU SURVIVE?', color: '#ffd23a', y: .14, t0: 58.8 }] : [] };
        }
        return out;
      }
    };
  };
}
S(33.1, 34.2, market('jump'));
S(34.2, 35.2, market('run'));
S(35.2, 37.0, market('slide'));
S(37.0, 37.9, market('hide'));
S(37.9, 40.85, market('chase'));
S(40.85, 43.65, market('red'));
S(43.65, 47.85, market('door'));
S(47.85, 52.05, market('mia'));
S(52.05, 55.9, market('mom'));
S(55.9, 58.7, market('grounded'));
S(58.7, TOTAL, market('end'));
