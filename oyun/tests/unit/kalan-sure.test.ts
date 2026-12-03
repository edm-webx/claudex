import { describe, it, expect } from 'vitest';
import { kalanSure } from '../../src/game/sim/goals';
import { GAME_DAY_S } from '../../src/engine/api';

// QA 2026-11-27: hedef kartı tadilatı "2396 sn kaldı" diye ham saniyeyle gösteriyordu.
describe('tadilat kalan süre metni', () => {
  it('ham saniye yazmaz; uzun süre oyun günü, kısa süre dakika', () => {
    expect(kalanSure(2396)).not.toMatch(/sn/);
    expect(kalanSure(GAME_DAY_S * 5)).toBe('yaklaşık 5 oyun günü');
    expect(kalanSure(GAME_DAY_S * 1.5)).toBe('yaklaşık 1,5 oyun günü');
    expect(kalanSure(90)).toBe('2 dk');
    expect(kalanSure(0)).toBe('1 dk');
  });
});
