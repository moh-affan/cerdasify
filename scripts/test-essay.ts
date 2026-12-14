/**
 * Uji soal uraian (tanpa database): npm run test:essay
 * - pencocokan jawaban akhir (angka format Indonesia, pecahan, satuan, teks urutan)
 * - penilaian ESSAY di calculateScore (kosong / benar / salah, langkah tanpa jawaban akhir)
 * - setiap soal ESSAY di bank soal punya kunci yang konsisten dan tanpa opsi
 */
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { EMPTY_ESSAY, isEssayEmpty, isEssayFinalCorrect, sanitizeEssayAnswer, type EssayAnswerKey } from '../src/lib/essay';
import { calculateScore } from '../src/lib/scoring';

const key = (...accepted: string[]): EssayAnswerKey => ({ accepted });

// 1. Pencocokan jawaban akhir
const cases: [string, EssayAnswerKey, boolean][] = [
  ['7,25', key('7,25'), true],
  ['7.25', key('7,25'), true],
  ['29/4', key('7,25'), true],
  ['7 1/4', key('7,25'), true],
  ['$\\frac{29}{4}$', key('7,25'), true],
  ['7,2', key('7,25'), false],
  ['102,5°', key('$102{,}5^\\circ$'), true],
  ['102.5 derajat', key('102,5'), true],
  ['A, C, B', key('A, C, B'), true],
  ['a < c < b', key('A, C, B'), true],
  ['ACB', key('A, C, B'), true],
  ['A, B, C', key('A, C, B'), false],
  ['Rp22.500,00', key('22500'), true],
  ['Rp 22.500,-', key('22500'), true],
  ['22.500', key('22500'), true],
  ['2250', key('22500'), false],
  ['397 tahun', key('397'), true],
  ['32%', key('32'), true],
  ['10 mobil 15 motor', key('15'), false],
  ['', key('15'), false],
  ['O', key('O'), true],
  ['0', key('O'), false],
  ['1234.324 dam', key('1234,324'), true],
  ['x = 8', key('8'), true],
  ['pukul 10.00', key('10.00'), true],
  ['Pukul 10:00', key('10.00'), true],
  ['10.30', key('10.00'), false],
  ['Sabtu', key('Sabtu'), true],
];
for (const [answer, k, expected] of cases) {
  assert.equal(isEssayFinalCorrect(answer, k), expected, `"${answer}" vs ${JSON.stringify(k.accepted)}`);
}

// 2. Sanitasi & kosong
assert.equal(isEssayEmpty(null), true);
assert.equal(isEssayEmpty({ ...EMPTY_ESSAY, known: '   ' }), true);
assert.equal(isEssayEmpty({ ...EMPTY_ESSAY, work: '2 + 2' }), false);
assert.deepEqual(sanitizeEssayAnswer({ known: 5, final: 'x'.repeat(500) }).final.length, 200);
assert.equal(sanitizeEssayAnswer('bukan objek').known, '');

// 3. Penilaian di calculateScore
const essayQ = (id: string, accepted: string) => ({ questionId: id, type: 'ESSAY' as const, essayKey: key(accepted), options: [] });
const result = calculateScore(
  [essayQ('q1', '397'), essayQ('q2', '4'), essayQ('q3', '5'), essayQ('q4', '10')],
  [
    { questionId: 'q1', selectedOptionIds: [], essay: { ...EMPTY_ESSAY, final: '397 tahun' }, isDoubtful: false },
    { questionId: 'q2', selectedOptionIds: [], essay: { ...EMPTY_ESSAY, final: '8' }, isDoubtful: false },
    // langkah ditulis tetapi jawaban akhir kosong → dihitung dijawab & salah
    { questionId: 'q3', selectedOptionIds: [], essay: { ...EMPTY_ESSAY, work: '18 - 13 = 5' }, isDoubtful: false },
  ],
  { correctScore: 4, wrongScore: -1, emptyScore: 0 }
);
assert.equal(result.correctCount, 1);
assert.equal(result.wrongCount, 2);
assert.equal(result.emptyCount, 1);
assert.equal(result.totalScore, 4 - 1 - 1 + 0);
assert.equal(result.maxPossibleScore, 16);
assert.deepEqual(
  result.scoreBreakdown.answersGraded.map((g) => g.isAnswered),
  [true, true, true, false]
);

// 3b. Penilaian campuran PG (+3/-1/-1) & Isian Singkat (+5/-2/-2) seperti Grand Final KMSI 2026
const pgQ = (id: string) => ({
  questionId: id,
  type: 'SINGLE_CHOICE' as const,
  options: [
    { id: `${id}_a`, label: 'A', isCorrect: true, scoreValue: 3 },
    { id: `${id}_b`, label: 'B', isCorrect: false, scoreValue: 0 },
  ],
});
const mixed = calculateScore(
  [pgQ('p1'), pgQ('p2'), pgQ('p3'), essayQ('e1', '380'), essayQ('e2', '9'), essayQ('e3', 'Sabtu')],
  [
    { questionId: 'p1', selectedOptionIds: ['p1_a'], isDoubtful: false }, // +3
    { questionId: 'p2', selectedOptionIds: ['p2_b'], isDoubtful: false }, // -1
    // p3 kosong → -1
    { questionId: 'e1', selectedOptionIds: [], essay: { ...EMPTY_ESSAY, final: '380' }, isDoubtful: false }, // +5
    { questionId: 'e2', selectedOptionIds: [], essay: { ...EMPTY_ESSAY, final: '10' }, isDoubtful: false }, // -2
    // e3 kosong → -2
  ],
  { correctScore: 3, wrongScore: -1, emptyScore: -1, essayCorrectScore: 5, essayWrongScore: -2, essayEmptyScore: -2, passingScore: 69 }
);
assert.equal(mixed.totalScore, 3 - 1 - 1 + 5 - 2 - 2);
assert.equal(mixed.maxPossibleScore, 3 * 3 + 3 * 5);
assert.equal(mixed.correctCount, 2);
assert.equal(mixed.wrongCount, 2);
assert.equal(mixed.emptyCount, 2);

// 4. Soal ESSAY di bank soal
const bankDir = path.join(__dirname, '../src/db/seed-data/question-bank/questions');
let essayCount = 0;
for (const file of fs.readdirSync(bankDir).filter((f) => f.endsWith('.json'))) {
  const list = JSON.parse(fs.readFileSync(path.join(bankDir, file), 'utf8')) as {
    id: string;
    type: string;
    options: unknown[];
    answerKey?: EssayAnswerKey;
    explanation: string | null;
  }[];
  for (const q of list.filter((x) => x.type === 'ESSAY')) {
    essayCount++;
    assert.equal(q.options.length, 0, `${q.id}: soal uraian tanpa opsi`);
    assert.ok(q.answerKey && q.answerKey.accepted.length > 0, `${q.id}: wajib punya answerKey`);
    // Kunci angka: semua bentuk lain harus bernilai sama dengan bentuk utama
    if (/\d/.test(q.answerKey!.accepted[0])) {
      for (const a of q.answerKey!.accepted) {
        assert.ok(isEssayFinalCorrect(a, { accepted: [q.answerKey!.accepted[0]] }), `${q.id}: bentuk "${a}" tidak setara kunci utama`);
      }
    }
    assert.ok(q.explanation?.includes('Diketahui') && q.explanation.includes('Ditanya'), `${q.id}: pembahasan wajib memuat Diketahui & Ditanya`);
  }
}

console.log(`test:essay lolos — ${cases.length} kasus pencocokan, penilaian ESSAY, ${essayCount} soal uraian di bank soal`);
