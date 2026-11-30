// 2026-11-30: zemin-detay shader'ında `float patch` GLSL ES 3.00'da ayrılmış sözcük; zemin programı derlenmiyor, Belgrad Ormanı'nın
// zemini, patikası ve ağaçları hiç çizilmiyordu (gerçek GPU'da da). Kaynakta GLSL ayrık sözcüğü değişken adı olarak geçmesin.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const AYRIK = ['patch', 'sample', 'common', 'partition', 'active', 'filter', 'input', 'output', 'packed', 'resource', 'subroutine', 'superp', 'coherent', 'shared', 'precise', 'asm', 'class', 'union', 'enum', 'typedef', 'template', 'this', 'inline', 'noinline', 'volatile', 'public', 'static', 'extern', 'external', 'interface', 'long', 'short', 'half', 'fixed', 'unsigned', 'using', 'sizeof', 'cast', 'namespace', 'goto'];
const tara = (d: string, out: string[] = []): string[] => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) tara(p, out); else if (/\.ts$/.test(f)) out.push(p); } return out; };
describe('GLSL ayrık sözcükler', () => {
  it('shader kaynaklarında tür + ayrık sözcük biçiminde değişken bildirimi yok', () => {
    const kotu: string[] = [];
    const re = new RegExp(`\\b(float|int|uint|bool|vec[234]|ivec[234]|mat[234])\\s+(${AYRIK.join('|')})\\b\\s*[=;,)]`);
    for (const f of [...tara('src/engine'), ...tara('src/game/view')]) {
      const s = readFileSync(f, 'utf8'); if (!/gl_FragColor|gl_Position|diffuseColor|onBeforeCompile|ShaderMaterial/.test(s)) continue;
      s.split('\n').forEach((l, i) => { if (!/^\s*\/\//.test(l) && re.test(l) && !/^\s*(const|let|var|function)\b/.test(l) && !/:\s*(float|int|bool)\b/.test(l)) kotu.push(`${f}:${i + 1}: ${l.trim().slice(0, 100)}`); });
    }
    expect(kotu).toEqual([]);
  });
});
