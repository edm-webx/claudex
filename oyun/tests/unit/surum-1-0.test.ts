// 1.0 yayın kapıları: yayın paketinde adres satırı test parametreleri ve pencere kancaları kapalı.
import { describe, it, expect } from 'vitest';
import { parseParams } from '../../src/engine/platform';
import { SURUM } from '../../src/game/ui/menu-stil';

describe('1.0 sürüm kapıları', () => {
  it('sürüm yazısı v1.0, beta/ön izleme etiketi yok', () => { expect(SURUM).toBe('v1.0'); });
  it('yayında yalnız tier okunur; stage/time/seed/fresh/save/edit/parity/noloop/qa/autoplay yok sayılır', () => {
    const p = parseParams('?stage=10&time=3&seed=9&fresh=1&save=x&edit=1&parity=1&noloop=1&qa=1&autoplay=1&yarat=1&tier=dengeli', '#noart', true);
    expect(p.tier).toBe('dengeli');
    expect(p.stage).toBeUndefined(); expect(p.time).toBeUndefined(); expect(p.seed).toBeUndefined();
    expect(p.fresh).toBe(false); expect(p.edit).toBe(false); expect(p.parity).toBe(false); expect(p.noloop).toBe(false); expect(p.noart).toBe(false);
    expect(p.save).toBeUndefined(); expect(p.zone).toBeUndefined();
    expect(Object.keys(p.raw)).toEqual(['tier']);
  });
  it('geliştirmede (yayın bayrağı yok) parametreler eskisi gibi çalışır', () => {
    const p = parseParams('?stage=5&fresh=1&noloop', '', false);
    expect(p.stage).toBe(5); expect(p.fresh).toBe(true); expect(p.noloop).toBe(true);
  });
});
