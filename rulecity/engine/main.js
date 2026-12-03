import * as THREE from 'three';
const VID = new URLSearchParams(location.search).get('v');
const MOD = await import(VID ? `./${VID}/shots.js` : './shots.js');
const { SHOTS, TOTAL } = MOD; const EN = VID ? true : MOD.EN;
const ENDTEXT = MOD.ENDTEXT || (EN ? 'FOLLOW FOR PART 2!' : 'FOLGE FÜR TEIL 2!');
import { FONT } from './lib.js';

const W = 720, H = 1280;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const g = out.getContext('2d');
let WORDS = []; let WARP = null; let OUT_TOTAL = TOTAL;
function warp(T) { if (!WARP) return T; for (let i = 1; i < WARP.length; i++) { const [a0, b0] = WARP[i - 1], [a1, b1] = WARP[i]; if (T <= a1 || i === WARP.length - 1) return b0 + (T - a0) * (b1 - b0) / (a1 - a0); } return T; }
const built = new Map();

function strokeText(text, x, y, size, fill, stroke = '#000', lw = 0.16) {
  g.font = `700 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * lw; g.strokeStyle = stroke; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y);
}
function fitSize(text, size, maxW) { g.font = `700 ${size}px ${FONT}`; const w = g.measureText(text).width; return w > maxW ? size * maxW / w : size; }

function overlay(T, o) {
  // vignette
  if (o.vignette) { const grd = g.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, `rgba(0,0,0,${o.vignette})`); g.fillStyle = grd; g.fillRect(0, 0, W, H); }
  // speed lines
  if (o.speed) {
    const n = Math.round(40 * o.speed); g.save(); g.translate(W / 2, H * .45);
    for (let i = 0; i < n; i++) { const a = (i * 2.399 + Math.floor(T * 30) * 1.7) % (Math.PI * 2); const r0 = 300 + ((i * 97 + Math.floor(T * 30) * 53) % 200); const len = 120 + (i * 31 % 160);
      g.strokeStyle = `rgba(255,255,255,${.35 * o.speed})`; g.lineWidth = 3 + i % 4; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len)); g.stroke(); }
    g.restore();
  }
  if (o.flash) { g.fillStyle = `rgba(${o.flashColor || '255,255,255'},${o.flash})`; g.fillRect(0, 0, W, H); }
  for (const p of (o.popups || [])) {
    const u = T - p.t0; const sc = u < .12 ? .3 + u / .12 * 1.0 : u < .22 ? 1.3 - (u - .12) / .1 * .3 : 1;
    const wob = Math.sin(T * 18) * (p.big ? .04 : .02);
    g.save(); g.translate(W / 2, H * p.y); g.rotate(-.06 + wob); g.scale(sc, sc);
    const size = fitSize(p.text, p.big ? 150 : 88, W * .9);
    strokeText(p.text, 0, 0, size, p.color, '#1a0a0a', .2); g.restore();
  }
  if (o.cta) cta(T, o.cta);
  if (o.punch) { const k = Math.max(0, 1 - (T - o.punch) / .18); if (k > 0) { g.save(); g.globalAlpha = k * .55; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); } }
  if (o.endcard !== undefined && o.endcard >= 0) {
    const u = o.endcard; const s = (k) => Math.min(1, Math.max(0, k));
    const a = s(u / .25);
    g.save(); g.globalAlpha = a; g.translate(W / 2, H * .17); g.scale(.6 + .4 * a, .6 + .4 * a); g.rotate(-.05);
    g.fillStyle = '#ff2d55'; roundRect(-300, -70, 600, 140, 40); g.fill();
    const ft = ENDTEXT; strokeText(ft, 0, 4, fitSize(ft, 76, 560), '#fff', '#7a0018', .14); g.restore();
    const b = s((u - .5) / .25);
    if (b > 0) {
      g.save(); g.globalAlpha = b; g.translate(W / 2, H * .82);
      const pulse = 1 + Math.sin(u * 6) * .05; g.scale(pulse, pulse);
      g.fillStyle = 'rgba(0,0,0,.55)'; roundRect(-250, -55, 500, 110, 55); g.fill();
      g.fillStyle = '#ff2d55'; heart(-175, 0, 34);
      strokeText(EN ? 'Like & Follow' : 'Liken & Folgen', 35, 2, 52, '#fff', '#000', .1); g.restore();
    }
  }
}
// call-to-action card: o.cta = { kind: 'follow' | 'comment' | 'like', t0, text, sub }
function cta(T, c) {
  const u = T - c.t0; if (u < 0) return;
  const a = Math.min(1, u / .2); const pop = u < .2 ? .5 + u / .2 * .6 : u < .3 ? 1.1 - (u - .2) : 1;
  const pulse = 1 + Math.sin(u * 9) * .04;
  g.save(); g.globalAlpha = a; g.translate(W / 2, H * .79); g.scale(pop * pulse, pop * pulse);
  g.fillStyle = 'rgba(0,0,0,.62)'; roundRect(-320, -95, 640, 190, 38); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; roundRect(-320, -95, 640, 190, 38); g.stroke();
  if (c.kind === 'comment') {
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-235, -8, 52, 42, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-265, 22); g.lineTo(-285, 55); g.lineTo(-240, 30); g.fill();
    g.fillStyle = '#111'; [-255, -235, -215].forEach(x => { g.beginPath(); g.arc(x, -8, 7, 0, 7); g.fill(); });
  } else if (c.kind === 'like') {
    g.fillStyle = '#ff2d55'; heart(-235, 0, 46);
  } else {
    g.fillStyle = '#ff2d55'; roundRect(-300, -45, 140, 90, 22); g.fill();
    strokeText('+', -230, -2, 76, '#ffffff', '#ff2d55', 0);
  }
  const t1 = c.text || (c.kind === 'comment' ? 'COMMENT NOW!' : c.kind === 'like' ? 'TAP THE HEART!' : 'FOLLOW FOR MORE!');
  strokeText(t1, 55, c.sub ? -28 : 0, fitSize(t1, 58, 400), '#ffffff', '#000', .12);
  if (c.sub) strokeText(c.sub, 55, 40, fitSize(c.sub, 42, 400), '#ffd23a', '#000', .12);
  // tapping hand
  const tap = (u * 2.2) % 1; const hy = 70 + (tap < .3 ? -tap * 60 : -18 + (tap - .3) * 26);
  g.font = '700 10px sans-serif';
  g.translate(-215, hy); g.rotate(-.35);
  g.fillStyle = '#ffe0bd'; g.strokeStyle = '#000'; g.lineWidth = 5;
  roundRect(-16, -48, 32, 70, 14); g.fill(); g.stroke(); roundRect(-30, 0, 60, 62, 18); g.fill(); g.stroke();
  if (tap < .3) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 6; g.beginPath(); g.arc(0, -55, 22 + tap * 80, 0, 7); g.stroke(); }
  g.restore();
}
function roundRect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function heart(x, y, s) { g.beginPath(); g.moveTo(x, y + s * .9); g.bezierCurveTo(x - s * 1.6, y - s * .2, x - s * .7, y - s * 1.3, x, y - s * .45); g.bezierCurveTo(x + s * .7, y - s * 1.3, x + s * 1.6, y - s * .2, x, y + s * .9); g.fill(); }

function caption(T, hide) {
  if (hide) return;
  let cur = null; for (const w of WORDS) { if (w.s <= T && T < w.e + 0.15) cur = w; }
  if (!cur) return;
  const u = T - cur.s; const sc = u < .08 ? .7 + u / .08 * .45 : u < .16 ? 1.15 - (u - .08) / .08 * .15 : 1;
  g.save(); g.translate(W / 2, H * .6); g.scale(sc, sc);
  const size = fitSize(cur.w, 78, W * .86);
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 12; g.shadowOffsetY = 4;
  strokeText(cur.w, 0, 0, size, '#ffffff', '#111', .17); g.restore();
}

window.renderAt = function (Tout) {
  const T = warp(Tout);
  let si = SHOTS.findIndex(s => T >= s.t0 && T < s.t1); if (si < 0) si = SHOTS.length - 1;
  const shot = SHOTS[si];
  if (!built.has(si)) { for (const k of [...built.keys()]) if (Math.abs(k - si) > 1) built.delete(k); built.set(si, shot.build()); }
  const s = built.get(si);
  const o = s.update(T - shot.t0) || {};
  renderer.render(s.scene, s.camera);
  g.drawImage(renderer.domElement, 0, 0);
  overlay(T, o);
  caption(Tout, VID ? (o.endcard !== undefined && o.endcard > (MOD.CAPHIDE ?? 99)) : (o.endcard !== undefined && o.endcard > 0 && T > 56.6));
  return out.toDataURL('image/jpeg', 0.92);
};
window.init = async function () {
  WORDS = await (await fetch(VID ? `${VID}/words.json` : EN ? 'words_en.json' : 'words.json')).json();
  if (EN && !VID) { WARP = await (await fetch('warp_en.json')).json(); OUT_TOTAL = WARP[WARP.length - 1][0]; }
  await document.fonts.load(`700 40px Fredoka`); await document.fonts.ready;
  return { total: OUT_TOTAL, shots: SHOTS.map(s => [s.t0, s.t1]) };
};
window.READY = true;
