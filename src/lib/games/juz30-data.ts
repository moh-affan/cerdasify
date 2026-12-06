// Data kanonik Juz 30 (Surat 78 An-Naba' s.d. Surat 114 An-Nas) untuk fitur Bermain.
// Bersumber langsung dari koleksi Surat Pendek Pustaka Belajar (Mushaf Kemenag RI) agar satu sumber kebenaran.

import { suratPendek78to84 } from '@/db/seed-data/learning/surat-pendek-78-84';
import { suratPendek85to90 } from '@/db/seed-data/learning/surat-pendek-85-90';
import { suratPendek91to104 } from '@/db/seed-data/learning/surat-pendek-91-104';
import { suratPendek105to114 } from '@/db/seed-data/learning/surat-pendek-105-114';
import type { SeedLesson } from '@/db/seed-data/learning/types';

export interface Juz30Ayat {
  /** Nomor ayat (1-based) */
  n: number;
  /** Teks Arab berharakat standar Mushaf Kemenag RI */
  ar: string;
  /** Transliterasi Latin */
  latin: string;
  /** Terjemahan bahasa Indonesia */
  id: string;
}

export interface Juz30Surah {
  /** Nomor surat dalam Al-Qur'an (78–114) */
  num: number;
  /** Nama surat tanpa awalan "Surat ", mis. "Al-Ikhlas" */
  name: string;
  /** Arti singkat nama surat, mis. "Memurnikan Keesaan Allah" */
  meaning: string;
  emoji: string;
  ayahs: Juz30Ayat[];
}

function toSurah(lesson: SeedLesson, num: number): Juz30Surah {
  const name = lesson.title.replace(/^Surat\s+/i, '').trim();
  const meaning = (lesson.titleId ?? '').split('·')[0].trim();
  const ayahs: Juz30Ayat[] = [];
  for (const line of lesson.lines ?? []) {
    const n = line[3];
    if (typeof n !== 'number') continue; // Lewati Basmalah pembuka
    ayahs.push({
      n,
      ar: line[0].trim(),
      latin: line[1].trim(),
      id: line[2].trim(),
    });
  }
  return { num, name, meaning, emoji: lesson.emoji, ayahs };
}

// Surat 78 (An-Naba') s.d. 114 (An-Nas); suratPendek105to114[0] adalah Al-Fatihah sehingga dilewati.
const RAW_JUZ30: SeedLesson[] = [
  ...suratPendek78to84,
  ...suratPendek85to90,
  ...suratPendek91to104,
  ...suratPendek105to114.slice(1),
];

export const JUZ30_SURAHS: readonly Juz30Surah[] = RAW_JUZ30.map((lesson, idx) => toSurah(lesson, 78 + idx));

export function getSurahsInRange(min: number, max: number): Juz30Surah[] {
  return JUZ30_SURAHS.filter((s) => s.num >= min && s.num <= max);
}
