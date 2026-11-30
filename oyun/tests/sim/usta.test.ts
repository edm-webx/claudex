// Usta tezgâhta (1.0 ekonomi, sim/usta.ts): oyuncu kendi eliyle çalışırken ekip varsa müşteri gelişi ve satış değeri artar;
// işçisiz erken oyunda ve oyuncu durunca (pencere geçince) etkisi yoktur. Gün sonu kartı fazladan kazancı yazar.
import { describe, it, expect } from 'vitest';
import { played } from './m1-helpers';
import { USTA } from '../../src/content/ekonomi2';
import { ustaAktif, ustaIsle } from '../../src/game/sim/usta';

const isciEkle = (S: any) => { S.workers.push({ id: 999, name: 'Test', role: 'tezgahtar', xp: 0, trait: '', rarity: 'gri' }); };

describe('usta tezgâhta', () => {
  it('ekip yokken ya da pencere geçince kapalı, ekip varken son iş sonrası pencere boyunca açık', () => {
    const S: any = { playT: 100, workers: [] }, rt = {};
    ustaIsle(rt, 100);
    expect(ustaAktif(rt, S)).toBe(false);                       // işçisiz: zaten her satışı oyuncu yapıyor
    S.workers.push({});
    expect(ustaAktif(rt, S)).toBe(true);
    S.playT = 100 + USTA.pencereS - 0.1; expect(ustaAktif(rt, S)).toBe(true);
    S.playT = 100 + USTA.pencereS + 0.1; expect(ustaAktif(rt, S)).toBe(false);   // AFK kazanmaz
    expect(ustaAktif({}, S)).toBe(false);
  });
  it('satış değeri x(1+fiyat), müşteri gelişi x(1+gelis); gün sonu modeli fazladanı taşır', () => {
    const sim = played(1), S = sim.state, r = sim.rules, rt = r.rt as any;
    S.calendar = '2026-10-17'; S.siftahDate = S.calendar; S.playT = 900;
    isciEkle(S);
    const sat = () => { rt.lastSaleT = -99; const m = S.money; r.salesApi.settle([{ type: 'doner', tier: 1 }], { direct: true }); return S.money - m; };
    const gel = () => rt.customersApi.arrivalPerMin();
    rt.ustaT = -1e9;
    const v0 = sat(), a0 = gel();
    ustaIsle(rt, S.playT);
    const v1 = sat(), a1 = gel();
    expect(a1 / a0).toBeCloseTo(1 + USTA.gelis, 6);
    // malzeme taban fiyattan düşer: fark = taban fiyat x fiyat primi (döner 160 ₺ x 0,15); gün sonu 'usta' satırı aynı farkı yazar
    expect(v1 - v0).toBeCloseTo(160 * USTA.fiyat, 0);
    expect((S.today as any).usta).toBeCloseTo(v1 - v0, 0);
    expect(r.state.tut.ustaIlk).toBe(1);
  });
});
