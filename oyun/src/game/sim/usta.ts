/**
 * Usta tezgâhta (1.0 ekonomi, 2026-11-30): Sabri kendi eliyle çalıştıkça (istasyondan alır, tezgâha bırakır, masaya servis eder)
 * büfe canlanır: daha çok müşteri gelir, satışlar biraz daha değerli olur (content/ekonomi2.ts USTA). İşçiler yine kendi başına satar;
 * bu yalnız elle oynamanın ödülüdür. Oyuncu durursa USTA.pencereS saniye sonra söner (AFK kazanmaz). Runtime alanı, kayda girmez.
 */
import { USTA } from '../../content/ekonomi2';

type R = { ustaT?: number };
export const ustaIsle = (rt: unknown, t: number): void => { (rt as R).ustaT = t; };
/** İlk işçiden önce her satışı zaten oyuncu yapar (erken oyun temposu değişmesin): usta yalnız ekip varken fark yaratır. */
export const ustaAktif = (rt: unknown, S: { playT: number; workers: readonly unknown[] }): boolean => S.workers.length > 0 && S.playT - ((rt as R).ustaT ?? -1e9) < USTA.pencereS;
