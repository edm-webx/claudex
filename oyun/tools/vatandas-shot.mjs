// Vatandaş çeşitliliği önce/sonra kareleri: node tools/vatandas-shot.mjs <outDir> [views...]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { createServer } = await import('vite');
const out = process.argv[2] || 'calisma/vatandas-cesit/shots'; mkdirSync(out, { recursive: true });
const views = process.argv.slice(3).length ? process.argv.slice(3) : ['citizens', 'crowd'];
const srv = await createServer({ server: { port: 5199 }, logLevel: 'error' }); await srv.listen();
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: process.env.DPR ? +process.env.DPR : 1 });
pg.on('pageerror', e => console.log('PAGEERR', e.message));
for (const v of views) {
  await pg.goto('http://localhost:5199/tests/browser/chars.html#' + v); await pg.reload();
  await pg.waitForFunction(() => window.__chars && window.__chars.ready, null, { timeout: 120000 });
  await pg.evaluate((v) => { window.__chars.setView(v); window.__chars.pause(true); }, v);
  const info = await pg.evaluate(() => window.__chars.step(40));
  const clip = process.env.CLIP ? (([x, y, width, height]) => ({ x, y, width, height }))(process.env.CLIP.split(',').map(Number)) : undefined;
  await pg.screenshot({ path: `${out}/${v}${clip ? '-yakin' : ''}.png`, clip });
  console.log(v, 'calls', info.calls, 'tris', info.triangles);
}
await br.close(); await srv.close();
