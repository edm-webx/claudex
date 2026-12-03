// node tests/browser/agac-vitrin.mjs <çıktı klasörü>: tüm ağaç/çalı türlerini tek sahnede çizer (oyuna girmeden, yazılım GL'de bile güvenilir)
import { build } from 'esbuild'; import { mkdirSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const out = process.argv[2] || 'calisma/agac-vitrin'; mkdirSync(out, { recursive: true });
const r = await build({ entryPoints: ['tests/browser/vitrin/agac-vitrin.ts'], bundle: true, write: false, format: 'iife', platform: 'browser' });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
await p.setContent('<!doctype html><body></body>'); await p.addScriptTag({ content: r.outputFiles[0].text }); await p.waitForFunction(() => window.hazir);
for (const m of ['ucuncu', 'ust']) { await p.evaluate(m => window.shot(m), m); await p.waitForTimeout(300); await p.screenshot({ path: join(out, `vitrin-${m}.png`) }); }
writeFileSync(join(out, 'hatalar.txt'), errs.join('\n')); console.log('ok', errs.length); await b.close();
