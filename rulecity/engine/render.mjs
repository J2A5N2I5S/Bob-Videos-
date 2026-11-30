// usage: node render.mjs stills t1,t2,...   |  node render.mjs video start end out.mp4
import { chromium } from 'playwright-core';
import { spawn } from 'child_process';
import fs from 'fs';
const [mode, a, b, outFile] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-web-security'] });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('[page]', m.text()); });
page.on('pageerror', e => console.error('[pageerror]', e.message));
await page.goto('http://127.0.0.1:8123/index.html' + (process.env.VID ? '?v=' + process.env.VID : process.env.LANG_EN ? '?lang=en' : ''));
await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
const info = await page.evaluate(() => window.init());
if (mode === 'stills') {
  const sd = process.env.VID ? process.env.VID + '/stills' : 'stills'; fs.mkdirSync(sd, { recursive: true });
  for (const t of a.split(',').map(Number)) {
    const d = await page.evaluate(t => window.renderAt(t), t);
    fs.writeFileSync(`${sd}/t${t.toFixed(2)}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  }
} else {
  const fps = 30, start = Number(a), end = Number(b);
  const n = Math.round((end - start) * fps);
  const tmp = outFile.replace(/\.mp4$/, '.part.mp4');
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', '30', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const T = start + (i + 0.5) / fps;
    const d = await page.evaluate(t => window.renderAt(t), T);
    const buf = Buffer.from(d.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.error(`${outFile}: ${i}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  const code = await new Promise(r => ff.on('close', r));
  if (code === 0) fs.renameSync(tmp, outFile); else console.error('ffmpeg failed', code);
}
await browser.close();
