// GLSL derleme hatası avcısı (2026-11-30): vite dev sunucusunda (checkShaderErrors açık) oyunu açıp ormana ışınlanır, "Shader Error" kayıtlarını basar. 0 = temiz. node tests/browser/shader-hata.mjs
import { createServer } from 'vite'; import { createRequire } from 'node:module';
const require = createRequire('/home/user/claudex/oyun/package.json'); const { chromium } = require('playwright');
process.chdir('/home/user/claudex/oyun');
const { kulisKapat } = await import('./kulis-kapat.mjs');
const srv = await createServer({ root: process.cwd(), server: { port: 0, host: '127.0.0.1' }, logLevel: 'error' }); await srv.listen();
const port = srv.httpServer.address().port;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
const errs = []; p.on('console', m => { const t = m.text(); if (/Shader Error|VALIDATE_STATUS|Program Info|ERROR:|error/i.test(t) && !/KHR_parallel/.test(t)) errs.push(t.slice(0, 1800)); });
await p.goto(`http://127.0.0.1:${port}/?fresh=1&noloop&tier=dengeli&seed=3&stage=3`);
await p.waitForFunction(() => window.__marti?.ready?.(), null, { timeout: 120000 });
await p.evaluate(() => window.__marti.play('sabri')); await p.evaluate(() => window.__marti.renderFrames(2, 0.1));
await kulisKapat(p, 'Deneme');
await p.evaluate(() => { const M = window.__marti; M.setTime(12); M.step(2); M.teleport(828, 10); for (let k = 0; k < 6; k++) { M.step(0.5); M.renderFrames(3, 0.1); } });
console.log(errs.length, '\n', errs.slice(0, 4).join('\n----\n'));
await b.close(); await srv.close(); process.exit(0);
