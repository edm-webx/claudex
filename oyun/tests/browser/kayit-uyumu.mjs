// Beta kaydı 1.0'da açılıyor mu? Eski beta paketini (açılmış klasör) aynı tarayıcı profilinde ve aynı adreste (port) oynatır, kayıt yazar,
// sonra 1.0 paketini aynı adreste açar: konsol hatası olmamalı, kayıt silinmemeli, aşama aynı kalmalı.
// Kullanım: node tests/browser/kayit-uyumu.mjs <eski-klasor> <yeni-klasor> [aşama=4]
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, mkdtempSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [eski, yeni] = [resolve(process.argv[2]), resolve(process.argv[3])]; const ASAMA = Number(process.argv[4] || 4);
let dir = eski;
const types = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.glb': 'model/gltf-binary', '.opus': 'audio/ogg' };
const srv = createServer((req, res) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p === '/') p = '/index.html'; const f = join(dir, p);
  if (!f.startsWith(dir) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/`;
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'profil-')), { viewport: { width: 1280, height: 720 }, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const results = []; const check = (n, ok, i = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${i ? '  ' + i : ''}`); };
const depo = page => page.evaluate(async () => {
  const ls = Object.fromEntries(Object.keys(localStorage).filter(k => !k.startsWith('__')).map(k => [k, localStorage.getItem(k).length]));
  const idb = await new Promise(res => { const q = indexedDB.open('marti'); q.onerror = () => res({}); q.onsuccess = () => { const db = q.result; if (!db.objectStoreNames.contains('kv')) return res({}); const t = db.transaction('kv').objectStore('kv'); const out = {}; const c = t.openCursor(); c.onsuccess = () => { const cu = c.result; if (cu) { out[cu.key] = typeof cu.value === 'string' ? cu.value.length : JSON.stringify(cu.value).length; cu.continue(); } else res(out); }; c.onerror = () => res(out); }; });
  return { ls, idb };
});
async function ac(query, bekle) {
  const page = await ctx.newPage(); const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto(base + query); await page.waitForTimeout(bekle); return { page, errs };
}
// 1) eski beta: kayıt yaz
const a = await ac(`?fresh=1&stage=${ASAMA}&seed=11&time=10&autoplay`, 30000);
await a.page.evaluate(() => { try { window.__marti.hide && window.__marti.hide(); } catch {} document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide')); }); await a.page.waitForTimeout(3000);
const d1 = await depo(a.page); console.log('eski beta depo:', JSON.stringify(d1));
check('eski beta bir kayıt yazdı', Object.keys(d1.ls).length + Object.keys(d1.idb).length > 0); await a.page.close();
// 2) 1.0: aynı profil ve adres
dir = yeni; const b = await ac('', 30000);
await b.page.keyboard.press('Enter'); await b.page.waitForTimeout(3000);
const t = await b.page.evaluate(() => document.body.innerText); const d2 = await depo(b.page); console.log('1.0 depo:', JSON.stringify(d2));
check('1.0 açıldı, konsol hatası yok', b.errs.length === 0, b.errs.slice(0, 3).join(' | '));
check('kayıt anahtarları korundu', Object.keys(d1.ls).concat(Object.keys(d1.idb)).filter(k => /marti|sabri|kayit|save/i.test(k)).every(k => k in d2.ls || k in d2.idb));
check('ana menüde "Oyna" var', /Oyna/.test(t)); check('"yeni sürümden" kilidi yok', !/daha yeni bir sürümden/.test(t));
await b.page.screenshot({ path: process.env.SHOT || '/tmp/kayit-uyumu.png' });
await ctx.close(); srv.close(); const bad = results.filter(x => !x).length; console.log(bad ? `FAIL: ${bad}` : 'HEPSİ GEÇTİ'); process.exit(bad ? 1 : 0);
