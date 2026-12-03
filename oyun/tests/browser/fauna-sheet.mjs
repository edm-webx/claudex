// Hayvan kiti çizim sayfası: node tests/browser/fauna-sheet.mjs <çıktı.png> [view=side|top] [act] [only=a,b] [cx,cy,cz,tx,ty,tz]
import { createServer } from 'vite'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [out, view = 'side', act = '', only = '', cam = '0,1.6,9,0,0.5,0'] = process.argv.slice(2);
const srv = await createServer({ root: process.cwd(), server: { port: 0, host: '127.0.0.1' }, logLevel: 'error' }); await srv.listen();
const port = srv.config.server.port ?? srv.httpServer.address().port;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 1400, height: 700 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
await p.goto(`http://127.0.0.1:${port}/tests/browser/fauna-sheet.html?view=${view}&act=${act}&only=${only}`);
await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
await p.evaluate(c => window.__shot(0, ...c.split(',').map(Number)), cam);
await p.screenshot({ path: out }); console.log('shot', out, errs.join(' | ')); await b.close(); await srv.close(); process.exit(0);
