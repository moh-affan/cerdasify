// Materi Ajar Bedah Kasus Aktual Grand Final Nasional KMSI 2026 — Matematika Level 1 & Level 2.
// Disusun dari 70 soal aktual (35 soal Level 1 + 35 soal Level 2: 30 PG + 5 Isian Singkat)
// agar peserta memahami konsep, trik cepat, dan jebakan khas Grand Final KMSI 2026.
// Isi materi ditulis dalam Markdown + KaTeX (dirender MathRenderer); kuis & catatan berupa teks biasa.
// Di dalam rumus KaTeX pakai ^\circ, bukan simbol °, karena ° di luar rumus otomatis dikonversi.

import type { SeedLesson } from './types';

/** Template String.raw → baris Markdown tanpa indentasi. Hindari `${` di dalam teks. */
const md = (s: string) =>
  s
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .trim();

const THEME_L1 = 'Bedah Kasus Grand Final KMSI 2026: Level 1';
const THEME_L2 = 'Bedah Kasus Grand Final KMSI 2026: Level 2';

export const matematikaGrandFinalKmsi2026L1: SeedLesson[] = [
  {
    slug: 'gf-kmsi26-l1-01-aritmetika-selisih-kuadrat-digit',
    theme: THEME_L1,
    emoji: '⚡',
    title: 'Kasus 1: Selisih Kuadrat, Desimal Pangkat & Digit Terakhir',
    titleId: 'Trik hitung cepat angka tahun 2026–2027, pangkat 10⁻³, dan cacah digit',
    minutes: 8,
    intro: md(String.raw`
      Di Grand Final KMSI 2026 Level 1, muncul soal berhitung dengan angka tahun $2025, 2026, 2027$ yang terlihat menakutkan kalau dihitung satu per satu. Padahal semuanya bisa selesai dalam beberapa detik dengan **trik pola**!

      **1. Selisih Kuadrat & Persen Pecahan (Kasus No. 2)**
      Ingat identitas emas:
      $$a^2 - b^2 = (a - b)(a + b)$$
      Dan hafalkan pecahan istimewa per delapan:
      • $12{,}5\% = \frac{1}{8}$, $37{,}5\% = 0{,}375 = \frac{3}{8}$, $75\% = 0{,}75 = \frac{3}{4}$, $87{,}5\% = \frac{7}{8}$.
      • Pada kasus $\frac{0{,}375 \times (2027^2 - 2025^2)}{0{,}75 \times 2026}$:
      $$\frac{1}{2} \times \frac{(2027 - 2025)(2027 + 2025)}{2026} = \frac{1}{2} \times \frac{2 \times 4052}{2026} = \mathbf{2}$$

      **2. Membagi dengan $10^{-3}$ (Kasus No. 7)**
      Membagi dengan $10^{-3} = \frac{1}{1000}$ sama artinya dengan **mengalikan $1000$**:
      $$56{,}84 \times 20^2 = a \div 10^{-3} \implies 56{,}84 \times 400 = 1000a \implies a = \frac{22.736}{1000} = \mathbf{22{,}736}$$

      **3. Digit Terakhir Penjumlahan Pangkat (Kasus No. 4)**
      Untuk mencari digit terakhir $S = 2026^1 + \dots + 2026^{2027} + 2027^1 + \dots + 2027^{2026}$:
      • **Akhiran $6$:** pangkat berapa pun tetap berakhiran $6$. Ada $2027$ suku $\to$ digit terakhir $2027 \times 6$ sama dengan $7 \times 6 = 42 \to \mathbf{2}$.
      • **Akhiran $7$:** siklusnya $7, 9, 3, 1$ (panjang $4$). Jumlah satu siklus $7 + 9 + 3 + 1 = 20$ (berakhiran $0$!). Karena $2026 = 4 \times 506 + 2$, sisa $2$ suku pertama: $7 + 9 = 16 \to \mathbf{6}$.
      • Gabungkan: $2 + 6 = \mathbf{8}$.

      **4. Menghitung Kemunculan Angka di Rentang Bilangan (Kasus No. 30)**
      Berapa kali angka $3$ muncul dari $700$ sampai $750$? **Pisahkan per nilai tempat** agar tidak kelewatan angka kembar seperti $733$:
      • Puluhan ($730$–$739$): $10$ kali.
      • Satuan ($703, 713, 723, 733, 743$): $5$ kali.
      • Total: $10 + 5 = \mathbf{15}$ kali!

      > **Tips Emas:** Kalau ada angka kembar seperti $733$, menghitung per posisi (puluhan lalu satuan) otomatis menghitungnya dua kali tanpa bingung!
    `),
    notes: [
      {
        title: 'Identitas Selisih Kuadrat',
        pattern: 'a² − b² = (a − b)(a + b)',
        explanation: 'Ubah pengurangan kuadrat angka besar menjadi perkalian dua angka sederhana.',
        examples: ['2027² − 2025² = 2 × 4052 = 8104', '35² − 15² = 20 × 50 = 1000'],
      },
      {
        title: 'Siklus Digit Terakhir Pangkat 6 & 7',
        pattern: '6^k → 6; 7^k → 7, 9, 3, 1 (jumlah per 4 suku berakhiran 0)',
        explanation: 'Cukup bagi banyak suku dengan 4 lalu ambil sisanya.',
        examples: ['7¹ + 7² + 7³ + 7⁴ berakhir 0', '2026 mod 4 = 2 → sisa 7 + 9 = 16 (akhir 6)'],
      },
      {
        title: 'Pangkat Negatif 10⁻ⁿ',
        pattern: 'a ÷ 10⁻³ = a × 1000',
        explanation: 'Membagi dengan pecahan 1/1000 sama dengan mengalikan dengan 1000.',
        examples: ['a ÷ 10⁻² = a × 100', '22,736 ÷ 10⁻³ = 22.736'],
      },
    ],
    quiz: [
      ['Nilai dari (2027² − 2025²) ÷ 2026 adalah …', ['2', '4', '6', '8'], 1, '(2027 − 2025)(2027 + 2025) ÷ 2026 = 2 × 4052 ÷ 2026 = 2 × 2 = 4.'],
      ['Jika 12,5 × 20² = a ÷ 10⁻³, maka nilai a adalah …', ['0,5', '5', '50', '500'], 1, '12,5 × 400 = 5.000 = 1000a → a = 5.'],
      ['Digit terakhir dari 6¹ + 6² + 6³ + … + 6¹⁵ adalah …', ['0', '2', '6', '8'], 0, 'Ada 15 suku yang semuanya berakhiran 6: 15 × 6 = 90 → digit terakhir 0.'],
      ['Banyaknya angka 4 yang muncul saat menuliskan bilangan 500 sampai 550 adalah …', ['14', '15', '16', '17'], 1, 'Di puluhan (540–549) ada 10 kali; di satuan (504, 514, 524, 534, 544) ada 5 kali → total 15.'],
    ],
  },
  {
    slug: 'gf-kmsi26-l1-02-geometri-keliling-segitiga-grid',
    theme: THEME_L1,
    emoji: '📐',
    title: 'Kasus 2: Keliling Rangkaian Bangun, Garis Grid & Segitiga',
    titleId: 'Menghitung panjang garis di petak, banyak segitiga, dan rangkaian persegi panjang',
    minutes: 8,
    intro: md(String.raw`
      Soal geometri di Grand Final KMSI 2026 Level 1 tidak meminta rumus rumit, melainkan **ketelitian menghitung bagian yang terlihat dan bagian yang tertutup**.

      **1. Membandingkan Panjang Garis pada Grid (Kasus No. 1)**
      Saat membandingkan panjang garis biru pada kertas berpetak, pisahkan menjadi:
      • **Ruas mendatar** (hitung baris per baris dari atas ke bawah).
      • **Ruas tegak** (hitung kolom per kolom dari kiri ke kanan).
      Pada kasus No. 1, bentuk huruf **H** memiliki $6$ ruas mendatar $+$ $10$ ruas tegak $= \mathbf{16}$ satuan — paling panjang dibanding bentuk lainnya ($13, 15, 14$).

      **2. Menghitung Banyak Segitiga dari Satu Puncak (Kasus No. 3)**
      Jika sebuah segitiga dibagi oleh garis-garis dari puncak yang sama menjadi $n$ bagian kecil di alasnya:
      $$\text{Banyak segitiga} = 1 + 2 + 3 + \dots + n = \frac{n(n + 1)}{2}$$
      Pada kasus No. 3 ada $4$ bagian kecil, sehingga banyak segitiganya:
      $$4 + 3 + 2 + 1 = \mathbf{10}\text{ segitiga}$$

      **3. Keliling Rangkaian Persegi Panjang (Kasus No. 5)**
      Ini soal HOTS paling menarik di Level 1! Bayangkan beberapa persegi panjang identik berukuran $p \times l$ ditempel pada sisi lebarnya ($l$):
      • Setiap **1 sambungan** menyembunyikan $2$ sisi sepanjang $l$ di bagian dalam!
      • $2$ persegi panjang ($1$ sambungan): $K_2 = 4p + 2l = 52$.
      • $3$ persegi panjang ($2$ sambungan): $K_3 = 6p + 2l = 72$.
      • Lihat selisihnya! Tambah $1$ persegi panjang $\to$ keliling selalu naik **$2p$**!
      $$2p = 72 - 52 = 20 \implies p = 10\text{ cm}, \quad 2l = 52 - 40 = 12\text{ cm}$$
      • Untuk $7$ persegi panjang ($6$ sambungan):
      $$K_7 = 14p + 2l = 14(10) + 12 = \mathbf{152}\text{ cm}$$

      > **Tips Emas:** Pada bangun gabungan yang dirangkai memanjang, setiap penambahan $1$ bangun baru selalu menambah keliling dengan selisih yang **tetap** (pola aritmetika)!
    `),
    notes: [
      {
        title: 'Segitiga dari Puncak Bersama',
        pattern: 'n bagian alas → 1 + 2 + … + n segitiga',
        explanation: 'Gabungkan 1 bagian, 2 bagian, hingga n bagian sekaligus.',
        examples: ['4 bagian → 1 + 2 + 3 + 4 = 10 segitiga', '5 bagian → 1 + 2 + 3 + 4 + 5 = 15 segitiga'],
      },
      {
        title: 'Keliling Rangkaian Persegi Panjang',
        pattern: 'k persegi panjang menempel di sisi l → K = 2kp + 2l',
        explanation: 'Setiap sambungan menutup 2 sisi l, sehingga sisa keliling selalu bertambah 2p per bangun baru.',
        examples: ['K₂ = 52, K₃ = 72 → beda +20', 'K₇ = 52 + 5 × 20 = 152'],
      },
    ],
    quiz: [
      ['Sebuah segitiga dibagi dari puncak ke alas menjadi 5 bagian kecil. Banyak semua segitiga berbeda adalah …', ['10', '12', '15', '20'], 2, '1 + 2 + 3 + 4 + 5 = 15 segitiga.'],
      ['Rangkaian 2 persegi panjang identik (menempel di sisi lebar) berkeliling 40 cm, dan 3 persegi panjang berkeliling 54 cm. Keliling 6 persegi panjang adalah …', ['82 cm', '90 cm', '96 cm', '100 cm'], 2, 'Setiap tambah 1 persegi panjang, keliling naik 54 − 40 = 14 cm. Dari 3 ke 6 naik 3 × 14 = 42 cm → 54 + 42 = 96 cm.'],
      ['Enggar menggambar 4 segitiga dan 3 persegi terpisah. Jumlah semua sisi gambarnya adalah …', ['21', '24', '25', '28'], 1, '4 × 3 + 3 × 4 = 12 + 12 = 24 sisi.'],
      ['Bangun datar dengan 4 sisi sama panjang dan 4 sudut siku-siku dalam bahasa Inggris disebut …', ['Rectangle', 'Square', 'Trapezoid', 'Rhombus'], 1, 'Square = persegi (4 equal sides and 4 right angles).'],
    ],
  },
  {
    slug: 'gf-kmsi26-l1-03-pola-jam-kejar-mengejar',
    theme: THEME_L1,
    emoji: '⏱️',
    title: 'Kasus 3: Sudut Jarum Jam, Pola Bilangan & Kejar-Mengejar',
    titleId: 'Rumus sudut jam, pola segitiga & aritmetika, deret Gauss, serta kucing-tikus',
    minutes: 8,
    intro: md(String.raw`
      Di Grand Final Level 1, soal gerak dan pola menguji kemampuan memprediksi posisi tanpa harus menggambar semua langkah satu per satu.

      **1. Sudut Jarum Jam (Kasus No. 9)**
      Ingat kecepatan gerak kedua jarum jam:
      • **Jarum panjang (menit):** bergerak $6^\circ$ setiap menit.
      • **Jarum pendek (jam):** bergerak $30^\circ$ setiap jam dan $0{,}5^\circ$ setiap menit.
      • Pada pukul $15.16$ (jam $3$ lewat $16$ menit):
        - Jarum pendek $= 3 \times 30^\circ + 16 \times 0{,}5^\circ = 98^\circ$.
        - Jarum panjang $= 16 \times 6^\circ = 96^\circ$.
        - Sudut terkecil $= |98^\circ - 96^\circ| = \mathbf{2^\circ}$.
      • Kapan antara pukul $20.00$–$21.00$ sudutnya kembali $2^\circ$ **setelah** jarum panjang melewati jarum pendek?
      $$6m - (240 + 0{,}5m) = 2 \implies 5{,}5m = 242 \implies m = 44 \implies \mathbf{20.44}$$

      **2. Kejar-Mengejar di Garis Kotak (Kasus No. 28)**
      Kucing mulai di kotak $0$ (lompat $+2$), tikus mulai di kotak $7$ (lompat $+1$).
      • Jarak awal $= 7$ kotak.
      • Selisih lompatan $= 2 - 1 = 1$ kotak per lompatan.
      • Banyak lompatan sampai tertangkap $= \frac{\text{Jarak awal}}{\text{Selisih lompatan}} = \frac{7}{1} = 7$ lompatan!
      • Posisi tertangkap $= 0 + 7 \times 2 = 14$ (yaitu kotak berlabel **4**).

      **3. Barisan Aritmetika & Deret Gauss (Kasus No. 6, 25, 31)**
      • **Pola segitiga:** $1, 3, 6, 10, 15, \mathbf{21}$ (selisihnya $+2, +3, +4, +5, +6$).
      • **Suku ke-$n$ aritmetika** ($2, 5, 8, 11, \dots$): $U_{50} = 2 + 49 \times 3 = \mathbf{149}$.
      • **Jumlah deret berurutan** ($11 + 12 + \dots + 29$): banyak suku $n = 29 - 11 + 1 = 19$, maka:
      $$S = \frac{19 \times (11 + 29)}{2} = 19 \times 20 = \mathbf{380}$$
    `),
    notes: [
      {
        title: 'Rumus Sudut Jarum Jam',
        pattern: 'Sudut = |30 × jam − 5,5 × menit|',
        explanation: 'Jika hasilnya lebih dari 180°, sudut terkecilnya adalah 360° dikurangi hasil tersebut.',
        examples: ['Pukul 03.16 → |90 − 88| = 2°', 'Pukul 08.44 → |240 − 242| = 2°'],
      },
      {
        title: 'Rumus Kejar-Mengejar',
        pattern: 'Langkah menyusul = Jarak awal ÷ (Kecepatan cepat − Kecepatan lambat)',
        explanation: 'Hitung seberapa dekat pengejar mendekati target di setiap satu lompatan.',
        examples: ['Jarak 7, lompat 2 vs 1 → 7 ÷ 1 = 7 lompatan', 'Jarak 12, lompat 5 vs 2 → 12 ÷ 3 = 4 lompatan'],
      },
    ],
    quiz: [
      ['Sudut terkecil yang dibentuk kedua jarum jam pada pukul 03.20 adalah …', ['10°', '15°', '20°', '25°'], 2, '|30 × 3 − 5,5 × 20| = |90 − 110| = 20°.'],
      ['Kucing di kotak 0 melompat 3 kotak sekali lompat, tikus di kotak 10 melompat 1 kotak sekali lompat. Mereka bertemu pada lompatan ke-…', ['4', '5', '6', '10'], 1, 'Jarak awal 10, selisih kecepatan 3 − 1 = 2 → 10 ÷ 2 = 5 lompatan (di kotak 15).'],
      ['Suku ke-30 dari pola bilangan 4, 7, 10, 13, … adalah …', ['88', '91', '94', '97'], 1, 'a = 4, b = 3 → U₃₀ = 4 + 29 × 3 = 4 + 87 = 91.'],
      ['Jumlah dari 11 + 12 + 13 + … + 29 adalah …', ['360', '370', '380', '400'], 2, 'Banyak suku 19; (19 × (11 + 29)) ÷ 2 = 19 × 20 = 380.'],
    ],
  },
  {
    slug: 'gf-kmsi26-l1-04-logika-siklus-usia-cerita',
    theme: THEME_L1,
    emoji: '🧠',
    title: 'Kasus 4: Siklus, Pemerataan, Jumlah Usia & Logika Skor',
    titleId: 'Modulo hari & manik, kelereng sama rata, usia keluarga, dan logika gol',
    minutes: 8,
    intro: md(String.raw`
      Banyak soal Level 1 berbentuk cerita sehari-hari. Kuncinya adalah **mengubah kalimat cerita menjadi model matematika sederhana**.

      **1. Pola Siklus / Sisa Bagi (Kasus No. 23, 26, 33)**
      • **Kalung 3 warna** (Merah–Kuning–Hijau): manik ke-$20 \to 20 = 3 \times 6 + 2$ (sisa $2$) $\to$ **Kuning**.
      • **Hari setelah $n$ hari:** bagi $n$ dengan $7$!
        - $333$ hari setelah Selasa: $333 = 7 \times 47 + 4$ (sisa $4$) $\to$ maju $4$ hari dari Selasa: Rabu, Kamis, Jumat, **Sabtu**.
        - Hati-hati bahasa Inggris: *"If yesterday is Sunday"* $\to$ artinya **hari ini Senin**! Baru hitung $36$ hari setelah Senin ($36 \bmod 7 = 1 \to$ **Tuesday**).

      **2. Pemerataan & Jumlah Usia Keluarga (Kasus No. 27, 32)**
      • **Sama rata:** Amel ($15$), Salsa ($12$), Munir ($6$). Total $33$, dibagi $3$ anak $= 11$ per anak. Amel harus memberi $15 - 11 = \mathbf{4}$ kelereng.
      • **Usia keluarga:** Ayah $37$, Ibu $30$, Senja $7$ (jumlah $74$). Ingin menjadi $101$ (kurang $27$ tahun). **Jebakan:** setiap $1$ tahun, usia **ketiga orang** sama-sama naik $1$, jadi jumlah usia naik **$3$ tahun per tahun**!
      $$\text{Lama waktu} = 27 \div 3 = \mathbf{9}\text{ tahun}$$

      **3. Logika "Pasti Terjadi" pada Skor Sepak Bola (Kasus No. 34)**
      Babak pertama terjadi $3$ gol, babak kedua terjadi $6$ gol. Skor akhir $5 - 4$.
      • Tim pemenang mencetak $5$ gol.
      • Andaikan semua $3$ gol babak pertama milik pemenang, itu tetap kurang dari $5$ ($5 - 3 = 2$ gol masih harus dicetak di **babak kedua**)!
      • Jadi tim pemenang **pasti** mencetak gol di **babak kedua**. (Di babak pertama belum tentu, karena bisa saja kalah $0 - 3$ dulu lalu membalikkan keadaan $5 - 1$ di babak kedua!)

      **4. Soal Roda & Persamaan Gambar (Kasus No. 8, 21)**
      • Ada $90$ motor ($90 \times 2 = 180$ roda) dan total $420$ roda $\to$ sisa $240$ roda untuk mobil $\to 240 \div 4 = 60$ mobil $\to$ selisih $90 - 60 = \mathbf{30}$.
    `),
    notes: [
      {
        title: 'Jebakan Jumlah Usia k Orang',
        pattern: 'Setiap 1 tahun, jumlah usia k orang bertambah k tahun',
        explanation: 'Jangan lupa membagi selisih jumlah usia dengan banyaknya anggota keluarga!',
        examples: ['3 orang, kurang 27 tahun → 27 ÷ 3 = 9 tahun', '4 orang, kurang 20 tahun → 20 ÷ 4 = 5 tahun'],
      },
      {
        title: 'Aturan Sisa Bagi Siklus',
        pattern: 'Sisa 1 → urutan ke-1; Sisa 0 → urutan terakhir',
        explanation: 'Selalu bagi urutan target dengan panjang satu siklus.',
        examples: ['333 ÷ 7 sisa 4 → 4 hari setelah Selasa = Sabtu', '20 ÷ 3 sisa 2 → warna ke-2 = Kuning'],
      },
    ],
    quiz: [
      ['Jika kemarin adalah hari Rabu, maka 50 hari setelah hari ini adalah hari …', ['Rabu', 'Kamis', 'Jumat', 'Sabtu'], 2, 'Kemarin Rabu → hari ini Kamis. 50 ÷ 7 sisa 1 → 1 hari setelah Kamis adalah Jumat.'],
      ['Umur Ayah 35, Ibu 31, dan Adik 6 tahun. Jumlah umur mereka akan menjadi 96 tahun setelah … tahun.', ['6', '8', '12', '24'], 1, 'Jumlah sekarang 72; kurang 24 tahun; ada 3 orang → 24 ÷ 3 = 8 tahun.'],
      ['Dalam pertandingan basket, babak 1 terjadi 10 poin dan babak 2 terjadi 20 poin. Skor akhir 16 − 14. Tim pemenang pasti mencetak poin di babak …', ['Babak pertama', 'Babak kedua', 'Keduanya belum tentu', 'Tidak keduanya'], 1, 'Pemenang mencetak 16 poin, padahal babak 1 maksimal 10 poin, jadi pasti mencetak minimal 6 poin di babak kedua.'],
      ['Di tempat parkir ada 40 motor dan beberapa mobil. Jika total roda 140, banyak mobil adalah …', ['15', '20', '25', '30'], 0, 'Roda motor = 40 × 2 = 80; sisa roda 140 − 80 = 60 → banyak mobil = 60 ÷ 4 = 15.'],
    ],
  },
];

export const matematikaGrandFinalKmsi2026L2: SeedLesson[] = [
  {
    slug: 'gf-kmsi26-l2-01-aljabar-telescoping-ember-air',
    theme: THEME_L2,
    emoji: '🔬',
    title: 'Kasus 1: Akar Bertingkat, Telescoping & Proses Berulang 2025×',
    titleId: 'Menjinakkan akar bertingkat, perkalian mencoret, operasi simbol, dan ember air',
    minutes: 9,
    intro: md(String.raw`
      Di Grand Final KMSI 2026 Level 2, banyak soal terlihat panjang sampai angka $2025$ atau $2027$. Aturan emasnya: **cari penyederhanaan di 3–5 langkah pertama**!

      **1. Akar Bertingkat & Selisih Kuadrat (Kasus No. 1)**
      Hafalkan pangkat empat kecil agar akar bertingkat langsung terbaca:
      • $\sqrt{\sqrt{625}} = \sqrt{25} = 5$, $\sqrt{\sqrt{256}} = \sqrt{16} = 4$.
      • $\sqrt{\sqrt{14641}} = \sqrt{121} = 11$, $\sqrt{\sqrt{10000}} = \sqrt{100} = 10$.
      • Pembilang $(35^2 - 15^2) + (25^2 - 5^2) = 20 \cdot 50 + 20 \cdot 30 = 1600$.
      • Hasil: $\frac{1600}{5 \cdot 24 - 4 \cdot 10} + (11 - 10) = \frac{1600}{80} + 1 = \mathbf{21}$.

      **2. Perkalian Telescoping / Saling Mencoret (Kasus No. 23)**
      Ubah setiap kurung menjadi satu pecahan:
      $$\left(2 - \frac{1}{2}\right)\left(2 - \frac{2}{3}\right)\left(2 - \frac{3}{4}\right)\cdots\left(2 - \frac{2026}{2027}\right) = \frac{3}{2} \times \frac{4}{3} \times \frac{5}{4} \times \dots \times \frac{2028}{2027}$$
      Angka $3, 4, 5, \dots, 2027$ habis dicoret antara pembilang dan penyebut! Yang tersisa hanyalah:
      $$\frac{2028}{2} = \mathbf{1014}$$

      **3. Proses Berulang 2025 Kali — Ember Air (Kasus No. 18)**
      Ember Biru $1\text{ L}$, Kuning $0\text{ L}$. Tuang $\frac{1}{2}$ dari Biru, lalu $\frac{1}{3}$ dari Kuning, lalu $\frac{1}{4}$ dari Biru, dst.
      Coba $5$ langkah pertama:
      • Langkah 1 (ganjil): Biru $= \mathbf{\frac{1}{2}}$, Kuning $= \frac{1}{2}$.
      • Langkah 2 (genap): Biru $= \frac{2}{3}$, Kuning $= \frac{1}{3}$.
      • Langkah 3 (ganjil): Biru $= \mathbf{\frac{1}{2}}$, Kuning $= \frac{1}{2}$.
      • Langkah 4 (genap): Biru $= \frac{3}{5}$, Kuning $= \frac{2}{5}$.
      • Langkah 5 (ganjil): Biru $= \mathbf{\frac{1}{2}}$, Kuning $= \frac{1}{2}$.
      Ternyata di **setiap langkah ganjil**, ember Biru selalu kembali ke $\mathbf{\frac{1}{2}}$ liter! Maka pada langkah ke-$2025$ (ganjil), isinya tetap $\mathbf{\frac{1}{2}}$ liter!

      **4. Jumlah Barisan Berkelompok (Kasus No. 17)**
      $1,2,3,4,5,\; 2,4,6,8,10,\; 3,6,9,12,15,\dots$ adalah kelompok kelipatan $(1,2,3,4,5)$ yang jumlahnya $15 \times k$.
      Untuk $100$ suku ($20$ kelompok): $15 \times (1 + 2 + \dots + 20) = 15 \times 210 = \mathbf{3.150}$.
    `),
    notes: [
      {
        title: 'Trik Perkalian Telescoping',
        pattern: '(3/2) × (4/3) × (5/4) × … × ((n+1)/n) = (n+1)/2',
        explanation: 'Ubah bentuk tambah/kurang di dalam kurung menjadi pecahan tunggal lalu coret menyilang.',
        examples: ['(2 − 1/2)(2 − 2/3)…(2 − 9/10) = 11/2', '(1 + 1/2)(1 + 1/3)…(1 + 1/9) = 10/2 = 5'],
      },
      {
        title: 'Strategi Proses Berulang Besar (2025×)',
        pattern: 'Simulasikan 4–5 langkah awal → cari nilai tetap (invarian)',
        explanation: 'Soal dengan ribuan langkah hampir selalu memiliki pola berulang setiap 2, 3, atau 4 langkah.',
        examples: ['Ember air: langkah ganjil selalu 1/2 liter', 'Langkah genap ke-2k: (k+1)/(2k+1) liter'],
      },
    ],
    quiz: [
      ['Nilai dari (2 − 1/2) × (2 − 2/3) × (2 − 3/4) × … × (2 − 99/100) adalah …', ['50', '50,5', '51', '101'], 1, '(3/2) × (4/3) × … × (101/100) = 101/2 = 50,5.'],
      ['Nilai dari √(√14641) − √(√625) adalah …', ['4', '5', '6', '7'], 2, '√121 − √25 = 11 − 5 = 6.'],
      ['Jika a ∨ b = ab + a + b + 3, maka nilai dari 3 ∨ 4 adalah …', ['19', '20', '22', '24'], 2, '3 × 4 + 3 + 4 + 3 = 12 + 10 = 22.'],
      ['Pada proses menuang air ember Biru–Kuning (1/2, 1/3, 1/4, …), banyak air di ember Biru setelah proses ke-99 adalah … liter.', ['1/3', '1/2', '2/3', '1'], 1, '99 adalah bilangan ganjil, sehingga isi ember Biru tepat 1/2 liter.'],
    ],
  },
  {
    slug: 'gf-kmsi26-l2-02-teori-bilangan-sisa-digit-tabel',
    theme: THEME_L2,
    emoji: '🔢',
    title: 'Kasus 2: Teori Bilangan, KPK/FPB Bersisa & Tabel Kelipatan 3',
    titleId: 'Digit ke-2025, KPK kurang 1, FPB sisa sama, dan optimasi tabel 4×5',
    minutes: 9,
    intro: md(String.raw`
      Teori bilangan adalah tulang punggung Grand Final Level 2. Pelajari 5 pola kunci dari naskah KMSI 2026:

      **1. Deret Pangkat Selang-Seling (Kasus No. 2)**
      • Pada $2026^1 - 2026^2 + \dots + 2026^{2027}$, setiap pasangan $(6 - 6) = 0$ habis! Tersisa $+2026^{2027} \to$ akhiran **$6$**.
      • Pada $2027^1 - 2027^2 + 2027^3 - 2027^4 + \dots - 2027^{2026}$, satu blok $4$ suku berjumlah $7 - 9 + 3 - 1 = 0$! Sisa $2$ suku pertama: $7 - 9 = -2 \equiv \mathbf{8} \pmod{10}$.
      • Digit terakhir total: $(6 + 8) \bmod 10 = 4 \implies x - 3 = \mathbf{1}$.

      **2. Urutan Digit ke-$2025$ (Kasus No. 10)**
      Jika menulis $1, 2, 3, \dots, 9, 1, 0, 1, 1, \dots$:
      • Bilangan $1$ digit ($1$–$9$): $9 \times 1 = 9$ digit.
      • Bilangan $2$ digit ($10$–$99$): $90 \times 2 = 180$ digit (kumulatif $189$ digit).
      • Sisa untuk bilangan $3$ digit: $2025 - 189 = 1836$ digit.
      • $1836 \div 3 = 612$ pas (sisa $0$) $\to$ digit terakhir dari bilangan $3$ digit ke-$612$, yaitu $100 + 612 - 1 = 711 \to$ angka **1**.

      **3. KPK Bersisa Kurang 1 vs FPB Bersisa Sama (Kasus No. 13 & 29)**
      • **KPK (Kasus No. 13):** dibagi $4$ sisa $3$, dibagi $5$ sisa $4$, dibagi $6$ sisa $5$. Semua **kurang $1$**! Jadi jawabannya $\text{KPK}(4, 5, 6) - 1 = 60 - 1 = \mathbf{59}$.
      • **FPB (Kasus No. 29):** $47, 65, 83$ dibagi $a$ semua bersisa $2$. Kurangkan dulu dengan sisanya: $45, 63, 81$, lalu cari $\text{FPB}(45, 63, 81) = \mathbf{9}$.

      **4. Pembuktian Tidak Mungkin — $x = 0$ (Kasus No. 5)**
      Bilangan $4$ digit $1000a + b$ jika digit $a$ dihapus menjadi $b = \frac{1}{2}(1000a + b) \implies b = 1000a$. Karena $a \ge 1$, maka $b \ge 1000$ — mustahil untuk bilangan $3$ digit! Jadi $x = 0$ dan $\frac{2x + 2}{2} = \mathbf{1}$.

      **5. Optimasi Tabel $4 \times 5$ Kelipatan $3$ (Kasus No. 19)**
      Tabel berisi $0, 1, 2$ dengan jumlah tiap baris & kolom kelipatan $3$.
      • Tiap kolom ($4$ sel) maksimal memuat $3$ angka $1$ (sel ke-$4$ wajib $0$), sehingga total $\le 5 \times 3 = 15$.
      • Tetapi jika $15$, **tidak ada angka $2$ sama sekali**, sehingga tiap baris maksimal $3$ angka $1$ $\to$ total $\le 4 \times 3 = 12$ (kontradiksi!).
      • Jadi maksimalnya adalah **$14$** (dengan menaruh dua angka $2$ di kolom ke-$5$!).
    `),
    notes: [
      {
        title: 'KPK Kurang k vs FPB Sisa r',
        pattern: 'Bagi p,q,r sisa p−1, q−1, r−1 → KPK(p,q,r) − 1',
        explanation: 'Jika pembagi dicari dari bilangan yang bersisa sama r, kurangkan semua bilangan dengan r lalu ambil FPB-nya.',
        examples: ['Sisa 3,4,5 dari 4,5,6 → KPK − 1 = 59', '47, 65, 83 sisa 2 → FPB(45, 63, 81) = 9'],
      },
      {
        title: 'Blok Jumlah Digit 1, 2, 3 Digit',
        pattern: '1 digit: 9 | 2 digit: 180 | 3 digit: 2700',
        explanation: 'Hafalkan 9 + 180 = 189 agar langsung bisa melompat ke bilangan 3 digit!',
        examples: ['Posisi 2025 → (2025 − 189) ÷ 3 = 612 → akhir dari 711 = 1'],
      },
    ],
    quiz: [
      ['Bilangan terkecil yang jika dibagi 3 sisa 2, dibagi 4 sisa 3, dan dibagi 5 sisa 4 adalah …', ['59', '60', '61', '119'], 0, 'Semua kurang 1 → KPK(3, 4, 5) − 1 = 60 − 1 = 59.'],
      ['Bilangan terbesar a sehingga 38, 56, dan 74 bersisa 2 saat dibagi a adalah …', ['6', '9', '12', '18'], 3, 'Kurangkan 2 → 36, 54, 72 → FPB(36, 54, 72) = 18.'],
      ['Digit terakhir dari perkalian 1 × 3 × 5 × 7 × … × 49 adalah …', ['1', '3', '5', '9'], 2, 'Perkalian semua bilangan ganjil yang memuat angka 5 selalu berakhir 5.'],
      ['Pada barisan digit 1,2,3,…,9,1,0,1,1,…, angka pada urutan ke-201 adalah …', ['0', '1', '3', '4'], 2, '201 − 189 = 12 digit di blok 3 digit; 12 ÷ 3 = 4 pas → digit terakhir dari 103 yaitu 3.'],
    ],
  },
  {
    slug: 'gf-kmsi26-l2-03-geometri-lingkaran-dalam-irisan-persegi',
    theme: THEME_L2,
    emoji: '📐',
    title: 'Kasus 3: Lingkaran Dalam, Irisan Persegi & Grid Keliling',
    titleId: 'Rumus cepat jari-jari lingkaran dalam, 1/4 luas irisan, strip segitiga, dan keliling 9 daerah',
    minutes: 9,
    intro: md(String.raw`
      Geometri Level 2 KMSI 2026 penuh dengan **trik invarian dan perbandingan** yang sangat elegan!

      **1. Lingkaran Dalam Segitiga Siku-Siku (Kasus No. 8)**
      Jika segitiga siku-siku punya sisi tegak $a, b$ dan sisi miring $c$, jari-jari lingkaran dalamnya punya rumus super singkat:
      $$r = \frac{a + b - c}{2}$$
      Pada kasus $AB = 6$, $BC = 8 \implies AC = 10$:
      • $r = \frac{6 + 8 - 10}{2} = 2\text{ cm}$.
      • Luas di luar lingkaran $= \frac{1}{2}(6)(8) - \pi(2^2) = \mathbf{24 - 4\pi}$.

      **2. Irisan Dua Persegi Berpusat di Titik Tengah (Kasus No. 28)**
      Jika satu sudut persegi kedua diletakkan tepat di **titik pusat** persegi pertama (sisi $s$), mau diputar dengan sudut berapa pun, luas irisannya **selalu tepat $\frac{1}{4}$ luas persegi**:
      $$L_{\text{arsir}} = \frac{1}{4} \times 8^2 = \mathbf{16}\text{ cm}^2$$

      **3. Segitiga Dibagi $n$ Strip Sejajar Sama Tinggi (Kasus No. 22)**
      Garis sejajar membagi tinggi segitiga menjadi $10$ bagian sama tinggi. Perbandingan luas tiap strip dari puncak ke alas selalu mengikuti **bilangan ganjil**:
      $$1,\; 3,\; 5,\; 7,\; 9,\; 11,\; 13,\; 15,\; 17,\; 19 \quad (\text{total} = 10^2 = 100)$$
      Yang diarsir strip ke-$1, 3, 5, 7, 9 \to 1 + 5 + 9 + 13 + 17 = 45$ bagian.
      $$L_{\text{arsir}} = \frac{45}{100} \times 1000 = \mathbf{450}$$

      **4. Keliling Grid $3 \times 3$ Persegi Panjang (Kasus No. 20)**
      Trik hebat: jumlah keliling **baris tengah** $+$ jumlah keliling **kolom tengah** sama dengan **keliling besar $+$ $3 \times$ keliling kotak tengah**!
      $$(15 + 17 + 7) + (19 + 17 + ?) = 50 + 3(17) \implies 75 + ? = 101 \implies ? = \mathbf{26}$$

      **5. Diagonal Dua Persegi & Perbandingan Keliling (Kasus No. 26 & 27)**
      • Dua persegi disusun jadi persegi panjang $2s \times s$ berdiagonal $10$: $s^2 + 4s^2 = 100 \implies s^2 = \mathbf{20}$ (langsung dapat luas $1$ persegi tanpa perlu mencari $s$!).
      • Keliling sama $4b + a = 6a = 5c \implies b = \frac{5}{4}a,\; c = \frac{6}{5}a \implies a : b : c = \mathbf{20 : 25 : 24}$.
    `),
    notes: [
      {
        title: 'Jari-Jari Lingkaran Dalam Segitiga Siku-Siku',
        pattern: 'r = (a + b − c) ÷ 2',
        explanation: 'Berlaku khusus untuk segitiga siku-siku dengan sisi miring c.',
        examples: ['Segitiga 6–8–10 → r = (6+8−10)/2 = 2', 'Segitiga 5–12–13 → r = (5+12−13)/2 = 2'],
      },
      {
        title: 'Strip Sejajar pada Segitiga',
        pattern: 'Perbandingan luas strip ke-k = 2k − 1 (total n²)',
        explanation: 'Luas segitiga dari puncak hingga garis ke-k berbanding lurus dengan k².',
        examples: ['4 strip → rasio 1 : 3 : 5 : 7 (total 16)', '10 strip → rasio 1, 3, 5, …, 19 (total 100)'],
      },
      {
        title: 'Irisan Persegi di Titik Pusat',
        pattern: 'Luas irisan = 1/4 × s² (selalu tetap!)',
        explanation: 'Putaran persegi memotong segitiga keluar yang kongruen dengan segitiga yang masuk.',
        examples: ['s = 8 cm → luas arsir = 64 ÷ 4 = 16 cm²', 's = 12 cm → luas arsir = 144 ÷ 4 = 36 cm²'],
      },
    ],
    quiz: [
      ['Segitiga siku-siku bersisi 5 cm, 12 cm, dan 13 cm memiliki lingkaran di dalamnya yang menyentuh ketiga sisi. Jari-jari lingkaran itu adalah …', ['1 cm', '2 cm', '2,5 cm', '3 cm'], 1, 'r = (5 + 12 − 13) ÷ 2 = 4 ÷ 2 = 2 cm.'],
      ['Dua persegi identik bersisi 10 cm tumpang tindih dengan satu sudut berada di pusat persegi lainnya. Luas daerah irisan adalah …', ['20 cm²', '25 cm²', '40 cm²', '50 cm²'], 1, 'Luas irisan = 1/4 × 10² = 25 cm².'],
      ['Sebuah segitiga berluas 160 cm² dibagi menjadi 4 strip sejajar sama tinggi. Luas strip paling bawah (ke-4) adalah …', ['40 cm²', '50 cm²', '60 cm²', '70 cm²'], 3, 'Rasio strip: 1, 3, 5, 7 (total 16). Strip ke-4 = (7/16) × 160 = 70 cm².'],
      ['Dua persegi identik digabung membentuk persegi panjang dengan panjang diagonal 15 cm. Luas satu persegi adalah …', ['30 cm²', '45 cm²', '50 cm²', '75 cm²'], 1, 's² + (2s)² = 15² → 5s² = 225 → s² = 45 cm².'],
    ],
  },
  {
    slug: 'gf-kmsi26-l2-04-persamaan-berantai-rataan-jam-halaman',
    theme: THEME_L2,
    emoji: '🧩',
    title: 'Kasus 4: Perbandingan Berantai, Rataan, Jam & Halaman Buku',
    titleId: 'Trik gambar buah & tabel harga, rataan baru, jam tegak lurus, dan deret halaman',
    minutes: 8,
    intro: md(String.raw`
      Modul terakhir ini merangkum trik soal cerita, data, dan persamaan gambar di Grand Final Level 2 KMSI 2026!

      **1. Perbandingan Berantai Buah (Kasus No. 21)**
      Hati-hati melihat detail gambar! Di kasus No. 21, ada $8$ tandan pisang dan **setiap tandan berisi $3$ buah pisang** ($8 \times 3 = 24$ pisang).
      Gunakan perkalian pecahan berantai agar langsung selesai:
      $$2\text{ alpukat} = 2 \times \frac{5}{3} \times \frac{11}{4} \times \frac{24}{5}\text{ pisang} = \mathbf{44}\text{ pisang}$$

      **2. Tabel Harga Baris–Kolom & Jumlah Berpasangan (Kasus No. 14 & 31)**
      • **Tabel harga (No. 31):** cari baris/kolom yang hanya berisi **1 jenis benda** dulu!
        Kolom 1 punya $3$ boneka $= 240.000 \implies 1\text{ boneka} = 80.000$. Lalu buka Baris 1 ($1\text{ mobil} = 50.000$) dan Baris 2 ($1\text{ robot} = 30.000$) $\to$ tanda tanya $= 80.000 + 50.000 + 30.000 = \mathbf{160.000}$.
      • **Jumlah berpasangan (No. 14):** $M + B = 15$, $B + H = 18$, $M + H = 17$. Jumlahkan ketiganya lalu bagi $2$:
      $$M + B + H = \frac{15 + 18 + 17}{2} = \mathbf{25}$$

      **3. Rataan Setelah Data Dikeluarkan (Kasus No. 9)**
      Selalu ubah rataan menjadi **jumlah total** dulu:
      • Total $50$ bilangan $= 50 \times 38 = 1.900$.
      • Keluarkan $37$ dan $63$ (jumlah $100$) $\to$ sisa $1.800$ untuk $48$ bilangan $\to$ rataan baru $= \frac{1.800}{48} = \mathbf{37{,}5}$.

      **4. Jarum Jam Tegak Lurus (Kasus No. 3)**
      Dalam $12$ jam ($12.00\text{ pm}$ sampai $12.00\text{ am}$), jarum menit menyusul jarum jam $11$ kali (bukan $12$!). Tiap siklus terjadi $2$ kali sudut $90^\circ$, sehingga totalnya $11 \times 2 = \mathbf{22}$ kali.

      **5. Deret Gauss & Halaman Berurutan (Kasus No. 32 & 34)**
      • $1 + 2 + \dots + n > 300$: coba $n = 24 \to \frac{24 \times 25}{2} = 300$ (belum $> 300$!). Jadi minimal $n = \mathbf{25}$.
      • $6$ halaman berurutan jumlahnya $471$: $6p + (0+1+2+3+4+5) = 471 \implies 6p = 456 \implies p = 76$. Halaman ketiga $= 76 + 2 = \mathbf{78}$.
    `),
    notes: [
      {
        title: 'Jumlah Berpasangan 3 Variabel',
        pattern: 'A + B + C = ((A+B) + (B+C) + (A+C)) ÷ 2',
        explanation: 'Jumlahkan semua pasangan lalu bagi 2 untuk langsung mendapat total ketiganya.',
        examples: ['15, 18, 17 → (15+18+17) ÷ 2 = 25'],
      },
      {
        title: 'Frekuensi Jarum Jam dalam 12 Jam',
        pattern: 'Berimpit: 11 kali | Lurus (180°): 11 kali | Tegak lurus (90°): 22 kali',
        explanation: 'Dalam 24 jam, kalikan dua (22 kali berimpit, 44 kali tegak lurus).',
        examples: ['12.00 pm – 12.00 am (12 jam) → 22 kali tegak lurus'],
      },
    ],
    quiz: [
      ['Jumlah bola merah dan biru 14, biru dan hijau 20, merah dan hijau 16. Jumlah seluruh bola adalah …', ['20', '25', '30', '50'], 1, '(14 + 20 + 16) ÷ 2 = 50 ÷ 2 = 25 bola.'],
      ['Rataan 20 bilangan adalah 45. Jika bilangan 30 dan 60 dikeluarkan, rataan sisanya menjadi …', ['43', '44', '45', '46'], 2, 'Total = 900; keluar 90 → sisa 810 untuk 18 bilangan → 810 ÷ 18 = 45.'],
      ['Jumlah 5 nomor halaman berurutan adalah 165. Nomor halaman ketiga (tengah) adalah …', ['31', '32', '33', '34'], 2, 'Untuk banyak ganjil (5), suku tengah = rata-rata = 165 ÷ 5 = 33.'],
      ['Dalam 24 jam penuh, kedua jarum jam saling tegak lurus sebanyak … kali.', ['22', '24', '44', '48'], 2, 'Dalam 12 jam ada 22 kali, maka dalam 24 jam ada 2 × 22 = 44 kali.'],
    ],
  },
];
