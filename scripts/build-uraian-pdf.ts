/**
 * Lembar kerja soal uraian (A5) dari bank soal: npm run pdf:uraian [-- <packageId> <berkas.pdf>]
 *
 * Isi diambil langsung dari src/db/seed-data/question-bank/ (sumber kebenaran), jadi PDF selalu sama
 * dengan paket di aplikasi. Setiap soal satu halaman dengan kolom "Diketahui", "Ditanya", "Jawab",
 * dan "Jawaban akhir"; di bagian akhir ada kunci & pembahasan untuk orang tua/guru.
 * Rumus dirender KaTeX di server lalu dicetak ke PDF dengan Google Chrome headless.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import katex from 'katex';
import type { BankPackage, BankQuestion } from '../src/db/export_question_bank';

const ROOT = path.join(__dirname, '..');
const BANK = path.join(ROOT, 'src/db/seed-data/question-bank');
const packageId = process.argv[2] || 'pkg_uraian_gfn_mtk_l1_01';

/** Teks sampul per paket; paket lain memakai judul paket dari bank soal. */
interface Preset { title: string; sub: string; label: string; file: string; source?: string }
const PRESETS: Record<string, Preset> = {
  pkg_uraian_kmsi25_gf_l1_isian: {
    title: 'Isian Singkat<br>Grand Final KMSI 2025', sub: 'Matematika Level 1 (Kelas 1–2 SD) · Format Diketahui–Ditanya–Jawab',
    label: 'Isian GF KMSI 2025 · Level 1', file: 'Lembar_Isian_Singkat_Grand_Final_KMSI_2025_Matematika_Level_1_A5.pdf',
    source: 'Kelima soal ini adalah bagian <strong>Isian Singkat</strong> naskah asli Grand Final Nasional KMSI 2025 Matematika Level 1, ditulis ulang dalam format uraian.',
  },
};
/** Paket Uraian GF Level 1 bernomor (pkg_uraian_gfn_mtk_l1_NN); Paket 03 dst. dikonversi dari soal PG. */
const CONVERTED_FROM: Record<string, string> = {
  '03': 'Grand Final KMSI 2024–2025', '04': 'Grand Final JSO 2026', '05': 'Grand Final JSO 2025–2026',
};
function gfnPreset(id: string): Preset | undefined {
  const no = /^pkg_uraian_gfn_mtk_l1_(\d{2})$/.exec(id)?.[1];
  if (!no) return undefined;
  const from = CONVERTED_FROM[no];
  return {
    title: 'Latihan Soal Uraian<br>Grand Final Nasional', sub: `Matematika Level 1 (Kelas 1–2 SD) · Paket ${no}`,
    label: no === '01' ? 'Uraian GF · Level 1' : `Uraian GF · Level 1 · P${no}`,
    file: `Lembar_Uraian_Grand_Final_Matematika_Level_1_Paket_${no}_A5.pdf`,
    source: from ? `Soal-soal paket ini dikonversi dari soal <strong>pilihan ganda</strong> naskah ${from} Matematika Level 1 menjadi soal uraian tanpa pilihan jawaban.` : undefined,
  };
}
const preset: Preset = PRESETS[packageId] ?? gfnPreset(packageId) ?? { title: '', sub: '', label: 'Soal Uraian', file: `Lembar_Uraian_${packageId}_A5.pdf` };
const outFile = path.resolve(ROOT, process.argv[3] || path.join('data', preset.file));

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pkg = (JSON.parse(fs.readFileSync(path.join(BANK, 'packages.json'), 'utf8')) as BankPackage[]).find((p) => p.id === packageId);
if (!pkg) throw new Error(`Paket ${packageId} tidak ditemukan di bank soal`);
if (!preset.title) preset.title = esc(pkg.title);
const allQuestions = new Map<string, BankQuestion>();
for (const f of fs.readdirSync(path.join(BANK, 'questions'))) {
  for (const q of JSON.parse(fs.readFileSync(path.join(BANK, 'questions', f), 'utf8')) as BankQuestion[]) allQuestions.set(q.id, q);
}
const questions = pkg.questions.map((id) => {
  const q = allQuestions.get(id);
  if (!q) throw new Error(`Soal ${id} tidak ada`);
  if (q.type !== 'ESSAY' || !q.answerKey) throw new Error(`Soal ${id} bukan soal uraian`);
  return q;
});

// ─── Markdown + KaTeX mini (cukup untuk isi bank soal: paragraf, daftar, tebal/miring, rumus) ─────────
const tex = (src: string, displayMode: boolean) =>
  katex.renderToString(src, { throwOnError: false, errorColor: '#ef4444', displayMode, output: 'html' });

function inline(text: string): string {
  const math: string[] = [];
  const withSlots = text.replace(/\$([^$]+)\$/g, (_, m: string) => {
    math.push(tex(m, false));
    return `\u0000${math.length - 1}\u0000`;
  });
  return esc(withSlots)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\u0000(\d+)\u0000/g, (_, i: string) => math[Number(i)]);
}

function markdown(src: string): string {
  const out: string[] = [];
  // blok $$...$$ dipisah dulu agar baris kosong di dalamnya tidak memecah paragraf
  for (const part of src.split(/(\$\$[\s\S]*?\$\$)/)) {
    if (part.startsWith('$$')) {
      out.push(`<div class="display">${tex(part.slice(2, -2).trim(), true)}</div>`);
      continue;
    }
    for (const block of part.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)) {
      const lines = block.split('\n');
      if (lines.every((l) => l.startsWith('- '))) {
        out.push(`<ul>${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`);
      } else {
        out.push(`<p>${lines.map(inline).join('<br>')}</p>`);
      }
    }
  }
  return out.join('\n');
}

const stars = (d: string) => ({ EASY: '★☆☆☆', MEDIUM: '★★☆☆', HARD: '★★★☆', HOTS: '★★★★' })[d] ?? '';
/** Gambar soal dari public/uploads, disematkan sebagai file:// agar ikut tercetak. */
function figure(url: string | null | undefined): string {
  if (!url) return '';
  const file = path.join(ROOT, 'public', url.replace(/^\//, ''));
  if (!fs.existsSync(file)) throw new Error(`Gambar ${url} tidak ditemukan`);
  return `<div class="figure"><img src="file://${file}" alt=""></div>`;
}
const finalKey = (q: BankQuestion) => inline(q.answerKey!.accepted[0]) + (q.answerKey!.unit ? ` ${esc(q.answerKey!.unit)}` : '');

// ─── Halaman ───────────────────────────────────────────────────────────────
const cover = `
<section class="page cover">
  <div class="brand">Cerdasify · Lembar Latihan</div>
  <h1>${preset.title}</h1>
  <div class="sub">${preset.sub}</div>
  ${preset.source ? `<div class="source">${preset.source}</div>` : ''}
  <table class="identity">
    <tr><td>Nama</td><td class="blank"></td></tr>
    <tr><td>Kelas</td><td class="blank"></td></tr>
    <tr><td>Sekolah</td><td class="blank"></td></tr>
    <tr><td>Tanggal</td><td class="blank"></td></tr>
  </table>
  <div class="rules">
    <h2>Petunjuk Mengerjakan</h2>
    <ol>
      <li>Ada <strong>${questions.length} soal uraian</strong>. Waktu yang disarankan ${pkg.durationMinutes} menit.</li>
      <li>Baca soal pelan-pelan, lalu isi kolom <strong>Diketahui</strong> (informasi dari soal) dan <strong>Ditanya</strong> (apa yang dicari).</li>
      <li>Tulis langkah hitunganmu di kolom <strong>Jawab</strong>. Langkah yang rapi membantu kamu menemukan kesalahan.</li>
      <li>Tulis hasilnya di kotak <strong>Jawaban akhir</strong>, lengkap dengan satuannya (misalnya tahun, buku, derajat).</li>
      <li>Bintang ★ menunjukkan tingkat kesulitan. Kerjakan yang mudah dulu bila waktunya terbatas.</li>
      <li>Kunci dan pembahasan ada di halaman belakang. Periksa setelah selesai mengerjakan, ya!</li>
    </ol>
  </div>
  <div class="motto">Jujur itu juara! Kerjakan sendiri, lalu cocokkan dengan pembahasan.</div>
</section>`;

const pages = questions
  .map(
    (q, i) => `
<section class="page soal">
  <header><span class="no">${i + 1}</span><span class="stars" title="Tingkat kesulitan">${stars(q.difficulty)}</span><span class="pk">${preset.label}</span></header>
  <div class="question">${markdown(q.content)}${figure(q.imageUrl)}</div>
  <div class="box known"><div class="label">Diketahui</div><div class="lines l3"></div></div>
  <div class="box asked"><div class="label">Ditanya</div><div class="lines l2"></div></div>
  <div class="box work"><div class="label">Jawab</div><div class="lines grow"></div></div>
  <div class="final"><span class="label">Jawaban akhir:</span><span class="answer-line"></span></div>
</section>`
  )
  .join('\n');

const keyTable = `
<section class="page key-summary">
  <h2>Kunci Jawaban Akhir</h2>
  <table class="keys">
    ${questions.map((q, i) => `<tr><td class="n">${i + 1}</td><td>${finalKey(q)}</td></tr>`).join('')}
  </table>
  <p class="note">Penilaian: jawaban akhir benar +4, salah −1, kosong 0 (aturan babak Grand Final). Bila jawaban akhir salah,
  lihat kolom Diketahui–Ditanya–Jawab untuk menemukan langkah yang keliru.</p>
</section>`;

const explanations = `
<section class="explanations">
  <h2>Pembahasan</h2>
  ${questions
    .map(
      (q, i) => `
  <article>
    <h3><span class="no">${i + 1}</span> Nomor ${i + 1} — Jawaban akhir: ${finalKey(q)}</h3>
    ${markdown(q.explanation ?? '')}
  </article>`
    )
    .join('\n')}
</section>`;

const katexCss = fs.readFileSync(path.join(ROOT, 'node_modules/katex/dist/katex.min.css'), 'utf8').replace(
  /url\(fonts\//g,
  `url(file://${path.join(ROOT, 'node_modules/katex/dist/fonts')}/`
);

const html = `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><title>${esc(pkg.title)}</title>
<style>
${katexCss}
@page { size: A5; margin: 10mm 10mm 12mm; @bottom-center { content: counter(page); font: 8pt 'Noto Sans', sans-serif; color: #94a3b8; } }
@page :first { @bottom-center { content: none; } }
* { box-sizing: border-box; }
html, body { margin: 0; }
body { font-family: 'Noto Sans', 'DejaVu Sans', sans-serif; font-size: 10.5pt; color: #0f172a; line-height: 1.45; }
.katex { font-size: 1.05em; }
.page { height: 188mm; break-after: page; display: flex; flex-direction: column; }
p { margin: 0 0 2mm; }
ul { margin: 0 0 2mm; padding-left: 5mm; }
.display { margin: 1.5mm 0; text-align: center; }
.figure { text-align: center; margin: 1mm 0; } .figure img { max-height: 42mm; max-width: 70%; }
.cover .source { font-size: 8.5pt; color: #334155; background: #fef3c7; border-radius: 2mm; padding: 2mm 3mm; }

.cover { justify-content: flex-start; gap: 4mm; }
.cover .brand { font-size: 8pt; letter-spacing: .12em; text-transform: uppercase; color: #4f46e5; font-weight: 700; }
.cover h1 { font-size: 20pt; line-height: 1.15; margin: 2mm 0 0; color: #1e1b4b; }
.cover .sub { font-size: 10pt; color: #475569; font-weight: 600; }
.identity { width: 100%; border-collapse: collapse; margin-top: 2mm; }
.identity td { padding: 2.2mm 0 1mm; font-size: 10pt; }
.identity td:first-child { width: 22mm; font-weight: 600; color: #334155; }
.identity .blank { border-bottom: 0.3mm dotted #64748b; }
.rules { border: 0.35mm solid #c7d2fe; background: #eef2ff; border-radius: 3mm; padding: 3mm 4mm; }
.rules h2 { font-size: 10.5pt; margin: 0 0 1.5mm; color: #3730a3; }
.rules ol { margin: 0; padding-left: 5mm; font-size: 9pt; }
.rules li { margin-bottom: 1mm; }
.motto { margin-top: auto; text-align: center; font-size: 9pt; font-weight: 700; color: #b45309; }

.soal header { display: flex; align-items: center; gap: 2.5mm; margin-bottom: 2mm; }
.soal .no { width: 8mm; height: 8mm; border-radius: 2mm; background: #4f46e5; color: #fff; font-weight: 800;
  display: inline-flex; align-items: center; justify-content: center; font-size: 11pt; }
.soal .stars { color: #f59e0b; font-size: 10pt; letter-spacing: .05em; }
.soal .pk { margin-left: auto; font-size: 7.5pt; color: #94a3b8; text-transform: uppercase; letter-spacing: .08em; }
.question { font-size: 10.5pt; margin-bottom: 2.5mm; }
.box { border: 0.35mm solid #cbd5e1; border-radius: 2.5mm; padding: 1.5mm 3mm 1mm; margin-bottom: 2mm; }
.box .label { font-size: 8.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; }
.known { border-color: #7dd3fc; } .known .label { color: #0369a1; }
.asked { border-color: #fcd34d; } .asked .label { color: #b45309; }
.work { border-color: #c4b5fd; flex: 1; display: flex; flex-direction: column; } .work .label { color: #6d28d9; }
.lines { background: repeating-linear-gradient(to bottom, transparent 0, transparent 6.7mm, #e2e8f0 6.7mm, #e2e8f0 7mm); }
.lines.l3 { height: 21mm; } .lines.l2 { height: 14mm; } .lines.grow { flex: 1; min-height: 28mm; }
.final { display: flex; align-items: center; gap: 2mm; border: 0.5mm solid #10b981; background: #ecfdf5; border-radius: 2.5mm; padding: 2.5mm 3mm; }
.final .label { font-weight: 800; color: #047857; font-size: 9.5pt; white-space: nowrap; }
.final .answer-line { flex: 1; border-bottom: 0.3mm dotted #047857; height: 5mm; }

.key-summary h2, .explanations h2 { font-size: 13pt; color: #1e1b4b; margin: 0 0 3mm; }
.keys { width: 100%; border-collapse: collapse; font-size: 10pt; }
.keys td { border-bottom: 0.25mm solid #e2e8f0; padding: 1.3mm 2mm; }
.keys td.n { width: 10mm; font-weight: 800; color: #4f46e5; }
.note { margin-top: 4mm; font-size: 8.5pt; color: #475569; }
.explanations { font-size: 9pt; }
.explanations article { break-inside: avoid; border-left: 0.8mm solid #c7d2fe; padding: 0 0 0 3mm; margin-bottom: 4mm; }
.explanations h3 { font-size: 9.5pt; margin: 0 0 1.5mm; color: #3730a3; }
.explanations h3 .no { display: inline-block; min-width: 6mm; font-weight: 800; }
</style></head>
<body>
${cover}
${pages}
${keyTable}
${explanations}
</body></html>`;

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uraian-pdf-'));
const htmlFile = path.join(tmpDir, 'lembar.html');
fs.writeFileSync(htmlFile, html);
fs.mkdirSync(path.dirname(outFile), { recursive: true });
const chrome = process.env.CHROME_BIN || 'google-chrome';
execFileSync(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  '--allow-file-access-from-files',
  `--print-to-pdf=${outFile}`,
  `file://${htmlFile}`,
], { stdio: 'ignore' });
if (process.env.KEEP_HTML) console.log('HTML:', htmlFile);
else fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`PDF A5 dibuat: ${path.relative(ROOT, outFile)} (${questions.length} soal)`);
