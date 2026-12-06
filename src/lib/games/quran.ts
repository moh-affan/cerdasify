// Engine permainan hafalan Al-Qur'an Juz 30 (QURAN_AYAT):
// - LENGKAPI_AYAT : melengkapi kata yang hilang dari ayat dengan klik pill (makin tinggi level makin banyak kata hilang)
// - SAMBUNG_AYAT  : memilih kelanjutan ayat berikutnya dengan klik pill
// - TEBAK_AYAT    : menebak surat / surat & ayat dari potongan ayat dengan klik pill
// - SEBUT_AYAT    : memilih teks ayat yang sesuai dengan nama surat & nomor ayat dengan klik pill
//
// 100% deterministik (berbasis seed) sehingga server dapat membangun ulang soal dan menilai log dengan identik.

import { getSurahsInRange, type Juz30Ayat, type Juz30Surah } from './juz30-data';
import { pick, randInt, rngFor, shuffle } from './rng';
import type { GameResult, QuranAyatConfig, QuranAyatMode } from './types';

export interface QuranChoiceOption {
  /** Teks utama pill (Arab untuk SAMBUNG/SEBUT, atau nama surat untuk TEBAK) */
  label: string;
  /** Subteks opsional (transliterasi Latin atau arti surat di level rendah) */
  sub?: string;
  /** Apakah label berbahasa Arab (RTL) */
  arabic: boolean;
}

export interface QuranChoiceQuestion {
  kind: 'CHOICE';
  mode: Exclude<QuranAyatMode, 'LENGKAPI_AYAT'>;
  surahNum: number;
  surahName: string;
  surahEmoji: string;
  ayatNum: number;
  totalAyat: number;
  /** Teks Arab stimulus (kosong untuk SEBUT_AYAT) */
  promptAr?: string;
  promptLatin?: string;
  promptId?: string;
  /** Teks ayat jawaban yang benar (untuk umpan balik/ringkasan) */
  answerAr: string;
  answerLatin: string;
  answerId: string;
  answerLabel: string;
  options: QuranChoiceOption[];
  correctIndex: number;
}

export interface QuranBlankQuestion {
  kind: 'BLANK';
  mode: 'LENGKAPI_AYAT';
  surahNum: number;
  surahName: string;
  surahEmoji: string;
  ayatNum: number;
  totalAyat: number;
  /** Seluruh kata Arab pada ayat (urutan baca kanan-ke-kiri) */
  words: string[];
  /** Indeks kata yang disembunyikan, terurut menaik */
  blankIndices: number[];
  /** Daftar pill kata Arab (kata hilang + pengecoh), sudah diacak */
  pills: string[];
  /** Teks ayat utuh untuk ringkasan */
  answerAr: string;
  answerLatin: string;
  answerId: string;
}

export type QuranQuestion = QuranChoiceQuestion | QuranBlankQuestion;

/** Jawaban pemain per soal: indeks pill (CHOICE) atau daftar kata per slot kosong (BLANK). */
export type QuranAnswer = number | string[] | null;

interface VerseRef {
  surah: Juz30Surah;
  ayat: Juz30Ayat;
  idx: number;
  words: string[];
}

export function splitArabicWords(ar: string): string[] {
  return ar.trim().split(/\s+/).filter(Boolean);
}

function collectVerses(cfg: QuranAyatConfig): { surahs: Juz30Surah[]; verses: VerseRef[] } {
  const surahs = getSurahsInRange(cfg.surahMin, cfg.surahMax);
  const verses: VerseRef[] = [];
  for (const surah of surahs) {
    surah.ayahs.forEach((ayat, idx) => {
      verses.push({ surah, ayat, idx, words: splitArabicWords(ayat.ar) });
    });
  }
  return { surahs, verses };
}

/** Susun ronde soal Juz 30 secara deterministik dari seed dan konfigurasi set. */
export function buildQuranRound(seed: number, cfg: QuranAyatConfig): QuranQuestion[] {
  const rng = rngFor(seed, 'quran', cfg.mode, cfg.level, cfg.surahMin, cfg.surahMax);
  const { surahs, verses } = collectVerses(cfg);
  if (!verses.length) return [];

  const optionCount = Math.max(2, Math.min(4, cfg.options ?? 4));

  if (cfg.mode === 'LENGKAPI_AYAT') {
    const blankMin = Math.max(1, cfg.blankMin ?? 1);
    const blankMax = Math.max(blankMin, cfg.blankMax ?? blankMin);
    const distractorCount = Math.max(0, cfg.distractors ?? 2);

    // Utamakan ayat yang punya cukup kata agar minimal 1 kata tetap terlihat sebagai petunjuk konteks
    let candidates = verses.filter((v) => v.words.length >= blankMin + 1);
    if (candidates.length < cfg.rounds) {
      candidates = verses.filter((v) => v.words.length >= 2);
    }
    const chosen = shuffle(rng, candidates).slice(0, Math.min(cfg.rounds, candidates.length));

    // Kumpulan kata unik di rentang surat untuk pill pengecoh
    const allWords: string[] = [];
    const seenAll = new Set<string>();
    for (const v of verses) {
      for (const w of v.words) {
        if (!seenAll.has(w)) {
          seenAll.add(w);
          allWords.push(w);
        }
      }
    }

    return chosen.map((ref, qi) => {
      const qRng = rngFor(seed, 'blank', qi, ref.surah.num, ref.ayat.n);
      const maxBlanks = Math.min(blankMax, Math.max(1, ref.words.length - 1));
      const minBlanks = Math.min(blankMin, maxBlanks);
      const numBlanks = randInt(qRng, minBlanks, maxBlanks);

      const allIdx = ref.words.map((_, i) => i);
      const blankIndices = shuffle(qRng, allIdx)
        .slice(0, numBlanks)
        .sort((a, b) => a - b);

      const blankWords = blankIndices.map((i) => ref.words[i]);
      const blankSet = new Set(blankWords);

      // Pilih pengecoh dari kata-kata surat yang sama lebih dulu (lebih alami), lalu dari rentang surat
      const sameSurahWords = ref.surah.ayahs
        .flatMap((a) => splitArabicWords(a.ar))
        .filter((w, i, arr) => !blankSet.has(w) && arr.indexOf(w) === i);
      const otherWords = allWords.filter((w) => !blankSet.has(w) && !sameSurahWords.includes(w));

      const distractors: string[] = [];
      for (const w of shuffle(qRng, sameSurahWords)) {
        if (distractors.length >= distractorCount) break;
        distractors.push(w);
      }
      for (const w of shuffle(qRng, otherWords)) {
        if (distractors.length >= distractorCount) break;
        distractors.push(w);
      }

      const pills = shuffle(qRng, [...blankWords, ...distractors]);

      return {
        kind: 'BLANK',
        mode: 'LENGKAPI_AYAT',
        surahNum: ref.surah.num,
        surahName: ref.surah.name,
        surahEmoji: ref.surah.emoji,
        ayatNum: ref.ayat.n,
        totalAyat: ref.surah.ayahs.length,
        words: ref.words,
        blankIndices,
        pills,
        answerAr: ref.ayat.ar,
        answerLatin: ref.ayat.latin,
        answerId: ref.ayat.id,
      };
    });
  }

  if (cfg.mode === 'SAMBUNG_AYAT') {
    // Kandidat adalah ayat yang memiliki ayat lanjutan (bukan ayat terakhir surat)
    const candidates = verses.filter((v) => v.idx + 1 < v.surah.ayahs.length);
    const chosen = shuffle(rng, candidates).slice(0, Math.min(cfg.rounds, candidates.length));

    return chosen.map((ref, qi) => {
      const qRng = rngFor(seed, 'sambung', qi, ref.surah.num, ref.ayat.n);
      const nextAyat = ref.surah.ayahs[ref.idx + 1];

      // Di level >= 3, prioritaskan pengecoh dari surat yang sama agar lebih menantang
      const sameSurahPool = ref.surah.ayahs.filter(
        (a) => a.n !== ref.ayat.n && a.n !== nextAyat.n && a.ar !== nextAyat.ar && a.ar !== ref.ayat.ar
      );
      const otherPool = verses
        .map((v) => v.ayat)
        .filter((a) => a.ar !== nextAyat.ar && a.ar !== ref.ayat.ar);

      const distractors: Juz30Ayat[] = [];
      const usedAr = new Set<string>([nextAyat.ar, ref.ayat.ar]);

      const pushFrom = (pool: Juz30Ayat[]) => {
        for (const a of shuffle(qRng, pool)) {
          if (distractors.length >= optionCount - 1) break;
          if (usedAr.has(a.ar)) continue;
          usedAr.add(a.ar);
          distractors.push(a);
        }
      };

      if (cfg.level >= 3) {
        pushFrom(sameSurahPool);
        pushFrom(otherPool);
      } else {
        pushFrom(otherPool);
        pushFrom(sameSurahPool);
      }

      const rawOptions = shuffle(qRng, [nextAyat, ...distractors]);
      const correctIndex = rawOptions.findIndex((a) => a.ar === nextAyat.ar);

      return {
        kind: 'CHOICE',
        mode: 'SAMBUNG_AYAT',
        surahNum: ref.surah.num,
        surahName: ref.surah.name,
        surahEmoji: ref.surah.emoji,
        ayatNum: ref.ayat.n,
        totalAyat: ref.surah.ayahs.length,
        promptAr: ref.ayat.ar,
        promptLatin: cfg.showLatin ? ref.ayat.latin : undefined,
        promptId: cfg.showMeaning ? ref.ayat.id : undefined,
        answerAr: nextAyat.ar,
        answerLatin: nextAyat.latin,
        answerId: nextAyat.id,
        answerLabel: `${ref.surah.name} · Ayat ${nextAyat.n}`,
        options: rawOptions.map((a) => ({
          label: a.ar,
          sub: cfg.showLatin ? a.latin : undefined,
          arabic: true,
        })),
        correctIndex,
      };
    });
  }

  if (cfg.mode === 'TEBAK_AYAT') {
    const target = cfg.guessTarget ?? (cfg.level >= 3 ? 'SURAH_AYAT' : 'SURAH');
    // Hindari ayat yang teks Arab-nya muncul ganda di pool agar jawaban tidak ambigu
    const arCount = new Map<string, Set<number>>();
    const arExactCount = new Map<string, number>();
    for (const v of verses) {
      if (!arCount.has(v.ayat.ar)) arCount.set(v.ayat.ar, new Set());
      arCount.get(v.ayat.ar)!.add(v.surah.num);
      arExactCount.set(v.ayat.ar, (arExactCount.get(v.ayat.ar) ?? 0) + 1);
    }

    const candidates = verses.filter((v) =>
      target === 'SURAH_AYAT' ? (arExactCount.get(v.ayat.ar) ?? 0) === 1 : (arCount.get(v.ayat.ar)?.size ?? 0) === 1
    );
    const chosen = shuffle(rng, candidates).slice(0, Math.min(cfg.rounds, candidates.length));

    return chosen.map((ref, qi) => {
      const qRng = rngFor(seed, 'tebak', qi, ref.surah.num, ref.ayat.n);
      let rawOptions: { label: string; sub?: string; isCorrect: boolean }[];

      if (target === 'SURAH') {
        const others = shuffle(
          qRng,
          surahs.filter((s) => s.num !== ref.surah.num)
        ).slice(0, optionCount - 1);
        rawOptions = shuffle(qRng, [
          { label: ref.surah.name, sub: cfg.showMeaning ? ref.surah.meaning : `Surat ke-${ref.surah.num}`, isCorrect: true },
          ...others.map((s) => ({
            label: s.name,
            sub: cfg.showMeaning ? s.meaning : `Surat ke-${s.num}`,
            isCorrect: false,
          })),
        ]);
      } else {
        // Tebak Surat & Nomor Ayat: campurkan pengecoh ayat lain dari surat yang sama + surat lain
        const correctLabel = `${ref.surah.name} · Ayat ${ref.ayat.n}`;
        const usedLabels = new Set<string>([correctLabel]);
        const distractorOpts: { label: string; sub?: string; isCorrect: boolean }[] = [];

        // 1–2 pengecoh dari surat yang sama (nomor ayat berbeda)
        const sameSurahOthers = shuffle(
          qRng,
          ref.surah.ayahs.filter((a) => a.n !== ref.ayat.n)
        );
        for (const a of sameSurahOthers) {
          if (distractorOpts.length >= Math.min(2, optionCount - 1)) break;
          const lbl = `${ref.surah.name} · Ayat ${a.n}`;
          if (!usedLabels.has(lbl)) {
            usedLabels.add(lbl);
            distractorOpts.push({ label: lbl, isCorrect: false });
          }
        }
        // Sisa pengecoh dari surat lain
        const otherSurahs = shuffle(
          qRng,
          surahs.filter((s) => s.num !== ref.surah.num)
        );
        for (const s of otherSurahs) {
          if (distractorOpts.length >= optionCount - 1) break;
          const a = pick(qRng, s.ayahs);
          const lbl = `${s.name} · Ayat ${a.n}`;
          if (!usedLabels.has(lbl)) {
            usedLabels.add(lbl);
            distractorOpts.push({ label: lbl, isCorrect: false });
          }
        }
        rawOptions = shuffle(qRng, [{ label: correctLabel, isCorrect: true }, ...distractorOpts]);
      }

      const correctIndex = rawOptions.findIndex((o) => o.isCorrect);
      return {
        kind: 'CHOICE',
        mode: 'TEBAK_AYAT',
        surahNum: ref.surah.num,
        surahName: ref.surah.name,
        surahEmoji: ref.surah.emoji,
        ayatNum: ref.ayat.n,
        totalAyat: ref.surah.ayahs.length,
        promptAr: ref.ayat.ar,
        promptLatin: cfg.showLatin ? ref.ayat.latin : undefined,
        promptId: cfg.showMeaning ? ref.ayat.id : undefined,
        answerAr: ref.ayat.ar,
        answerLatin: ref.ayat.latin,
        answerId: ref.ayat.id,
        answerLabel: target === 'SURAH' ? `Surat ${ref.surah.name} (Ayat ${ref.ayat.n})` : `${ref.surah.name} · Ayat ${ref.ayat.n}`,
        options: rawOptions.map((o) => ({ label: o.label, sub: o.sub, arabic: false })),
        correctIndex,
      };
    });
  }

  // SEBUT_AYAT: diberikan nama surat & nomor ayat → pilih teks ayat yang tepat
  const chosen = shuffle(rng, verses).slice(0, Math.min(cfg.rounds, verses.length));
  return chosen.map((ref, qi) => {
    const qRng = rngFor(seed, 'sebut', qi, ref.surah.num, ref.ayat.n);
    const sameSurahPool = ref.surah.ayahs.filter((a) => a.n !== ref.ayat.n && a.ar !== ref.ayat.ar);
    const otherPool = verses.map((v) => v.ayat).filter((a) => a.ar !== ref.ayat.ar);

    const distractors: Juz30Ayat[] = [];
    const usedAr = new Set<string>([ref.ayat.ar]);

    const pushFrom = (pool: Juz30Ayat[]) => {
      for (const a of shuffle(qRng, pool)) {
        if (distractors.length >= optionCount - 1) break;
        if (usedAr.has(a.ar)) continue;
        usedAr.add(a.ar);
        distractors.push(a);
      }
    };

    // Prioritaskan ayat lain dari surat yang sama agar menguji hafalan urutan ayat
    if (cfg.level >= 2) {
      pushFrom(sameSurahPool);
      pushFrom(otherPool);
    } else {
      // Level 1: campur 1 ayat dari surat yang sama + sisanya surat lain agar lebih mudah dibedakan
      pushFrom(sameSurahPool.slice(0, 1));
      pushFrom(otherPool);
      pushFrom(sameSurahPool);
    }

    const rawOptions = shuffle(qRng, [ref.ayat, ...distractors]);
    const correctIndex = rawOptions.findIndex((a) => a.ar === ref.ayat.ar);

    return {
      kind: 'CHOICE',
      mode: 'SEBUT_AYAT',
      surahNum: ref.surah.num,
      surahName: ref.surah.name,
      surahEmoji: ref.surah.emoji,
      ayatNum: ref.ayat.n,
      totalAyat: ref.surah.ayahs.length,
      promptId: cfg.showMeaning ? ref.ayat.id : undefined,
      answerAr: ref.ayat.ar,
      answerLatin: ref.ayat.latin,
      answerId: ref.ayat.id,
      answerLabel: `${ref.surah.name} · Ayat ${ref.ayat.n}`,
      options: rawOptions.map((a) => ({
        label: a.ar,
        sub: cfg.showLatin ? a.latin : undefined,
        arabic: true,
      })),
      correctIndex,
    };
  });
}

/** Cek apakah satu jawaban benar. */
export function isQuranAnswerCorrect(q: QuranQuestion, answer: QuranAnswer): boolean {
  if (answer === null || answer === undefined) return false;
  if (q.kind === 'CHOICE') {
    return typeof answer === 'number' && Number.isInteger(answer) && answer === q.correctIndex;
  }
  if (!Array.isArray(answer) || answer.length !== q.blankIndices.length) return false;
  return q.blankIndices.every((wordIdx, slotIdx) => answer[slotIdx] === q.words[wordIdx]);
}

/** Validasi struktur log jawaban sebelum dinilai di server. */
export function isValidQuranLog(round: QuranQuestion[], log: unknown): log is QuranAnswer[] {
  if (!Array.isArray(log) || log.length !== round.length) return false;
  return round.every((q, i) => {
    const a = log[i];
    if (a === null) return true;
    if (q.kind === 'CHOICE') {
      return typeof a === 'number' && Number.isInteger(a) && a >= 0 && a < q.options.length;
    }
    return Array.isArray(a) && a.length === q.blankIndices.length && a.every((w) => typeof w === 'string' && w.length <= 80);
  });
}

/** Nilai seluruh ronde & hitung bintang (dipakai bersama oleh browser dan server). */
export function gradeQuranRound(round: QuranQuestion[], log: QuranAnswer[]): GameResult & { results: boolean[] } {
  let correct = 0;
  let streak = 0;
  let score = 0;
  const results: boolean[] = [];

  for (let i = 0; i < round.length; i++) {
    const ok = isQuranAnswerCorrect(round[i], log[i] ?? null);
    results.push(ok);
    if (ok) {
      correct++;
      streak++;
      const streakBonus = Math.min(50, (streak - 1) * 10);
      score += 100 + streakBonus;
    } else {
      streak = 0;
    }
  }

  const total = round.length;
  const pct = total > 0 ? correct / total : 0;
  const stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
  return { score, correct, total, stars, results };
}
