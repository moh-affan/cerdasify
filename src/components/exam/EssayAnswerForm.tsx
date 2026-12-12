'use client';

import React from 'react';
import { ESSAY_FIELD_MAX, ESSAY_FINAL_MAX, type EssayAnswer } from '@/lib/essay';

interface EssayAnswerFormProps {
  value: EssayAnswer;
  onChange: (field: keyof EssayAnswer, value: string) => void;
  disabled?: boolean;
}

const STEPS: { field: Exclude<keyof EssayAnswer, 'final'>; title: string; hint: string; rows: number; tone: string }[] = [
  {
    field: 'known',
    title: 'Diketahui',
    hint: 'Tulis informasi penting dari soal. Contoh: Ani punya 5 apel, Budi punya 3 apel lebih banyak.',
    rows: 3,
    tone: 'border-sky-200 bg-sky-50/60 focus-within:border-sky-400',
  },
  {
    field: 'asked',
    title: 'Ditanya',
    hint: 'Apa yang harus dicari? Contoh: berapa apel milik Budi?',
    rows: 2,
    tone: 'border-amber-200 bg-amber-50/60 focus-within:border-amber-400',
  },
  {
    field: 'work',
    title: 'Jawab',
    hint: 'Tulis langkah hitunganmu satu per satu.',
    rows: 6,
    tone: 'border-violet-200 bg-violet-50/50 focus-within:border-violet-400',
  },
];

/** Lembar jawab soal uraian: Diketahui → Ditanya → Jawab → Jawaban akhir (yang dinilai). */
export function EssayAnswerForm({ value, onChange, disabled }: EssayAnswerFormProps) {
  return (
    <div className="space-y-3">
      {STEPS.map((s, i) => (
        <label key={s.field} className={`block rounded-2xl border p-3 sm:p-4 transition ${s.tone}`}>
          <span className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-xs flex items-center justify-center">
              {i + 1}
            </span>
            {s.title}
          </span>
          <span className="block text-[11px] text-slate-500 mt-0.5 mb-2">{s.hint}</span>
          <textarea
            rows={s.rows}
            value={value[s.field]}
            maxLength={ESSAY_FIELD_MAX}
            disabled={disabled}
            onChange={(e) => onChange(s.field, e.target.value)}
            className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm sm:text-base text-slate-900 leading-relaxed focus:outline-hidden focus:border-indigo-400 resize-y disabled:opacity-60"
          />
        </label>
      ))}

      <label className="block rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-3 sm:p-4 focus-within:border-emerald-500 transition">
        <span className="flex items-center gap-2 text-sm font-bold text-emerald-900">
          <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white text-xs flex items-center justify-center">✓</span>
          Jawaban Akhir
        </span>
        <span className="block text-[11px] text-emerald-800/80 mt-0.5 mb-2">
          Tulis hasil akhirnya saja, misalnya <strong>25</strong>, <strong>7,25</strong>, atau <strong>A, C, B</strong>. Bagian
          inilah yang dinilai.
        </span>
        <input
          type="text"
          value={value.final}
          maxLength={ESSAY_FINAL_MAX}
          disabled={disabled}
          onChange={(e) => onChange('final', e.target.value)}
          autoComplete="off"
          className="w-full px-3 py-2.5 bg-white border border-emerald-200 rounded-xl text-base font-semibold text-slate-900 focus:outline-hidden focus:border-emerald-500 disabled:opacity-60"
        />
        {value.final.trim() === '' && [value.known, value.asked, value.work].some((v) => v.trim() !== '') && (
          <span className="block text-[11px] font-semibold text-rose-600 mt-1.5">
            Jangan lupa isi Jawaban Akhir agar jawabanmu bisa dinilai.
          </span>
        )}
      </label>
    </div>
  );
}
