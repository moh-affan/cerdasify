'use client';

import React from 'react';

interface EssayKeyEditorProps {
  /** Bentuk jawaban akhir yang diterima, satu per baris */
  acceptedText: string;
  unit: string;
  onAcceptedChange: (v: string) => void;
  onUnitChange: (v: string) => void;
}

/** Editor kunci soal uraian (ESSAY) di Bank Soal admin. */
export function EssayKeyEditor({ acceptedText, unit, onAcceptedChange, onUnitChange }: EssayKeyEditorProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
      <div>
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Kunci Jawaban Akhir (Soal Uraian)</h3>
        <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
          Peserta mengisi Diketahui, Ditanya, Jawab, dan Jawaban Akhir. Hanya Jawaban Akhir yang dinilai otomatis. Angka
          dicocokkan berdasarkan nilainya (7,25 = 7.25 = 29/4 = 7 1/4; &quot;397 tahun&quot; = 397), teks dicocokkan tanpa
          spasi/koma (&quot;A, C, B&quot; = &quot;ACB&quot;). Tulis satu bentuk jawaban per baris.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-4">
        <label className="block">
          <span className="block text-xs font-bold text-slate-700 mb-1.5">Bentuk jawaban yang diterima</span>
          <textarea
            rows={3}
            value={acceptedText}
            onChange={(e) => onAcceptedChange(e.target.value)}
            placeholder={'7,25\n29/4'}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 font-mono focus:outline-hidden focus:border-indigo-500"
            required
          />
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-slate-700 mb-1.5">Satuan (opsional)</span>
          <input
            type="text"
            value={unit}
            onChange={(e) => onUnitChange(e.target.value)}
            placeholder="tahun, cm, °"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-hidden focus:border-indigo-500"
          />
          <span className="block text-[11px] text-slate-400 mt-1">Ditampilkan di samping kunci pada halaman pembahasan.</span>
        </label>
      </div>
    </div>
  );
}
