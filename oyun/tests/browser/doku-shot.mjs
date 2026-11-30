// Doku önce/sonra çekimi (HUD gizli). DIST=dist-dev node tests/browser/doku-shot.mjs <klasör> [--only=ad,ad]
// Spot: [heroX, heroZ, kat, camX, camZ, zoomRaw, yawIndex, tilt, saat]
import { createServer } from 'node:http'; import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { createRequire } from 'node:module';
import { kulisKapat } from './kulis-kapat.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const DIST = resolve(process.env.DIST || 'dist');
const out = process.argv[2] || 'calisma/doku-shot'; mkdirSync(out, { recursive: true });
const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const TY = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', glb: 'model/gltf-binary', opus: 'audio/ogg' };
const srv = createServer((req, res) => { const p = new URL(req.url, 'http://x').pathname; if (p === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(`<!doctype html><html><head><meta charset="utf-8"></head><body>${readFileSync(join(DIST, 'index.html'), 'utf8')}</body></html>`); } const f = join(DIST, decodeURIComponent(p)); if (!existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TY[f.split('.').pop()] || 'text/javascript' }); res.end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/?fresh=1&noloop&tier=dengeli&seed=3`);
await p.waitForFunction(() => window.__marti?.ready?.(), null, { timeout: 90000 });
await p.evaluate(() => window.__marti.play('sabri')); await p.evaluate(() => window.__marti.renderFrames(2, 0.1));
await kulisKapat(p, 'Sabri');
await p.evaluate(() => { const M = window.__marti; M.setTime(12); M.step(2); M.izgara?.(false); M.simCmd('money', 9e9); M.simCmd('level', 40); M.closeJobBoard?.(); M.closePanel?.();
  const st = document.createElement('style'); st.textContent = '#sbui,#sb-vig{visibility:hidden!important}'; document.head.appendChild(st); M.havaZorla?.('acik'); });
const H = 1500, O = 1350;
const SPOTS = {
  bufe: [0, 6, 0, 0, 3, 1.3, 0, null],
  tezgah: [0, 6, 0, 0, 2, 0.7, 0, null],
  kordon: [-8, 9, 0, -8, 10, 2.0, 0, null],
  yol: [-6, 14, 0, -6, 18, 2.2, 0, null],
  meydan: [-4, 52, 0, -4, 54, 2.2, 0, null],
  cim: [-30, 31, 0, -30, 36, 2.4, 0, null],
  park: [0, -6, 0, 0, -4, 2.2, 0, null],
  tezgahIc: [3.2, 6.2, 0, 0, 4.6, 0.5, 0, null, 11, 3, ['kioskRoof']],
  restoran: [0, -12, 0, 0, -13, 1.8, 0, null, 13, 10],
  restoranYakin: [-4, -14, 0, -4, -14.5, 0.9, 0, null, 13, 10],
  terasAhsap: [-12, -6, 0, -12, -6, 1.2, 0, null, 13, 5],
  avm: [20.15, 41.5, 0, 20.15, 44, 3.2, 2, 0.6],
  lokanta: [26.0, 49.5, 0, 26.0, 49.5, 2.0, 2, 0.75],
  hastane: [H, 46.0, 0, H, 49, 3.6, 0, 0.85],
  hastaneDis: [H - 6, 41.5, 0, H - 6, 41.5, 1.3, 0, null],
  hkafe: [H + 4.6, 63.5, 0, H + 10, 63.5, 2.6, 0, 0.9],
  okul: [O - 9, 48.25, 0, O - 6, 48.25, 3.2, 0, 0.95],
  sinif: [O - 20, 48.6, 0, O - 20, 54.5, 2.1, 0, 0.85],
};
for (const [ad, s] of Object.entries(SPOTS)) {
  if (only.length && !only.includes(ad)) continue;
  const [x, z, kat, cx, cz, zr, yi, tilt, saat, stage, gizle] = s;
  try {
    const r = await p.evaluate(([x, z, kat, cx, cz, zr, yi, tilt, saat, stage, gizle]) => { const M = window.__marti; if (stage) { M.setStage?.(stage); M.step(1); } M.setTime(saat || 12); M.closePanel?.(); document.querySelectorAll('.sb-modal,.sb-full').forEach(e => e.remove());
      M.teleport(x, z, kat); for (let k = 0; k < 10; k++) { M.step(0.5); M.renderFrames(2, 0.1); }
      M.camera({ x: cx, z: cz, zoomRaw: zr, yaw: yi * Math.PI / 2, ...(tilt != null ? { tilt } : {}) }); for (const n of gizle || []) M.sahne?.().traverse(o => { if (o.name === n) o.visible = false; }); for (let k = 0; k < 14; k++) { M.step(0.1); M.renderFrames(2, 0.1); }
      return M.heroPoz?.(); }, [x, z, kat, cx, cz, zr, yi, tilt, saat, stage, gizle]);
    await p.waitForTimeout(400);
    await p.screenshot({ path: join(out, ad + '.png'), timeout: 400000 });
    console.log('ok', ad, JSON.stringify(r));
  } catch (e) { console.log('HATA', ad, e.message.slice(0, 200)); }
}
console.log('hatalar:', errs.slice(0, 5).join(' | ') || 'yok');
await b.close(); srv.close();
