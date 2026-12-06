'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Flame, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  buildQuranRound,
  gradeQuranRound,
  isQuranAnswerCorrect,
  type QuranAnswer,
  type QuranBlankQuestion,
  type QuranChoiceQuestion,
} from '@/lib/games/quran';
import type { QuranAyatConfig, QuranAyatMode } from '@/lib/games/types';
import { buzz, playSfx } from '@/lib/games/sfx';
import { cn } from '@/lib/utils';
import type { EngineProps } from './engine';

const MODE_LABEL: Record<QuranAyatMode, string> = {
  LENGKAPI_AYAT: 'Lengkapi Ayat',
  SAMBUNG_AYAT: 'Sambung Ayat',
  TEBAK_AYAT: 'Tebak Ayat',
  SEBUT_AYAT: 'Sebut Ayat',
};

const LEVEL_BADGE_COLORS = [
  'bg-emerald-100 text-emerald-800 border-emerald-200',
  'bg-teal-100 text-teal-800 border-teal-200',
  'bg-sky-100 text-sky-800 border-sky-200',
  'bg-indigo-100 text-indigo-800 border-indigo-200',
  'bg-amber-100 text-amber-900 border-amber-300',
];

export default function QuranAyat({ set, seed, paused, kids, onFinish }: EngineProps) {
  const cfg = set.config as QuranAyatConfig;
  const questions = useMemo(() => buildQuranRound(seed, cfg), [seed, cfg]);

  const [step, setStep] = useState(0);
  // Untuk LENGKAPI_AYAT: simpan indeks pill (di q.pills) yang ditempatkan di tiap slot kosong
  const [slotPills, setSlotPills] = useState<(number | null)[]>(() => {
    const first = questions[0];
    return first?.kind === 'BLANK' ? Array(first.blankIndices.length).fill(null) : [];
  });
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; chosen: QuranAnswer } | null>(null);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);

  const answers = useRef<QuranAnswer[]>([]);
  const finished = useRef(false);

  const q = questions[step];

  const resetBlankState = useCallback((nextQ?: typeof q) => {
    if (nextQ?.kind === 'BLANK') {
      setSlotPills(Array(nextQ.blankIndices.length).fill(null));
      setActiveSlot(0);
    } else {
      setSlotPills([]);
      setActiveSlot(0);
    }
  }, []);

  const recordAnswer = useCallback(
    (value: QuranAnswer) => {
      if (!q || feedback || paused) return;
      const ok = isQuranAnswerCorrect(q, value);
      answers.current[step] = value;
      setFeedback({ ok, chosen: value });
      if (ok) {
        playSfx('correct');
        setStreak((s) => {
          const ns = s + 1;
          setScore((sc) => sc + 100 + Math.min(50, (ns - 1) * 10));
          return ns;
        });
      } else {
        playSfx('wrong');
        buzz();
        setStreak(0);
      }
    },
    [feedback, paused, q, step]
  );

  const next = useCallback(() => {
    setFeedback(null);
    if (step + 1 < questions.length) {
      const nextStep = step + 1;
      resetBlankState(questions[nextStep]);
      setStep(nextStep);
      return;
    }
    if (finished.current) return;
    finished.current = true;
    const all = questions.map((_, i) => answers.current[i] ?? null);
    const graded = gradeQuranRound(questions, all);
    onFinish({
      log: all,
      local: { score: graded.score, correct: graded.correct, total: graded.total, stars: graded.stars },
      summary: (
        <div className="space-y-3">
          {cfg.nextSlug && graded.stars >= 1 && (
            <Link
              href={`/bermain/${cfg.nextSlug}`}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition"
            >
              <Sparkles className="w-4 h-4" />
              Lanjut ke Level {cfg.level + 1}
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 text-left">
            <h3 className="text-sm font-bold text-slate-700">Ringkasan Ayat Ronde Ini</h3>
            <ul className="space-y-2">
              {questions.map((item, i) => {
                const ok = graded.results[i];
                return (
                  <li
                    key={i}
                    className={cn(
                      'rounded-xl px-3.5 py-2.5 border text-sm space-y-1',
                      ok ? 'bg-emerald-50/60 border-emerald-200/80' : 'bg-rose-50/60 border-rose-200/80'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-600">
                        {item.surahEmoji} Surat {item.surahName} · Ayat {item.mode === 'SAMBUNG_AYAT' ? item.ayatNum + 1 : item.ayatNum}
                      </span>
                      {ok ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <X className="w-4 h-4 text-rose-500 shrink-0" />}
                    </div>
                    <p dir="rtl" lang="ar" className="font-arabic text-xl leading-[2] text-slate-900 text-right">
                      {item.answerAr}
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">{item.answerId}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ),
    });
  }, [cfg.level, cfg.nextSlug, onFinish, questions, resetBlankState, step]);

  // Lanjut otomatis saat jawaban benar
  useEffect(() => {
    if (!feedback?.ok || paused) return;
    const t = window.setTimeout(next, 1300);
    return () => window.clearTimeout(t);
  }, [feedback, next, paused]);

  // Pintasan keyboard Enter saat umpan balik muncul
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || !feedback) return;
      if (e.key === 'Enter') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [feedback, next, paused]);

  if (!q) {
    return <div className="py-16 text-center text-slate-500 text-sm">Soal tidak tersedia untuk rentang surat ini.</div>;
  }

  const levelBadgeCls = LEVEL_BADGE_COLORS[Math.min(Math.max(cfg.level - 1, 0), LEVEL_BADGE_COLORS.length - 1)];

  // ── Handler klik pill untuk LENGKAPI_AYAT ──────────────────────────────────
  const handlePickPill = (pillIdx: number, blankQ: QuranBlankQuestion) => {
    if (feedback || paused) return;
    if (slotPills.includes(pillIdx)) return;

    const targetSlot =
      slotPills[activeSlot] === null
        ? activeSlot
        : slotPills.findIndex((p) => p === null);
    if (targetSlot === -1) return;

    playSfx('tap');
    const updated = [...slotPills];
    updated[targetSlot] = pillIdx;
    setSlotPills(updated);

    // Pindahkan fokus ke slot kosong berikutnya
    const nextEmpty = updated.findIndex((p) => p === null);
    if (nextEmpty !== -1) setActiveSlot(nextEmpty);
    else setActiveSlot(blankQ.blankIndices.length - 1);
  };

  const handleSlotClick = (slotIdx: number) => {
    if (feedback || paused) return;
    if (slotPills[slotIdx] !== null) {
      playSfx('tap');
      const updated = [...slotPills];
      updated[slotIdx] = null;
      setSlotPills(updated);
      setActiveSlot(slotIdx);
    } else {
      setActiveSlot(slotIdx);
    }
  };

  const handleClearSlots = (blankQ: QuranBlankQuestion) => {
    if (feedback || paused) return;
    playSfx('tap');
    setSlotPills(Array(blankQ.blankIndices.length).fill(null));
    setActiveSlot(0);
  };

  const handleCheckBlanks = (blankQ: QuranBlankQuestion) => {
    if (feedback || paused) return;
    if (slotPills.some((p) => p === null)) return;
    const chosenWords = slotPills.map((pIdx) => blankQ.pills[pIdx!]);
    recordAnswer(chosenWords);
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-4 pb-6">
      {/* Bar Atas: Level, Progres, Skor & Beruntun */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className={cn('text-xs font-extrabold px-2.5 py-0.5 rounded-full border', levelBadgeCls)}>
              Level {cfg.level}
            </span>
            <span className="text-xs font-bold text-slate-500">
              {MODE_LABEL[cfg.mode]} · Soal {step + 1}/{questions.length}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            {streak >= 2 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                <Flame className="w-3.5 h-3.5" /> {streak}x
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">{score} poin</span>
          </div>
        </div>
        <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
            style={{ width: `${((step + (feedback ? 1 : 0)) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Konten Soal sesuai Mode */}
      {q.kind === 'BLANK' ? (
        <BlankView
          q={q}
          cfg={cfg}
          kids={kids}
          slotPills={slotPills}
          activeSlot={activeSlot}
          feedback={feedback}
          onPickPill={(pillIdx) => handlePickPill(pillIdx, q)}
          onSlotClick={handleSlotClick}
          onClear={() => handleClearSlots(q)}
          onCheck={() => handleCheckBlanks(q)}
        />
      ) : (
        <ChoiceView q={q} cfg={cfg} kids={kids} feedback={feedback} onPick={(idx) => recordAnswer(idx)} />
      )}

      {/* Banner Umpan Balik */}
      {feedback && (
        <div
          className={cn(
            'rounded-2xl border p-4 space-y-2.5 animate-in fade-in duration-200',
            feedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-rose-50 border-rose-200 text-rose-950'
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-extrabold text-sm">
              {feedback.ok ? (
                <>
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                    <Check className="w-4 h-4" />
                  </span>
                  MasyaAllah, tepat sekali!
                </>
              ) : (
                <>
                  <span className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center">
                    <X className="w-4 h-4" />
                  </span>
                  Belum tepat, yuk pelajari ayatnya:
                </>
              )}
            </div>
            <button
              type="button"
              onClick={next}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-extrabold text-white inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer',
                feedback.ok ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
              )}
            >
              {step + 1 < questions.length ? 'Lanjut' : 'Lihat Hasil'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {!feedback.ok && (
            <div className="bg-white/90 rounded-xl p-3 border border-rose-200/70 space-y-1">
              <p className="text-xs font-bold text-slate-600">
                {q.surahEmoji} Surat {q.surahName} · Ayat {q.mode === 'SAMBUNG_AYAT' ? q.ayatNum + 1 : q.ayatNum}
              </p>
              <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[2.1] text-slate-900 text-right">
                {q.answerAr}
              </p>
              <p className="text-xs italic text-slate-500">{q.answerLatin}</p>
              <p className="text-xs text-slate-600">{q.answerId}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BlankView({
  q,
  cfg,
  kids,
  slotPills,
  activeSlot,
  feedback,
  onPickPill,
  onSlotClick,
  onClear,
  onCheck,
}: {
  q: QuranBlankQuestion;
  cfg: QuranAyatConfig;
  kids: boolean;
  slotPills: (number | null)[];
  activeSlot: number;
  feedback: { ok: boolean; chosen: QuranAnswer } | null;
  onPickPill: (pillIdx: number) => void;
  onSlotClick: (slotIdx: number) => void;
  onClear: () => void;
  onCheck: () => void;
}) {
  const blankIndexToSlot = useMemo(() => {
    const map = new Map<number, number>();
    q.blankIndices.forEach((wordIdx, slotIdx) => map.set(wordIdx, slotIdx));
    return map;
  }, [q.blankIndices]);

  const allFilled = slotPills.length === q.blankIndices.length && slotPills.every((p) => p !== null);
  const usedPillSet = new Set(slotPills.filter((p): p is number => p !== null));

  return (
    <div className="space-y-4">
      {/* Kartu Ayat dengan Slot Kosong */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
            {q.surahEmoji} Surat {q.surahName} · Ayat {q.ayatNum}
          </span>
          <span className="text-xs font-bold text-slate-500">
            {q.blankIndices.length} kata hilang
          </span>
        </div>

        {/* Teks Ayat RTL dengan slot pill interaktif */}
        <div
          dir="rtl"
          lang="ar"
          className={cn(
            'flex flex-wrap items-center justify-center gap-x-2.5 gap-y-3 py-3 px-2 rounded-2xl bg-slate-50/80 border border-slate-100 leading-[2.3]',
            kids ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
          )}
        >
          {q.words.map((word, wordIdx) => {
            const slotIdx = blankIndexToSlot.get(wordIdx);
            if (slotIdx === undefined) {
              return (
                <span key={wordIdx} className="font-arabic text-slate-900 select-none">
                  {word}
                </span>
              );
            }
            const pillIdx = slotPills[slotIdx];
            const filledWord = pillIdx !== null && pillIdx !== undefined ? q.pills[pillIdx] : null;
            const isActive = !feedback && slotIdx === activeSlot;
            const slotCorrect = feedback ? filledWord === word : null;

            return (
              <button
                key={wordIdx}
                type="button"
                disabled={!!feedback}
                onClick={() => onSlotClick(slotIdx)}
                aria-label={filledWord ? `Hapus kata ${filledWord} dari slot ${slotIdx + 1}` : `Slot kosong ${slotIdx + 1}`}
                className={cn(
                  'inline-flex items-center justify-center min-w-[4.5rem] sm:min-w-[5.5rem] min-h-[2.8rem] px-3.5 py-1 rounded-full border-2 font-arabic transition cursor-pointer',
                  !filledWord && !feedback && 'border-dashed bg-white text-emerald-600/70',
                  !filledWord && isActive && 'border-emerald-500 ring-4 ring-emerald-100 bg-emerald-50/60',
                  !filledWord && !isActive && 'border-slate-300 hover:border-emerald-400',
                  filledWord && !feedback && 'border-emerald-600 bg-emerald-600 text-white shadow-xs hover:bg-emerald-700',
                  slotCorrect === true && 'border-emerald-600 bg-emerald-100 text-emerald-900',
                  slotCorrect === false && 'border-rose-500 bg-rose-100 text-rose-900'
                )}
              >
                {filledWord ?? (
                  <span dir="ltr" className="font-sans text-xs font-extrabold tracking-wide">
                    #{slotIdx + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bantuan Latin & Arti (level rendah) */}
        {(cfg.showLatin || cfg.showMeaning) && (
          <div className="space-y-1 text-center pt-1 border-t border-slate-100">
            {cfg.showLatin && <p className="text-xs sm:text-sm italic text-slate-500">{q.answerLatin}</p>}
            {cfg.showMeaning && <p className="text-xs sm:text-sm text-slate-600">{q.answerId}</p>}
          </div>
        )}
      </div>

      {/* Bank Pill Kata Arab */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <p className="text-xs font-bold text-slate-500 text-center">
          Ketuk pill kata di bawah untuk mengisi bagian kosong (ketuk slot untuk menghapus):
        </p>
        <div dir="rtl" lang="ar" className="flex flex-wrap items-center justify-center gap-2.5">
          {q.pills.map((pillWord, pillIdx) => {
            const used = usedPillSet.has(pillIdx);
            return (
              <button
                key={pillIdx}
                type="button"
                disabled={used || !!feedback}
                onClick={() => onPickPill(pillIdx)}
                className={cn(
                  'min-h-[48px] px-4 sm:px-5 py-2 rounded-full border-2 font-arabic transition shadow-xs',
                  kids ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl',
                  used
                    ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-40 scale-95 cursor-not-allowed'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-emerald-500 hover:bg-emerald-50 active:scale-95 cursor-pointer'
                )}
              >
                {pillWord}
              </button>
            );
          })}
        </div>

        {/* Tombol Ulangi & Cek Jawaban */}
        {!feedback && (
          <div className="flex items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClear}
              disabled={!usedPillSet.size}
              className="px-4 py-2.5 rounded-full border border-slate-200 bg-slate-50 text-slate-600 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ulangi
            </button>
            <button
              type="button"
              onClick={onCheck}
              disabled={!allFilled}
              className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-extrabold inline-flex items-center gap-1.5 shadow-xs cursor-pointer disabled:cursor-not-allowed transition"
            >
              <Check className="w-4 h-4" />
              Cek Jawaban
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ChoiceView({
  q,
  cfg,
  kids,
  feedback,
  onPick,
}: {
  q: QuranChoiceQuestion;
  cfg: QuranAyatConfig;
  kids: boolean;
  feedback: { ok: boolean; chosen: QuranAnswer } | null;
  onPick: (idx: number) => void;
}) {
  const promptTitle =
    q.mode === 'SAMBUNG_AYAT'
      ? 'Pilih lanjutan ayat berikutnya:'
      : q.mode === 'TEBAK_AYAT'
        ? cfg.guessTarget === 'SURAH_AYAT'
          ? 'Ayat ini terdapat di surat dan ayat berapa?'
          : 'Ayat ini berasal dari surat apa?'
        : 'Ketuk bunyi ayat yang tepat:';

  return (
    <div className="space-y-4">
      {/* Kartu Stimulus */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-3 text-center">
        {q.mode === 'SEBUT_AYAT' ? (
          <div className="space-y-2 py-2">
            <div className="text-4xl">{q.surahEmoji}</div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Sebutkan Bunyi Ayat</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Surat {q.surahName}</h2>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 font-extrabold text-sm">
              Ayat ke-{q.ayatNum}
              <span className="text-emerald-700/70 font-semibold text-xs">dari {q.totalAyat} ayat</span>
            </div>
            {q.promptId && <p className="text-xs sm:text-sm text-slate-500 pt-2 max-w-md mx-auto">Artinya: “{q.promptId}”</p>}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {q.mode === 'SAMBUNG_AYAT' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
                  {cfg.showSurahHint ? `${q.surahEmoji} Surat ${q.surahName} · ` : ''}Ayat {q.ayatNum} → Ayat {q.ayatNum + 1}
                </span>
              )}
              {q.mode === 'TEBAK_AYAT' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-extrabold">
                  🔍 Tebak {cfg.guessTarget === 'SURAH_AYAT' ? 'Surat & Ayat' : 'Nama Surat'}
                </span>
              )}
            </div>
            <p
              dir="rtl"
              lang="ar"
              className={cn(
                'font-arabic text-slate-900 leading-[2.3] py-2',
                kids ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
              )}
            >
              {q.promptAr}
            </p>
            {(q.promptLatin || q.promptId) && (
              <div className="space-y-1 pt-2 border-t border-slate-100">
                {q.promptLatin && <p className="text-xs sm:text-sm italic text-slate-500">{q.promptLatin}</p>}
                {q.promptId && <p className="text-xs sm:text-sm text-slate-600">{q.promptId}</p>}
              </div>
            )}
          </>
        )}
      </div>

      {/* Daftar Pill Pilihan */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold text-slate-500 text-center">{promptTitle}</p>
        <div
          className={cn(
            'grid gap-2.5',
            q.mode === 'TEBAK_AYAT' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
          )}
        >
          {q.options.map((opt, idx) => {
            const isChosen = feedback?.chosen === idx;
            const isCorrect = idx === q.correctIndex;
            const stateCls = !feedback
              ? 'border-slate-200 bg-white hover:border-emerald-500 hover:bg-emerald-50/70 active:scale-[0.99] cursor-pointer'
              : isCorrect
                ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200'
                : isChosen
                  ? 'border-rose-400 bg-rose-50 text-rose-950'
                  : 'border-slate-200 bg-white/60 opacity-50';

            return (
              <button
                key={idx}
                type="button"
                disabled={!!feedback}
                onClick={() => onPick(idx)}
                className={cn(
                  'w-full rounded-2xl border-2 px-5 py-3.5 transition text-left shadow-xs flex flex-col gap-1',
                  opt.arabic ? 'items-end' : 'items-center text-center',
                  stateCls
                )}
              >
                {opt.arabic ? (
                  <span
                    dir="rtl"
                    lang="ar"
                    className={cn('font-arabic leading-[2.1] text-slate-900 w-full text-right', kids ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl')}
                  >
                    {opt.label}
                  </span>
                ) : (
                  <span className="text-base sm:text-lg font-extrabold text-slate-900">{opt.label}</span>
                )}
                {opt.sub && (
                  <span className={cn('text-xs text-slate-500', opt.arabic && 'w-full text-right italic')}>
                    {opt.sub}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
