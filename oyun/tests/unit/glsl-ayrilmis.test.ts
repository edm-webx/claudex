// 2026-11-30 denetim: zemin-detay shader'ında `float patch` (GLSL ES 3.00'da ayrılmış sözcük) programı sessizce derletmedi;
// checkShaderErrors kapalı olduğu için hata yoktu, orman/çim zeminleri hiç çizilmedi. Shader dizgelerinde ayrılmış ad değişken olamaz.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const AYRILMIS = ['patch', 'sample', 'input', 'output', 'filter', 'common', 'partition', 'active', 'superp', 'resource', 'coherent', 'volatile', 'restrict', 'readonly', 'writeonly', 'noperspective', 'subroutine', 'union', 'enum', 'typedef', 'template', 'this', 'goto', 'inline', 'noinline', 'public', 'static', 'extern', 'external', 'interface', 'long', 'short', 'double', 'half', 'fixed', 'unsigned', 'cast', 'namespace', 'using', 'class', 'asm'];
const re = new RegExp(`\\b(?:float|int|bool|vec[234]|ivec[234]|mat[234])\\s+(${AYRILMIS.join('|')})\\b`);
function dosyalar(d: string): string[] { return readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? dosyalar(p) : /\.(ts|glsl)$/.test(f) ? [p] : []; }); }

describe('GLSL ayrılmış sözcükler', () => {
  it('shader kodunda değişken adı olarak kullanılmaz', () => {
    const kotu: string[] = [];
    for (const f of dosyalar('src')) readFileSync(f, 'utf8').split('\n').forEach((l, i) => { const m = l.match(re); if (m) kotu.push(`${f}:${i + 1} ${m[1]}`); });
    expect(kotu).toEqual([]);
  });
});
