// Soal uraian (ESSAY): jawaban peserta & pencocokan jawaban akhir.
// Modul murni (tanpa akses database) — dipakai server (penilaian) dan browser (form ujian).
//
// Peserta menulis "Diketahui", "Ditanya", langkah "Jawab", dan satu "Jawaban akhir".
// Server menilai jawaban akhir terhadap daftar bentuk jawaban yang diterima (`EssayAnswerKey.accepted`);
// langkah pengerjaan disimpan apa adanya untuk ditinjau di halaman pembahasan.

export interface EssayAnswer {
  known: string; // Diketahui
  asked: string; // Ditanya
  work: string; // Jawab / langkah penyelesaian
  final: string; // Jawaban akhir (yang dinilai)
}

/** Kunci soal uraian. HARAM dikirim ke browser selama attempt berjalan. */
export interface EssayAnswerKey {
  /** Bentuk jawaban akhir yang diterima, mis. ["7,25", "29/4"]. Angka dicocokkan berdasarkan nilainya. */
  accepted: string[];
  /** Satuan yang boleh ikut ditulis peserta, mis. "tahun" atau "°" (hanya untuk tampilan & toleransi). */
  unit?: string | null;
}

export const ESSAY_FIELD_MAX = 2000;
export const ESSAY_FINAL_MAX = 200;

export const EMPTY_ESSAY: EssayAnswer = { known: '', asked: '', work: '', final: '' };

/** Rapikan jawaban kiriman klien: hanya string, dipangkas, dibatasi panjangnya. */
export function sanitizeEssayAnswer(raw: unknown): EssayAnswer {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const s = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r\n/g, '\n').slice(0, max) : '');
  return {
    known: s(o.known, ESSAY_FIELD_MAX),
    asked: s(o.asked, ESSAY_FIELD_MAX),
    work: s(o.work, ESSAY_FIELD_MAX),
    final: s(o.final, ESSAY_FINAL_MAX),
  };
}

export function parseEssayAnswer(raw: string | null | undefined): EssayAnswer | null {
  if (!raw) return null;
  try {
    return sanitizeEssayAnswer(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function parseEssayKey(raw: string | null | undefined): EssayAnswerKey | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as Record<string, unknown>;
    const accepted = Array.isArray(o.accepted)
      ? o.accepted.filter((x): x is string => typeof x === 'string' && x.trim() !== '').map((x) => x.trim())
      : [];
    if (accepted.length === 0) return null;
    return { accepted, unit: typeof o.unit === 'string' && o.unit.trim() ? o.unit.trim() : null };
  } catch {
    return null;
  }
}

/** Kosong = keempat kolom tidak diisi (dihitung "tidak dijawab"). */
export function isEssayEmpty(a: EssayAnswer | null | undefined): boolean {
  return !a || [a.known, a.asked, a.work, a.final].every((v) => v.trim() === '');
}

// ─── Pencocokan jawaban akhir ────────────────────────────────────────────────

/** Bersihkan notasi LaTeX/tipografi yang umum agar "$102{,}5^\circ$" ≈ "102,5°". */
function stripNotation(s: string): string {
  return s
    .toLowerCase()
    .replace(/\\(?:d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1)/($2)')
    .replace(/\^\s*\{?\s*(?:\\circ|\\degree|°)\s*\}?/g, '°')
    .replace(/\\circ|\\degree/g, '°')
    .replace(/\\(?:text|mathrm)\s*\{([^{}]*)\}/g, '$1')
    .replace(/\{,\}/g, ',')
    .replace(/\\[,;!: ]/g, ' ')
    .replace(/[${}]/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/×/g, 'x')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Bilangan format Indonesia/umum: "1.234,5", "7,25", "7.25", "22.500". */
function parsePlainNumber(s: string): number | null {
  const t = s.replace(/\s/g, '');
  if (!/^-?[\d.,]+$/.test(t) || !/\d/.test(t)) return null;
  let norm: string;
  if (t.includes('.') && t.includes(',')) {
    norm = t.replace(/\./g, '').replace(',', '.'); // titik = ribuan, koma = desimal
  } else if (t.includes(',')) {
    if ((t.match(/,/g) || []).length > 1) return null;
    norm = t.replace(',', '.');
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) {
    norm = t.replace(/\./g, ''); // "22.500" → 22500
  } else {
    if ((t.match(/\./g) || []).length > 1) return null;
    norm = t;
  }
  const n = Number(norm);
  return Number.isFinite(n) ? n : null;
}

/** Nilai numerik: bilangan, pecahan "13/2", "(13)/(2)", campuran "6 1/2". */
function parseNumeric(s: string): number | null {
  const t = s.replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
  const mixed = t.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const [w, n, d] = [Number(mixed[1]), Number(mixed[2]), Number(mixed[3])];
    if (d === 0) return null;
    return w < 0 ? w - n / d : w + n / d;
  }
  const frac = t.match(/^(-?[\d.,]+)\s*\/\s*(-?[\d.,]+)$/);
  if (frac) {
    const n = parsePlainNumber(frac[1]);
    const d = parsePlainNumber(frac[2]);
    return n === null || d === null || d === 0 ? null : n / d;
  }
  return parsePlainNumber(t);
}

/**
 * Ambil nilai angka dari jawaban yang boleh diawali "Rp"/"x =" dan diakhiri satuan
 * ("tahun", "°", "%", "cm", "buah" …). Satuan tidak boleh berisi angka lagi.
 */
function extractNumber(s: string): number | null {
  let t = stripNotation(s);
  t = t.replace(/^(?:[a-z]\s*=\s*|rp\.?\s*|pukul\s+|jam\s+)/, '');
  t = t.replace(/^(\d{1,2}):(\d{2})\b/, '$1.$2'); // waktu "10:00" = "10.00"
  const m = t.match(/^(-?[\d.,]+(?:\s+\d+\s*\/\s*\d+|\s*\/\s*-?[\d.,]+)?|\(\s*-?[\d.,]+\s*\)\s*\/\s*\(\s*-?[\d.,]+\s*\))\s*(.*)$/);
  if (!m) return null;
  const rest = m[2].replace(/^,?-$/, '').trim(); // "Rp22.500,-"
  if (rest && !/^[a-z°%²³\s.]+$/i.test(rest)) return null;
  return parseNumeric(m[1]);
}

/** Bentuk teks: tanpa spasi/tanda baca pemisah, huruf kecil. "A, C, B" = "a<c<b" = "ACB". */
function normalizeText(s: string): string {
  return stripNotation(s).replace(/[\s,;.<>\-–—/|&]+|\bdan\b/g, '');
}

/** Apakah jawaban akhir peserta cocok dengan salah satu bentuk kunci. */
export function isEssayFinalCorrect(final: string, key: EssayAnswerKey | null | undefined): boolean {
  if (!key || key.accepted.length === 0) return false;
  const answer = final.trim();
  if (!answer) return false;
  const studentNum = extractNumber(answer);
  for (const accepted of key.accepted) {
    const keyNum = extractNumber(accepted);
    if (keyNum !== null) {
      if (studentNum !== null && Math.abs(studentNum - keyNum) < 1e-9 * Math.max(1, Math.abs(keyNum))) return true;
      continue;
    }
    if (normalizeText(answer) === normalizeText(accepted)) return true;
  }
  return false;
}
