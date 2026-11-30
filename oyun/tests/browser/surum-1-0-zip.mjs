// 1.0 itch paketi (marti-itch.zip) doğrulaması: kökte index.html + game.js, doctype, yayın bayrağı, tarayıcıda 0 konsol hatası,
// window.__marti yok, ?stage/?fresh yok sayılıyor, menüde "v1.0" ve "beta" yazısı yok.
// Kullanım: node tests/browser/surum-1-0-zip.mjs <zip yolu> [ekran-klasoru]
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, mkdtempSync, mkdirSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const zip = resolve(process.argv[2] || 'marti-itch.zip'); const shotDir = process.argv[3] ? resolve(process.argv[3]) : null;
if (shotDir) mkdirSync(shotDir, { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'itch-test-')); execFileSync('unzip', ['-q', zip, '-d', dir]);
const results = []; const check = (n, ok, i = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${i ? '  ' + i : ''}`); };
const html = readFileSync(join(dir, 'index.html'), 'utf8');
check('index.html DOCTYPE', /^<!DOCTYPE html>/.test(html)); check('game.js zip kökünde', existsSync(join(dir, 'game.js')));
check('yayın bayrağı game.js öncesinde', html.indexOf('__MARTI_RELEASE=true') > 0 && html.indexOf('__MARTI_RELEASE=true') < html.indexOf('src="game.js"'));
const types = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
const srv = createServer((req, res) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p === '/') p = '/index.html'; const f = join(dir, p);
  if (!f.startsWith(dir) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/`;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function ac(query, vp, ad) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 }); const page = await ctx.newPage(); const errs = [], notFound = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('response', r => { if (r.status() >= 400) notFound.push(r.status() + ' ' + r.url()); });
  await page.goto(base + query); await page.waitForTimeout(25000);
  if (shotDir) await page.screenshot({ path: join(shotDir, ad + '.png') });
  return { ctx, page, errs, notFound };
}
const a = await ac('?stage=10&fresh=1&seed=7&time=3&qa=1&save=hile', { width: 1280, height: 720 }, 'menu-1280x720');
await a.page.keyboard.press('Enter'); await a.page.waitForTimeout(4000); if (shotDir) await a.page.screenshot({ path: join(shotDir, 'ana-menu-1280x720.png') });
const st = await a.page.evaluate(() => ({ marti: typeof window.__marti, rel: window.__MARTI_RELEASE, txt: document.body.innerText }));
check('window.__marti kapalı', st.marti === 'undefined', st.marti); check('yayın bayrağı çalışıyor', st.rel === true);
check('menüde v1.0 yazıyor', /v1\.0/.test(st.txt)); check('sayfada "beta" yazısı yok', !/beta/i.test(st.txt));
check('konsol hatası yok (1280x720)', a.errs.length === 0, a.errs.slice(0, 3).join(' | ')); check('404/5xx yok', a.notFound.length === 0, a.notFound.slice(0, 3).join(' | '));
const ls = await a.page.evaluate(() => Object.keys(localStorage).filter(k => /hile/.test(k))); check('?save= anahtarı açılmadı', ls.length === 0, ls.join(','));
await a.ctx.close();
const b = await ac('', { width: 844, height: 390 }, 'menu-844x390');
check('konsol hatası yok (telefon yatay 844x390)', b.errs.length === 0, b.errs.slice(0, 3).join(' | ')); await b.ctx.close();
await browser.close(); srv.close();
const bad = results.filter(x => !x).length; console.log(bad ? `FAIL: ${bad}` : 'HEPSİ GEÇTİ'); process.exit(bad ? 1 : 0);
