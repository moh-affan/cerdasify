// Validasi config & items set game. Dipakai seeder (npm run seed:games) dan editor admin,
// sehingga data yang masuk database selalu bisa dimainkan engine-nya.

import { buildCrosswordLayout, normalizeAnswer } from './crossword';
import type { ArcadeMath, ArcadeRule, DefenseConfig, FallingConfig, RunnerConfig } from './arcade';
import { isTypeable, keyInfo } from './typing';
import {
  MOUSE_TASKS,
  OPS,
  QURAN_AYAT_MODES,
  TYPING_MODES,
  VOCAB_MODES,
  type CrossMathConfig,
  type CrosswordConfig,
  type CrosswordItems,
  type CrosswordWord,
  type CustomPair,
  type GameConfig,
  type GameEngine,
  type MathSprintConfig,
  type MemoryConfig,
  type MouseConfig,
  type Op,
  type QuranAyatConfig,
  type TypingConfig,
  type TypingRainConfig,
  type TypingText,
  type VocabCard,
  type VocabConfig,
} from './types';

export class GameDataError extends Error {}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

function int(o: Obj, k: string, min: number, max: number, fallback?: number): number {
  const v = o[k] ?? fallback;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) {
    throw new GameDataError(`config.${k} harus bilangan bulat ${min}–${max}`);
  }
  return v;
}

function ops(o: Obj, fallback: Op[]): Op[] {
  const v = o.ops ?? fallback;
  if (!Array.isArray(v) || !v.length || !v.every((x) => (OPS as readonly unknown[]).includes(x))) {
    throw new GameDataError(`config.ops harus berisi operasi dari: ${OPS.join(' ')}`);
  }
  return v as Op[];
}

function oneOf<T extends string>(o: Obj, k: string, values: readonly T[], fallback?: T): T {
  const v = o[k] ?? fallback;
  if (typeof v !== 'string' || !values.includes(v as T)) throw new GameDataError(`config.${k} harus salah satu dari: ${values.join(', ')}`);
  return v as T;
}

function vocabCards(items: unknown, min: number): VocabCard[] {
  if (!Array.isArray(items)) throw new GameDataError('items harus berupa daftar kata');
  const cards = items.map((x, i) => {
    if (!isObj(x) || typeof x.word !== 'string' || !x.word.trim() || typeof x.meaning !== 'string' || !x.meaning.trim() || typeof x.emoji !== 'string' || !x.emoji.trim()) {
      throw new GameDataError(`Kata #${i + 1}: word, meaning, dan emoji wajib diisi`);
    }
    return { word: x.word.trim(), meaning: x.meaning.trim(), emoji: x.emoji.trim() };
  });
  const words = new Set<string>();
  for (const c of cards) {
    const k = c.word.toLowerCase();
    if (words.has(k)) throw new GameDataError(`Kata "${c.word}" ganda`);
    words.add(k);
  }
  if (cards.length < min) throw new GameDataError(`Minimal ${min} kata`);
  return cards;
}

/** Kumpulan tombol untuk latihan huruf: tanpa Shift, tanpa duplikat. */
function typingKeys(o: Obj, min: number): string {
  const v = o.keys;
  if (typeof v !== 'string' || v.length < min || new Set(v).size !== v.length || v.includes(' ') || ![...v].every((ch) => keyInfo(ch)?.shift === false)) {
    throw new GameDataError(`config.keys harus berisi minimal ${min} tombol berbeda (huruf kecil, angka, atau ; ' , . / -)`);
  }
  return v;
}

/** Kata untuk mode mengetik: satu kata huruf a–z agar bisa diketik di papan ketik layar. */
function typingWords(items: unknown, min: number, maxLen: number): VocabCard[] {
  const cards = vocabCards(items, min);
  const bad = cards.filter((w) => !/^[a-z]+$/i.test(w.word) || w.word.length > maxLen).map((w) => w.word);
  if (bad.length) throw new GameDataError(`Kata harus satu kata huruf a–z, maks. ${maxLen} huruf: ${bad.join(', ')}`);
  return cards;
}

/** Dua ambang bintang (★★, ★★★). */
function pair(o: Obj, k: string, min: number, max: number, order: 'naik' | 'turun'): [number, number] {
  const v = o[k];
  if (!Array.isArray(v) || v.length !== 2 || !v.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max) || (order === 'naik' ? v[0] > v[1] : v[0] < v[1])) {
    throw new GameDataError(`config.${k} harus [★★, ★★★] berisi angka ${min}–${max} dan ${order}`);
  }
  return [v[0], v[1]];
}

function arcadeMath(raw: unknown, allowTiu = true): ArcadeMath {
  const m = isObj(raw) ? raw : {};
  const mode = oneOf(m, 'mode', allowTiu ? (['ARITH', 'MAKE_TARGET', 'TIU'] as const) : (['ARITH', 'MAKE_TARGET'] as const), 'ARITH');
  const out: ArcadeMath = {
    mode,
    ops: ops(m, ['+']),
    max: int(m, 'max', 2, 10000, 10),
    maxCap: int(m, 'maxCap', 2, 100000, (m.max as number) ?? 10),
    ...(m.factorMax !== undefined ? { factorMax: int(m, 'factorMax', 2, 100) } : {}),
    ...(m.factorCap !== undefined ? { factorCap: int(m, 'factorCap', 2, 100) } : {}),
    ...(m.allowNegative ? { allowNegative: true } : {}),
    ...(m.target !== undefined ? { target: int(m, 'target', 3, 1000) } : {}),
  };
  if (out.maxCap < out.max) throw new GameDataError('math.maxCap tidak boleh lebih kecil dari max');
  return out;
}

function arcadeRule(raw: unknown, i: number): ArcadeRule {
  if (!isObj(raw)) throw new GameDataError(`Aturan #${i + 1} tidak valid`);
  const where = `Aturan #${i + 1}`;
  const num = (k: string, min: number, max: number) => {
    const v = raw[k];
    if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) throw new GameDataError(`${where}: ${k} harus bilangan bulat ${min}–${max}`);
    return v;
  };
  switch (raw.type) {
    case 'MULTIPLE': {
      const n = num('n', 2, 20);
      return { type: 'MULTIPLE', n, max: num('max', n * 3, 1000) };
    }
    case 'EVEN':
    case 'ODD':
      return { type: raw.type, max: num('max', 4, 1000) };
    case 'EQUALS': {
      const list = raw.ops ?? ['+'];
      if (!Array.isArray(list) || !list.length || !list.every((o) => o === '+' || o === '-' || o === '×')) {
        throw new GameDataError(`${where}: ops hanya boleh + - ×`);
      }
      return { type: 'EQUALS', target: num('target', 2, 100), ops: list as ('+' | '-' | '×')[] };
    }
    case 'GREATER':
    case 'LESS': {
      const than = num('than', 1, 999);
      return { type: raw.type, than, max: num('max', than + 1, 1000) };
    }
    case 'CATEGORY': {
      const list = (k: 'good' | 'bad') => {
        const v = raw[k];
        if (!Array.isArray(v) || v.length < 2 || !v.every((x) => typeof x === 'string' && x.trim() && x.length <= 30)) {
          throw new GameDataError(`${where}: ${k} minimal 2 label (maks. 30 karakter)`);
        }
        return v.map((x: string) => x.trim());
      };
      const prompt = typeof raw.prompt === 'string' ? raw.prompt.trim() : '';
      if (!prompt) throw new GameDataError(`${where}: prompt wajib diisi`);
      const good = list('good');
      const bad = list('bad');
      const overlap = good.filter((g) => bad.includes(g));
      if (overlap.length) throw new GameDataError(`${where}: label muncul di good dan bad: ${overlap.join(', ')}`);
      return { type: 'CATEGORY', prompt, good, bad };
    }
    default:
      throw new GameDataError(`${where}: type harus MULTIPLE, EVEN, ODD, EQUALS, GREATER, LESS, atau CATEGORY`);
  }
}

export interface ValidatedSet {
  config: GameConfig;
  items: unknown;
  /** Peringatan non-fatal, mis. kata TTS yang tidak bisa disilangkan */
  warnings: string[];
}

export function validateGameData(engine: GameEngine, rawConfig: unknown, rawItems: unknown): ValidatedSet {
  const c = isObj(rawConfig) ? rawConfig : {};
  const warnings: string[] = [];

  switch (engine) {
    case 'MATH_SPRINT': {
      const stars = c.stars;
      if (!Array.isArray(stars) || stars.length !== 3 || !stars.every((s) => Number.isInteger(s) && s > 0) || !(stars[0] <= stars[1] && stars[1] <= stars[2])) {
        throw new GameDataError('config.stars harus [★, ★★, ★★★] menaik, mis. [8, 15, 22]');
      }
      const config: MathSprintConfig = {
        mode: oneOf(c, 'mode', ['ARITH', 'MAKE_TARGET', 'COMPARE', 'TIU'] as const, 'ARITH'),
        durationSec: int(c, 'durationSec', 20, 300, 60),
        ops: ops(c, ['+']),
        max: int(c, 'max', 2, 10000, 20),
        maxCap: int(c, 'maxCap', 2, 100000, (c.max as number) ?? 20),
        ...(c.factorMax !== undefined ? { factorMax: int(c, 'factorMax', 2, 100) } : {}),
        ...(c.factorCap !== undefined ? { factorCap: int(c, 'factorCap', 2, 100) } : {}),
        ...(c.allowNegative ? { allowNegative: true } : {}),
        ...(c.target !== undefined ? { target: int(c, 'target', 3, 1000) } : {}),
        stars: stars as [number, number, number],
      };
      if (config.maxCap < config.max) throw new GameDataError('config.maxCap tidak boleh lebih kecil dari max');
      return { config, items: null, warnings };
    }
    case 'MEMORY_MATCH': {
      const config: MemoryConfig = {
        pairMode: oneOf(c, 'pairMode', ['WORD_EMOJI', 'WORD_MEANING', 'EXPR_RESULT', 'NUMBER_DOTS', 'CUSTOM'] as const),
        pairs: int(c, 'pairs', 3, 12, 6),
        ...(c.speak ? { speak: true } : {}),
        ...(c.ops !== undefined ? { ops: ops(c, ['+']) } : {}),
        ...(c.max !== undefined ? { max: int(c, 'max', 3, 1000) } : {}),
        ...(c.source === 'CONTENT_VOCAB' ? { source: 'CONTENT_VOCAB' as const } : {}),
      };
      let items: unknown = null;
      if (config.source === 'CONTENT_VOCAB') {
        items = null;
      } else if (config.pairMode === 'WORD_EMOJI' || config.pairMode === 'WORD_MEANING') {
        items = vocabCards(rawItems, config.pairs);
      } else if (config.pairMode === 'CUSTOM') {
        if (!Array.isArray(rawItems)) throw new GameDataError('items harus berupa daftar pasangan { a, b }');
        const pairs: CustomPair[] = rawItems.map((x, i) => {
          if (!isObj(x) || typeof x.a !== 'string' || !x.a.trim() || typeof x.b !== 'string' || !x.b.trim()) {
            throw new GameDataError(`Pasangan #${i + 1}: a dan b wajib diisi`);
          }
          return { a: x.a.trim(), b: x.b.trim() };
        });
        if (pairs.length < config.pairs) throw new GameDataError(`Minimal ${config.pairs} pasangan`);
        items = pairs;
      } else if (config.pairMode === 'NUMBER_DOTS' && config.pairs > 10) {
        throw new GameDataError('Mode NUMBER_DOTS maksimal 10 pasang');
      }
      return { config, items, warnings };
    }
    case 'CROSSMATH': {
      const config: CrossMathConfig = {
        rounds: int(c, 'rounds', 1, 10, 3),
        ops: ops(c, ['+', '-']).filter((o) => o === '+' || o === '-' || o === '×' || o === '÷'),
        max: int(c, 'max', 5, 1000, 20),
        hidden: int(c, 'hidden', 1, 6, 3),
        bank: c.bank !== false,
        ...(c.allowNegative ? { allowNegative: true } : {}),
      };
      if (!config.ops.length) throw new GameDataError('Silang Angka hanya mendukung operasi + − × ÷');
      return { config, items: null, warnings };
    }
    case 'CROSSWORD': {
      const config: CrosswordConfig = {
        lang: oneOf(c, 'lang', ['en', 'id'] as const, 'id'),
        ...(c.speak ? { speak: true } : {}),
      };
      const source = isObj(rawItems) ? rawItems.words : rawItems;
      if (!Array.isArray(source)) throw new GameDataError('items.words harus berupa daftar { answer, clue, emoji? }');
      const words: CrosswordWord[] = source.map((x, i) => {
        if (!isObj(x) || typeof x.answer !== 'string' || typeof x.clue !== 'string' || !x.clue.trim()) {
          throw new GameDataError(`Kata #${i + 1}: answer dan clue wajib diisi`);
        }
        const answer = normalizeAnswer(x.answer);
        if (answer.length < 2 || answer.length > 15) throw new GameDataError(`Kata "${x.answer}": 2–15 huruf A–Z tanpa spasi`);
        return { answer, clue: x.clue.trim(), ...(typeof x.emoji === 'string' && x.emoji.trim() ? { emoji: x.emoji.trim() } : {}) };
      });
      if (words.length < 3) throw new GameDataError('Minimal 3 kata');
      if (new Set(words.map((w) => w.answer)).size !== words.length) throw new GameDataError('Ada jawaban ganda');
      const { layout, unplaced } = buildCrosswordLayout(words);
      if (unplaced.length) warnings.push(`Tidak bisa disilangkan & dilewati: ${unplaced.join(', ')}`);
      if (layout.entries.length < 3) throw new GameDataError('Kurang dari 3 kata yang bisa disilangkan');
      if (layout.rows > 15 || layout.cols > 15) throw new GameDataError(`Grid terlalu besar (${layout.rows}×${layout.cols}); kurangi kata`);
      const items: CrosswordItems = { words, layout };
      return { config, items, warnings };
    }
    case 'BALLOON_POP':
    case 'CATCHER': {
      if (!Array.isArray(c.rules) || !c.rules.length || c.rules.length > 10) throw new GameDataError('config.rules harus berisi 1–10 aturan');
      const config: FallingConfig = {
        durationSec: int(c, 'durationSec', 30, 180, 60),
        waveSec: int(c, 'waveSec', 10, 90, 20),
        pace: oneOf(c, 'pace', ['slow', 'normal', 'fast'] as const, 'normal'),
        rules: c.rules.map(arcadeRule),
      };
      return { config, items: null, warnings };
    }
    case 'LANE_RUNNER': {
      const startInterval = int(c, 'startInterval', 2500, 9000, 5000);
      const config: RunnerConfig = {
        gates: int(c, 'gates', 10, 60, 30),
        hearts: int(c, 'hearts', 1, 5, 3),
        startInterval,
        minInterval: int(c, 'minInterval', 2000, startInterval, Math.min(3000, startInterval)),
        source: oneOf(c, 'source', ['MATH', 'VOCAB'] as const, 'MATH'),
      };
      let items: unknown = null;
      if (config.source === 'MATH') config.math = arcadeMath(c.math);
      else {
        config.vocabMode = oneOf(c, 'vocabMode', ['EMOJI_TO_WORD', 'WORD_TO_MEANING', 'LISTEN'] as const, 'EMOJI_TO_WORD');
        items = vocabCards(rawItems, 4);
      }
      return { config, items, warnings };
    }
    case 'TOWER_DEFENSE': {
      const startLife = int(c, 'startLife', 5000, 40000, 14000);
      const config: DefenseConfig = {
        waves: int(c, 'waves', 2, 10, 5),
        hp: int(c, 'hp', 1, 10, 5),
        boss: c.boss !== false,
        startLife,
        minLife: int(c, 'minLife', 4000, startLife, Math.min(9000, startLife)),
        math: arcadeMath(c.math),
      };
      return { config, items: null, warnings };
    }
    case 'TYPING': {
      const mode = oneOf(c, 'mode', TYPING_MODES, 'WORDS');
      const config: TypingConfig = {
        mode,
        lang: oneOf(c, 'lang', ['id', 'en'] as const, 'id'),
        rounds: int(c, 'rounds', 1, 40, 10),
        ...(mode === 'KEYS' ? { keys: typingKeys(c, 2), groupLen: int(c, 'groupLen', 2, 8, 4) } : {}),
        targetCpm: pair(c, 'targetCpm', 1, 600, 'naik'),
        ...(c.showFinger ? { showFinger: true } : {}),
        ...(c.speak && mode === 'WORDS' ? { speak: true } : {}),
      };
      if (mode === 'KEYS') return { config, items: null, warnings };
      if (mode === 'WORDS') return { config, items: typingWords(rawItems, config.rounds, 20), warnings };
      if (!Array.isArray(rawItems) || rawItems.length < config.rounds) throw new GameDataError(`Minimal ${config.rounds} kalimat (sesuai rounds)`);
      const items: TypingText[] = rawItems.map((x, i) => {
        const text = isObj(x) && typeof x.text === 'string' ? x.text.trim() : '';
        if (!isTypeable(text) || text.includes('  ') || text.length > 200) {
          throw new GameDataError(`Kalimat #${i + 1}: 1–200 karakter; hanya huruf, angka, spasi tunggal, dan tanda baca . , ; : ' " ? ! / - ( )`);
        }
        return { text, ...(isObj(x) && typeof x.note === 'string' && x.note.trim() ? { note: x.note.trim() } : {}) };
      });
      if (new Set(items.map((t) => t.text)).size !== items.length) throw new GameDataError('Ada kalimat ganda');
      return { config, items, warnings };
    }
    case 'TYPING_RAIN': {
      const source = oneOf(c, 'source', ['KEYS', 'WORDS'] as const, 'WORDS');
      const config: TypingRainConfig = {
        source,
        ...(source === 'KEYS' ? { keys: typingKeys(c, 6) } : {}),
        durationSec: int(c, 'durationSec', 30, 180, 75),
        pace: oneOf(c, 'pace', ['slow', 'normal', 'fast'] as const, 'normal'),
        hearts: int(c, 'hearts', 1, 10, 5),
      };
      if (source === 'KEYS') return { config, items: null, warnings };
      const items = typingWords(rawItems, 8, 10);
      if (new Set(items.map((w) => w.word[0].toLowerCase())).size < 6) throw new GameDataError('Kata Hujan Kata butuh minimal 6 huruf awal yang berbeda');
      return { config, items, warnings };
    }
    case 'MOUSE_SKILL': {
      const tasks = c.tasks;
      if (!Array.isArray(tasks) || !tasks.length || new Set(tasks).size !== tasks.length || !tasks.every((t) => (MOUSE_TASKS as readonly unknown[]).includes(t))) {
        throw new GameDataError(`config.tasks harus berisi (tanpa duplikat): ${MOUSE_TASKS.join(', ')}`);
      }
      const config: MouseConfig = {
        tasks: tasks as MouseConfig['tasks'],
        rounds: int(c, 'rounds', 4, 40, 12),
        size: oneOf(c, 'size', ['big', 'medium', 'small'] as const, 'medium'),
        avgSec: pair(c, 'avgSec', 0.5, 30, 'turun'),
      };
      return { config, items: null, warnings };
    }
    case 'VOCAB_PICTURE': {
      const modes = c.modes ?? ['LOOK_PICK', 'LISTEN_PICK'];
      if (!Array.isArray(modes) || !modes.length || !modes.every((m) => (VOCAB_MODES as readonly unknown[]).includes(m))) {
        throw new GameDataError(`config.modes harus berisi: ${VOCAB_MODES.join(', ')}`);
      }
      const config: VocabConfig = {
        roundSize: int(c, 'roundSize', 4, 20, 10),
        newPerRound: int(c, 'newPerRound', 1, 20, 3),
        modes: modes as VocabConfig['modes'],
        options: int(c, 'options', 2, 6, 4),
        speak: c.speak !== false,
      };
      const items = vocabCards(rawItems, Math.max(config.options, 4));
      if (config.modes.some((m) => m === 'SPELL' || m === 'TYPE')) {
        const bad = items.filter((w) => !/^[a-z]+$/i.test(w.word)).map((w) => w.word);
        if (bad.length) throw new GameDataError(`Mode SPELL/TYPE butuh kata satu kata huruf saja: ${bad.join(', ')}`);
      }
      return { config, items, warnings };
    }
    case 'QURAN_AYAT': {
      const mode = oneOf(c, 'mode', QURAN_AYAT_MODES, 'LENGKAPI_AYAT');
      const surahMin = int(c, 'surahMin', 78, 114, 105);
      const surahMax = int(c, 'surahMax', surahMin, 114, 114);
      const blankMin = mode === 'LENGKAPI_AYAT' ? int(c, 'blankMin', 1, 6, 1) : undefined;
      const blankMax = mode === 'LENGKAPI_AYAT' ? int(c, 'blankMax', blankMin!, 8, blankMin!) : undefined;
      const config: QuranAyatConfig = {
        mode,
        level: int(c, 'level', 1, 10, 1),
        surahMin,
        surahMax,
        rounds: int(c, 'rounds', 3, 20, 8),
        ...(mode !== 'LENGKAPI_AYAT' ? { options: int(c, 'options', 2, 4, 4) } : {}),
        ...(mode === 'TEBAK_AYAT' ? { guessTarget: oneOf(c, 'guessTarget', ['SURAH', 'SURAH_AYAT'] as const, 'SURAH') } : {}),
        ...(mode === 'LENGKAPI_AYAT'
          ? { blankMin, blankMax, distractors: int(c, 'distractors', 0, 6, 2) }
          : {}),
        ...(c.showLatin ? { showLatin: true } : {}),
        ...(c.showMeaning ? { showMeaning: true } : {}),
        ...(c.showSurahHint ? { showSurahHint: true } : {}),
        ...(typeof c.nextSlug === 'string' && c.nextSlug.trim() ? { nextSlug: c.nextSlug.trim() } : {}),
      };
      if (mode === 'TEBAK_AYAT' && config.guessTarget === 'SURAH' && surahMax - surahMin + 1 < (config.options ?? 3)) {
        throw new GameDataError('Rentang surat terlalu sempit untuk jumlah pilihan Tebak Surat');
      }
      return { config, items: null, warnings };
    }
  }
}
