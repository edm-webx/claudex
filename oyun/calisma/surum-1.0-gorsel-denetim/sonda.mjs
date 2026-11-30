// Kalıcı sonda (2026-11-30 görsel denetim): oyunu bir kez açar, sonra $Q klasörüne düşen *.js işlerini sayfada çalıştırır.
// İş dosyası: async gövde; `M` = window.__marti. Dönen değer <ad>.json'a; `shot(ad)` = ekran görüntüsü <ad>.png.
// MARTI_DIST=dist-dev Q=/tmp/q STAGE=10 node calisma/surum-1.0-gorsel-denetim/sonda.mjs
import { createServer } from 'node:http'; import { readFileSync, existsSync, statSync, mkdirSync, writeFileSync, readdirSync, renameSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const DIST = resolve(process.env.MARTI_DIST || 'dist');
const Q = process.env.Q || '/tmp/q'; mkdirSync(Q, { recursive: true });
const TYPES = { png: 'image/png', jpg: 'image/jpeg', glb: 'model/gltf-binary', webp: 'image/webp', json: 'application/json', ktx2: 'image/ktx2', wasm: 'application/wasm', mp3: 'audio/mpeg', ogg: 'audio/ogg' };
const srv = createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(`<!doctype html><html><head><meta charset="utf-8"></head><body>${readFileSync(join(DIST, 'index.html'), 'utf8')}</body></html>`); } const f = join(DIST, p); if (!existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'text/javascript' }); res.end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const STAGE = Number(process.env.STAGE || 10), W = Number(process.env.W || 1280), H = Number(process.env.H || 720);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage();
p.on('crash', () => console.log('SAYFA COKTU')); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
await p.goto(`http://127.0.0.1:${srv.address().port}/?fresh=1&noloop&tier=dengeli&seed=3&stage=${STAGE}${process.env.QS || ''}`);
await p.waitForFunction(() => window.__marti?.ready?.(), null, { timeout: 120000 });
await p.evaluate(() => window.__marti.play('sabri')); await p.evaluate(() => window.__marti.renderFrames(2, 0.1));
for (let k = 0; k < 3; k++) { const pb = await p.waitForSelector('.ka-pb', { timeout: k ? 500 : 6000 }).catch(() => null); if (pb) { await pb.click({ force: true }).catch(() => {}); await p.waitForTimeout(300); } const go = await p.waitForSelector('.ka-go, .kl-go', { timeout: k ? 2000 : 8000 }).catch(() => null); if (!go) break; const ad = await p.$('input[name="ad"]'); if (ad) await ad.fill('Olcum').catch(() => {}); await go.click({ force: true }).catch(() => {}); await p.waitForTimeout(400); }
await p.evaluate((STAGE) => { const M = window.__marti; M.setTime(13); M.step(2); M.izgara?.(false); M.simCmd('money', 9e9); M.simCmd('level', 40); M.simCmd('unlock', 'isbul'); try { M.simCmd('cmd', { kind: 'setStage', stage: STAGE }); } catch { /* */ } for (let i = 0; i < 8; i++) { M.simCmd('hire'); M.step(1); } M.closeJobBoard?.(); M.closePanel?.(); M.setTime(12.3); for (let i = 0; i < 40; i++) M.step(1);
  window.__goto = (x, z, cx, cz, zr, yi, tilt) => { M.teleport(x, z); for (let k = 0; k < 6; k++) { M.step(0.5); M.renderFrames(3, 0.1); } M.camera({ x: cx, z: cz, zoomRaw: zr, yaw: yi * Math.PI / 2, tilt }); for (let k = 0; k < 12; k++) { M.step(0.1); M.renderFrames(2, 0.1); } };
  window.__ui = (on) => { let st = document.getElementById('__uihide'); if (!st) { st = document.createElement('style'); st.id = '__uihide'; document.head.appendChild(st); } st.textContent = on ? '' : '#sbui{visibility:hidden!important}'; };
  window.__ui(false); }, STAGE);
writeFileSync(join(Q, 'HAZIR'), String(Date.now())); console.log('HAZIR');
for (;;) {
  const jobs = readdirSync(Q).filter(f => f.endsWith('.js')).sort();
  for (const f of jobs) {
    const ad = f.slice(0, -3), src = readFileSync(join(Q, f), 'utf8'); renameSync(join(Q, f), join(Q, ad + '.done'));
    const shots = [];
    try {
      await p.exposeFunction('__shotReq_' + ad, (n) => { shots.push(n); }).catch(() => {});
      const r = await p.evaluate(`(async () => { const M = window.__marti; const shot = (n) => window['__shotReq_${ad}'](n); ${src}\n})()`);
      for (const n of shots) { await p.waitForTimeout(100); await p.screenshot({ path: join(Q, n + '.png'), timeout: 300000 }); }
      writeFileSync(join(Q, ad + '.json'), JSON.stringify({ r, errs: errs.splice(0) }, null, 1));
    } catch (e) { writeFileSync(join(Q, ad + '.json'), JSON.stringify({ err: String(e.message).slice(0, 2000) })); }
    console.log('bitti', ad);
  }
  await new Promise(r => setTimeout(r, 400));
}
