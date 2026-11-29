// Materi Persiapan Komprehensif Grand Final Nasional Matematika Level 1 (Kelas 1–2).
// Disusun dari analisis 7 paket resmi Past Paper Grand Final / Final Nasional (265 soal:
// KMSI 2024–2025, JSO 2024–2026, ORION 2025–2026) dan 63 paket Latihan Grand Final (884 soal unik).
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

const THEME = 'Persiapan Grand Final Nasional: Level 1';

export const matematikaGrandFinalL1: SeedLesson[] = [
  {
    slug: 'gfn-l1-01-aritmetika-distributif-simbol',
    theme: THEME,
    emoji: '⚡',
    title: 'Modul 1: Aritmetika Cepat, Distributif, Gauss & Simbol',
    titleId: 'Trik hitung cepat, faktor kembar, deret 1 sampai n, dan operasi baru',
    minutes: 8,
    intro: md(String.raw`
      Di babak Grand Final, angka sering dibuat besar (seperti $2025$ atau $2026$) agar siswa yang menghitung manual kehabisan waktu. Kuncinya adalah **melihat polanya sebelum menghitung**!

      **1. Urutan Operasi (KABATAKU)**
      • Kerjakan **Kurung** dulu, lalu **Kali/Bagi** dari kiri ke kanan, terakhir **Tambah/Kurang** dari kiri ke kanan.
      • Hati-hati dengan angka $0$:
      $$2 \times 0 + 2 \times 5 = 0 + 10 = 10$$

      **2. Trik Distributif (Cari Angka Kembar!)**
      $$a \times c + b \times c = (a + b) \times c$$
      • *KMSI 2025:* $7 \times A = 3 \times 8 + 4 \times 8 \implies 7 \times A = (3 + 4) \times 8 = 7 \times 8 \implies A = \mathbf{8}$.
      • *KMSI 2025:* $19 \times 20 = 19 \times \oplus - 19 \times 1 \implies 20 = \oplus - 1 \implies \oplus = \mathbf{21}$.

      **3. Deret Gauss (Jumlah $1$ sampai $n$)**
      $$1 + 2 + 3 + \dots + n = \frac{n \times (n + 1)}{2}$$
      • *JSO 2026:* $1 + 2 + \dots + 2026 = \frac{2026 \times 2027}{2} = 1013 \times 2027 = \mathbf{2.053.351}$.

      **4. Operasi Simbol Baru ($\otimes, \ominus, \oplus$)**
      Ikuti aturan yang diberikan di soal persis apa adanya!
      • *KMSI 2024:* Jika $2 \otimes 3 = 2 + 2 + 2$ dan $5 \ominus 3 = 5 - 5 - 5$, maka $3 \otimes 5 = 15$ dan $3 \ominus 5 = 3 - 3 - 3 - 3 - 3 = -9$, jadi jumlahnya $15 + (-9) = \mathbf{6}$.

      > **Tips Emas:** Kalau ada angka besar yang muncul berulang (misal $19$ atau $2025$), hampir pasti bisa dikelompokkan dengan sifat distributif!
    `),
    notes: [
      {
        title: 'Sifat Distributif',
        pattern: 'a × c ± b × c = (a ± b) × c',
        explanation: 'Keluarkan angka yang sama (kembar) agar hitungan jadi sangat singkat.',
        examples: ['3 × 8 + 4 × 8 = 7 × 8 = 56', '19 × 21 − 19 × 1 = 19 × 20 = 380'],
      },
      {
        title: 'Rumus Deret Gauss',
        pattern: '1 + 2 + … + n = n × (n + 1) : 2',
        explanation: 'Pasangkan ujung depan dan ujung belakang; semua pasangan punya jumlah yang sama.',
        examples: ['1 + 2 + … + 20 = 20 × 21 : 2 = 210', '1 + 2 + … + 100 = 100 × 101 : 2 = 5.050'],
      },
    ],
    quiz: [
      ['Hasil dari 2 × 0 + 2 × 5 adalah …', ['0', '10', '20', '25'], 1, 'Kerjakan perkalian dulu: 0 + 10 = 10.'],
      ['Jika 9 × A = 4 × 12 + 5 × 12, maka nilai A adalah …', ['9', '12', '15', '20'], 1, '4 × 12 + 5 × 12 = (4 + 5) × 12 = 9 × 12, jadi A = 12.'],
      ['Jika 19 × 20 = 19 × ☐ − 19 × 1, maka nilai ☐ adalah …', ['19', '20', '21', '22'], 2, '19 × (☐ − 1) = 19 × 20 → ☐ − 1 = 20 → ☐ = 21.'],
      ['Jumlah dari 1 + 2 + 3 + … + 20 adalah …', ['190', '200', '210', '220'], 2, 'Gunakan rumus Gauss: 20 × 21 : 2 = 210.'],
      ['Jika a ★ b = a × 2 + b, maka nilai 7 ★ 5 adalah …', ['17', '19', '24', '35'], 1, '7 ★ 5 = 7 × 2 + 5 = 14 + 5 = 19.'],
    ],
  },
  {
    slug: 'gfn-l1-02-bilangan-digit-sisa-bagi',
    theme: THEME,
    emoji: '🔢',
    title: 'Modul 2: Nilai Tempat, Sisa Bagi, Digit Terakhir & Kuadrat',
    titleId: 'Trik angka satuan pangkat, hasil kali tetap, dan kuadrat sempurna',
    minutes: 8,
    intro: md(String.raw`
      Soal teori bilangan di Grand Final Level 1 menguji ketelitian membaca kata kunci dan memahami sisa pembagian.

      **1. Nilai Angka vs Angka**
      Pada bilangan $7465$:
      • Angka $4$ ada di tempat ratusan $\to$ nilainya **$400$**.
      • Angka $5$ ada di tempat satuan $\to$ nilainya **$5$**.
      • Selisih nilai angka $4$ dan $5$ adalah $400 - 5 = \mathbf{395}$ (bukan $4 - 5$!).

      **2. Sisa Bagi & Siklus (Modulo)**
      • *KMSI 2025:* $80$ kue dibagi rata ke $3$ anak: $80 = 3 \times 26 + 2 \implies$ sisa **$2$ kue**.
      • *KMSI 2025:* $23$ permen dibagikan berurutan ke A, B, C, D. Bagi $23 : 4 = 5$ **sisa $3$** $\to$ jatuh ke urutan ke-3 yaitu **C**.
      • **Ingat:** Kalau **sisa $0$**, jatuh ke urutan **terakhir** (D)!

      **3. Digit Terakhir Bilangan Berpangkat**
      • Bilangan berakhiran **$0, 1, 5,$ atau $6$** dipangkatkan berapa pun (bulat positif) digit terakhirnya **tetap sama**!
      • *KMSI 2025:* $123456^1 + 123456^2 + \dots + 123456^{123456}$ punya $123.456$ suku yang semuanya berakhir $6$. Digit terakhir jumlahnya = digit terakhir $123.456 \times 6 = \mathbf{6}$.

      **4. Hasil Kali Tetap $\to$ Jumlah Maksimum**
      Jika hasil kali $3$ bilangan bulat positif adalah $2025$, agar jumlahnya **sebesar mungkin**, pilih dua bilangan sekecil mungkin ($1$ dan $1$):
      $$1 \times 1 \times 2025 = 2025 \implies 1 + 1 + 2025 = \mathbf{2027}$$

      **5. Kuadrat Sempurna**
      Hafalkan $1^2=1$ s.d. $15^2=225$, plus $99^2 = 9801$ dan $100^2 = 10.000$.
      • *KMSI 2025:* Banyak kuadrat sempurna $4$ digit yang dimulai dua angka $9$ ($9900$–$9999$) adalah **$0$** (karena $99^2=9801$ dan $100^2=10.000$).
    `),
    notes: [
      {
        title: 'Aturan Sisa Bagi Siklus',
        pattern: 'Urutan ke-N pada siklus k → cari sisa N : k',
        explanation: 'Sisa 1 = urutan ke-1, sisa 2 = urutan ke-2, dan sisa 0 = urutan terakhir (ke-k).',
        examples: ['23 : 4 sisa 3 → urutan ke-3 (C)', '24 : 4 sisa 0 → urutan ke-4 (D)'],
      },
      {
        title: 'Digit Terakhir Istimewa',
        pattern: 'Akhiran 0, 1, 5, 6 selalu tetap',
        explanation: 'Berapa pun pangkat bulat positifnya, angka satuan 0, 1, 5, dan 6 tidak pernah berubah.',
        examples: ['6¹ = 6, 6² = 36, 6³ = 216 → selalu 6', '5¹⁰⁰ → selalu berakhir 5'],
      },
    ],
    quiz: [
      ['Selisih nilai angka 4 dan 5 pada bilangan 7465 adalah …', ['1', '395', '400', '405'], 1, 'Nilai angka 4 adalah 400 dan nilai angka 5 adalah 5. Selisihnya 400 − 5 = 395.'],
      ['Paman membagikan 23 permen satu per satu ke A, B, C, D mulai dari A. Permen terakhir diterima oleh …', ['A', 'B', 'C', 'D'], 2, '23 = 4 × 5 + 3. Sisa 3 berarti jatuh pada anak ke-3 yaitu C.'],
      ['Digit terakhir dari 5¹ + 5² + 5³ + 5⁴ adalah …', ['0', '2', '5', '6'], 0, 'Keempat suku berakhir 5, jadi 5 + 5 + 5 + 5 = 20 → digit terakhir 0.'],
      ['Jika hasil kali tiga bilangan bulat positif adalah 2026, jumlah maksimum ketiga bilangan itu adalah …', ['2026', '2027', '2028', '2029'], 2, 'Pilih 1 × 1 × 2026 = 2026, jumlah maksimum = 1 + 1 + 2026 = 2028.'],
      ['Berapa banyak kuadrat sempurna 4 digit yang dimulai angka 99?', ['0', '1', '2', '3'], 0, '99² = 9801 dan 100² = 10.000, sehingga tidak ada kuadrat sempurna di antara 9900–9999.'],
    ],
  },
  {
    slug: 'gfn-l1-03-pecahan-desimal-persen',
    theme: THEME,
    emoji: '💯',
    title: 'Modul 3: Pecahan, Desimal, Persen Beruntun & Soal Bilingual',
    titleId: 'Trik geser koma, persen simetris, dan kosakata soal bahasa Inggris',
    minutes: 8,
    intro: md(String.raw`
      Di Grand Final KMSI, soal pecahan, desimal, persen, dan 2 soal berbahasa Inggris sering menjadi pembeda nilai tertinggi!

      **1. Trik Geser Koma ($\times 10^n$ dan $\div 10^n$)**
      • Dibagi $10^4$ ($10.000$) = geser koma **4 langkah ke kiri**.
      • *KMSI 2025 (Bilingual):* *"Complete the statement by writing a decimal in the box"*
      $$482 \div 10^4 = \square \times 10$$
      Ruas kiri $= 0{,}0482$. Agar sama dengan $\square \times 10$, bagi $10$ lagi $\to \square = \mathbf{0{,}00482}$.

      **2. Persen Simetris**
      $$a\% \text{ dari } b = b\% \text{ dari } a = \frac{a \times b}{100}$$
      • *KMSI 2025:* $26\%$ dari $2025 + 2025\%$ dari $26 = 526{,}5 + 526{,}5 = \mathbf{1053}$.

      **3. Perubahan Persen Beruntun (Selalu Mulai dari 100!)**
      Jangan langsung menjumlahkan persennya! Misalkan nilai awal $= \mathbf{100}$:
      • *KMSI 2025:* Naik $10\%$ ($100 \to 110$), lalu turun $20\%$ ($110 \times 0{,}8 = 88$), lalu naik $50\%$ ($88 \times 1{,}5 = 132$).
      • Kenaikan total $= 132 - 100 = \mathbf{32\%}$ (bukan $10 - 20 + 50 = 40\%$!).

      **4. Kamus Mini Soal Bilingual**
      • *decimal* = bilangan desimal | *fraction* = pecahan | *in the box* = di dalam kotak
      • *sum* = jumlah | *difference* = selisih | *product* = hasil kali | *remainder* = sisa bagi
    `),
    notes: [
      {
        title: 'Trik Mulai dari 100',
        pattern: 'Awal = 100 → hitung naik/turun bertahap → selisih dengan 100',
        explanation: 'Cara paling aman menghitung persen naik-turun berturut-turut tanpa salah rumus.',
        examples: ['Naik 20% lalu turun 20%: 100 → 120 → 96 (turun 4%, bukan tetap!)'],
      },
    ],
    quiz: [
      ['Nilai kotak pada 482 ÷ 10⁴ = ☐ × 10 adalah …', ['4,82', '0,482', '0,0482', '0,00482'], 3, '482 ÷ 10.000 = 0,0482. Maka ☐ = 0,0482 ÷ 10 = 0,00482.'],
      ['Nilai kotak pada 4 × (7/15) × 10 = 20 × ☐ adalah …', ['14/15', '7/15', '14/30', '14/5'], 0, '4 × 10 = 40 = 20 × 2, jadi ☐ = 2 × 7/15 = 14/15.'],
      ['Jumlah dari 20% dari 500 dan 500% dari 20 adalah …', ['100', '150', '200', '250'], 2, '20% × 500 = 100 dan 500% × 20 = 100. Jumlahnya 200.'],
      ['Harga naik 10% lalu turun 10%. Dibanding harga awal, harga sekarang …', ['Tetap sama', 'Naik 1%', 'Turun 1%', 'Turun 2%'], 2, 'Mulai dari 100 → naik 10% jadi 110 → turun 10% jadi 99 (turun 1%).'],
      ['Arti kata "remainder" pada soal matematika berbahasa Inggris adalah …', ['Hasil kali', 'Selisih', 'Sisa bagi', 'Rata-rata'], 2, 'Remainder artinya sisa pembagian.'],
    ],
  },
  {
    slug: 'gfn-l1-04-soal-cerita-usia-selisih-ratarata',
    theme: THEME,
    emoji: '📖',
    title: 'Modul 4: Soal Cerita Usia, Jumlah–Selisih, Andaikan & Rata-Rata',
    titleId: 'Pilar terbesar Grand Final Level 1 (lebih dari 20% seluruh soal!)',
    minutes: 9,
    intro: md(String.raw`
      Soal cerita adalah topik yang **paling sering keluar** di Grand Final Level 1 (sekitar 1 dari 5 soal!). Kuasai 5 jurus utamanya:

      **1. Trik Jumlah–Selisih**
      Jika jumlah dua bilangan $= J$ dan selisihnya $= S$:
      $$\text{Besar} = \frac{J + S}{2}, \qquad \text{Kecil} = \frac{J - S}{2}$$
      • *Trik Pindah Buku (KMSI 2025):* Rak kiri $18$ buku, rak kanan $8$ buku. Agar sama, pindahkan $\frac{18 - 8}{2} = \mathbf{5}$ buku!

      **2. Dua Aturan Emas Soal Usia**
      • **Selisih usia dua orang selalu tetap** kapan pun.
      • **Jumlah usia $k$ orang dalam $t$ tahun lagi** bertambah sebesar **$k \times t$**!
      • *KMSI 2025:* Jumlah usia $14$ anak $= 299$ tahun. $7$ tahun lagi $= 299 + (14 \times 7) = \mathbf{397}$ tahun.
      • *KMSI 2025:* Intan $20$ dan Mutia $26$ (jumlah $46$). Agar jadi $54$ (kurang $8$), bagi $2$ orang $\to \mathbf{4}$ tahun lagi.

      **3. Metode Andaikan (Ayam–Kambing)**
      Misalkan semua hewan adalah ayam (2 kaki), cari kekurangan kaki, lalu bagi dengan selisih kaki ($4 - 2 = 2$) untuk mendapat banyak kambing!

      **4. Metode Kotak untuk Perbandingan**
      *JSO 2026:* Anak ke-3 $= \square$, anak ke-2 $= \square + 25$, anak ke-1 $= 3(\square + 25)$. Total $= 5\square + 100 = 600 \implies \square = \mathbf{100}$.

      **5. Rata-Rata Gabungan**
      $$\text{Rata-rata total} = \frac{\text{Total seluruh nilai}}{\text{Total seluruh siswa}}$$
      Jangan pernah merata-ratakan rata-rata kelas secara langsung bila banyak siswanya berbeda!
    `),
    notes: [
      {
        title: 'Rumus Pindah Agar Sama Banyak',
        pattern: 'Banyak yang dipindahkan = (Besar − Kecil) : 2',
        explanation: 'Memindahkan 1 benda mengurangi sisi kiri 1 dan menambah sisi kanan 1, sehingga selisih berkurang 2.',
        examples: ['Rak kiri 18, kanan 8 → pindah (18 − 8) : 2 = 5 buku (jadi 13 dan 13).'],
      },
      {
        title: 'Jumlah Usia Banyak Orang',
        pattern: 'Tambahan total = (Banyak orang) × (Banyak tahun)',
        explanation: 'Setiap orang bertambah usianya sebanyak tahun yang berlalu.',
        examples: ['14 anak dalam 7 tahun → bertambah 14 × 7 = 98 tahun.'],
      },
    ],
    quiz: [
      ['Jumlah usia 10 anak saat ini 120 tahun. Jumlah usia mereka 5 tahun yang akan datang adalah … tahun.', ['125', '150', '170', '180'], 2, 'Setiap anak bertambah 5 tahun: 120 + (10 × 5) = 170 tahun.'],
      ['Usia Intan 20 tahun dan Mutia 26 tahun. Berapa tahun lagi jumlah usia mereka menjadi 54 tahun?', ['2 tahun', '4 tahun', '6 tahun', '8 tahun'], 1, 'Jumlah sekarang 46, kurang 8 tahun. Karena 2 orang: 8 : 2 = 4 tahun lagi.'],
      ['Rak kiri berisi 24 buku dan rak kanan 10 buku. Banyak buku yang harus dipindahkan agar sama banyak adalah …', ['5', '7', '10', '14'], 1, '(24 − 10) : 2 = 7 buku (masing-masing jadi 17 buku).'],
      ['Jumlah dua bilangan adalah 80 dan selisihnya 12. Bilangan yang terkecil adalah …', ['34', '36', '44', '46'], 0, 'Kecil = (80 − 12) : 2 = 68 : 2 = 34.'],
      ['Kelas A (10 siswa) rata-ratanya 8, kelas B (20 siswa) rata-ratanya 5. Rata-rata seluruh siswa adalah …', ['6', '6,5', '7', '7,5'], 0, 'Total nilai = 10×8 + 20×5 = 80 + 100 = 180. Rata-rata = 180 : 30 = 6.'],
    ],
  },
  {
    slug: 'gfn-l1-05-pola-siklus-kalender',
    theme: THEME,
    emoji: '🔁',
    title: 'Modul 5: Pola Bilangan, Fibonacci, Siklus & Kalender',
    titleId: 'Mengenali 5 jenis pola yang paling sering muncul di babak final',
    minutes: 7,
    intro: md(String.raw`
      Soal pola bilangan dan siklus selalu muncul di setiap Grand Final KMSI, JSO, maupun ORION.

      **1. Pola Aritmetika (Selisih Tetap)**
      Contoh: $4, 8, 12, 16, \dots$ (selalu $+4$).

      **2. Pola Bertingkat (Selisihnya yang Berpola)**
      Contoh: $2, 3, 5, 8, 12, \mathbf{17}$ (selisihnya $+1, +2, +3, +4, +5$).

      **3. Pola Fibonacci (Jumlah 2 Suku Sebelumnya)**
      • *KMSI 2025:* $1, 1, 2, 3, 5, \mathbf{8}, 13, \dots$ karena $3 + 5 = 8$.

      **4. Pola Selang-Seling (2 Barisan Digabung)**
      Jika angka naik-turun, pisahkan posisi ganjil ($1, 3, 5, \dots$) dan posisi genap ($2, 4, 6, \dots$).

      **5. Siklus Huruf, Hari & Lampu Berkedip**
      • *JSO 2025:* Barisan huruf **G, O, J, S, O, G, O, J, S, O, ...** berulang tiap **$5$ huruf**.
      • *Kalender:* $1$ minggu $= 7$ hari $\to$ bagi banyak hari dengan $7$, ambil sisanya!
      • *Berkedip / Berenang Bersama:* gunakan **KPK** dari jadwal masing-masing.
    `),
    notes: [
      {
        title: 'Langkah Cepat Cek Pola',
        pattern: 'Cek selisih → cek Fibonacci → cek selang-seling',
        explanation: 'Urutan 3 langkah ini menyelesaikan hampir semua soal barisan di Level 1.',
        examples: ['1, 1, 2, 3, 5 → Fibonacci (berikutnya 8)', '2, 10, 4, 9, 6, 8 → selang-seling (+2 dan −1)'],
      },
    ],
    quiz: [
      ['Suku berikutnya dari pola 1, 1, 2, 3, 5, … adalah …', ['6', '7', '8', '10'], 2, 'Pola Fibonacci: 3 + 5 = 8.'],
      ['Suku berikutnya dari pola 2, 3, 5, 8, 12, … adalah …', ['15', '16', '17', '18'], 2, 'Selisihnya +1, +2, +3, +4, berikutnya +5 → 12 + 5 = 17.'],
      ['Huruf ke-22 pada pola berulang G, O, J, S, O, G, O, J, S, O, … adalah …', ['G', 'O', 'J', 'S'], 1, 'Panjang siklus 5. 22 : 5 = 4 sisa 2 → huruf ke-2 adalah O.'],
      ['Jika hari ini Senin, maka 100 hari lagi adalah hari …', ['Selasa', 'Rabu', 'Kamis', 'Jumat'], 1, '100 = 7 × 14 + 2. Dua hari setelah Senin adalah Rabu.'],
      ['Lampu A berkedip tiap 4 detik dan lampu B tiap 6 detik. Jika berkedip bersama sekarang, keduanya berkedip bersama lagi setelah … detik.', ['10', '12', '18', '24'], 1, 'KPK(4, 6) = 12 detik.'],
    ],
  },
  {
    slug: 'gfn-l1-06-pengukuran-satuan-sudut-jam',
    theme: THEME,
    emoji: '⏰',
    title: 'Modul 6: Pengukuran, Satuan Unik & Sudut Jarum Jam',
    titleId: 'Hafalan wajib gross–lusin, windu–dekade, tangga panjang, dan rumus sudut jam',
    minutes: 8,
    intro: md(String.raw`
      Soal pengukuran muncul di lebih dari **12% soal resmi** dan bisa diselesaikan dalam hitungan detik bila konversinya hafal di luar kepala!

      **1. Satuan Jumlah**
      • $1\text{ lusin} = 12\text{ buah}$ | $1\text{ kodi} = 20\text{ buah}$
      • $1\text{ gross} = 144\text{ buah}$ ($12\text{ lusin}$) | $1\text{ rim} = 500\text{ lembar}$
      • *KMSI 2025:* $1\text{ gross} + 3\text{ lusin} + 20\text{ buah} = 144 + 36 + 20 = \mathbf{200\text{ buah}}$.

      **2. Satuan Waktu**
      • $1\text{ lustrum} = 5\text{ tahun}$ | **$1\text{ windu} = 8\text{ tahun}$**
      • **$1\text{ dekade} = 1\text{ dasawarsa} = 10\text{ tahun}$** | $1\text{ abad} = 100\text{ tahun}$
      • *KMSI 2025:* $4\text{ dekade} + 5\text{ tahun} = 40 + 5 = \mathbf{45\text{ tahun}}$.

      **3. Tangga Satuan Panjang**
      $$\text{km} \to \text{hm} \to \text{dam} \to \text{m} \to \text{dm} \to \text{cm} \to \text{mm}$$
      Turun $1$ tangga $\times 10$, naik $1$ tangga $\div 10$.

      **4. Rumus Kilat Sudut Terkecil Jarum Jam**
      Pada pukul $H:M$ (ubah ke format $12$ jam, misal $20.25 \to 08.25$):
      $$\theta = \left| 30H - 5{,}5M \right|$$
      *(Jika hasil $> 180^\circ$, kurangkan dari $360^\circ$!)*
      • *KMSI 2025:* Pukul $20.25$ ($H=8, M=25$): $|30(8) - 5{,}5(25)| = |240 - 137{,}5| = \mathbf{102{,}5^\circ}$.
    `),
    notes: [
      {
        title: 'Rumus Sudut Jarum Jam',
        pattern: 'θ = |30 × H − 5,5 × M|',
        explanation: 'Jarum jam bergerak 30° per jam (0,5° per menit), jarum menit bergerak 6° per menit.',
        examples: ['Pukul 03.00 → |90 − 0| = 90°', 'Pukul 20.25 (08.25) → |240 − 137,5| = 102,5°'],
      },
    ],
    quiz: [
      ['Hasil dari 1 gross + 3 lusin + 20 buah adalah … buah.', ['150', '180', '200', '210'], 2, '144 + 36 + 20 = 200 buah.'],
      ['Hasil dari 4 windu + 2 dekade adalah … tahun.', ['42', '50', '52', '60'], 2, '4 × 8 + 2 × 10 = 32 + 20 = 52 tahun.'],
      ['Hasil dari 2 km + 5 hm − 10 dam adalah … dam.', ['240', '250', '260', '2400'], 0, '200 + 50 − 10 = 240 dam.'],
      ['Sudut terkecil yang dibentuk jarum jam pada pukul 20.25 adalah …', ['90°', '100°', '102,5°', '105°'], 2, 'H = 8, M = 25 → |30×8 − 5,5×25| = |240 − 137,5| = 102,5°.'],
      ['Sudut terkecil yang dibentuk jarum jam pada pukul 04.00 adalah …', ['90°', '100°', '120°', '150°'], 2, '4 × 30° = 120°.'],
    ],
  },
  {
    slug: 'gfn-l1-07-geometri-keliling-arsir-lingkaran-3d',
    theme: THEME,
    emoji: '📐',
    title: 'Modul 7: Geometri Final — Keliling, Luas Arsir, Sudut & Kubus 3D',
    titleId: 'Trik menaklukkan soal bergambar pembeda medali Grand Final',
    minutes: 9,
    intro: md(String.raw`
      Sekitar **16% soal Grand Final** adalah soal bergambar. Ini adalah ladang poin emas jika kita tahu triknya!

      **1. Keliling Bangun yang Bersinggungan**
      Setiap $1$ sisi sepanjang $s$ yang saling menempel akan **mengurangi keliling total sebesar $2s$** (karena sisi itu masuk ke bagian dalam).
      • *KMSI 2025:* 2 persegi panjang kelilingnya $2K - 2s = 34$, 3 persegi panjang (2 tempelan) kelilingnya $3K - 4s = 43$.
      • Kalikan pertama dengan $2$: $4K - 4s = 68$. Kurangkan dengan yang kedua $\implies K = 68 - 43 = \mathbf{25}$!

      **2. Trik Selisih Daerah Diarsir (Tanpa Hitung Daerah Putih!)**
      Jika dua bangun $L_1$ dan $L_2$ berbagi daerah putih $P$:
      $$\text{Selisih arsir} = (L_1 - P) - (L_2 - P) = L_1 - L_2$$
      • *KMSI 2025:* Setengah lingkaran ($r=10 \to L_1 = 50\pi$) dan juring $\frac{1}{8}$ lingkaran ($r=20 \to L_2 = 50\pi$). Selisih arsir $= 50\pi - 50\pi = \mathbf{0}$!

      **3. Sudut pada Lingkaran**
      • **Sudut keliling = $\frac{1}{2} \times$ sudut pusat** yang menghadap busur yang sama!
      • Jumlah sudut dalam segitiga $= 180^\circ$; garis lurus $= 180^\circ$.
      • *KMSI 2025:* Jika sudut pusat $\angle BOE = 60^\circ$, maka sudut keliling $x = \frac{1}{2} \times 60^\circ = \mathbf{30^\circ}$.

      **4. Kubus Satuan dalam Kotak 3D**
      • Hitung kapasitas penuh kotak $= p \times l \times t$.
      • Hitung kubus yang sudah ada **baris demi baris** (termasuk kubus yang tertumpuk di bawah!).
      • *KMSI 2025:* Kotak $6 \times 5 \times 4 = 120$, sudah ada $22$ kubus $\to$ perlu tambahan $120 - 22 = \mathbf{98}$ kubus!
    `),
    notes: [
      {
        title: 'Sudut Keliling vs Sudut Pusat',
        pattern: 'Sudut Keliling = ½ × Sudut Pusat',
        explanation: 'Berlaku jika keduanya menghadap busur lingkaran yang sama.',
        examples: ['Sudut pusat 60° → sudut keliling 30°', 'Sudut pusat 30° → sudut keliling 15°'],
      },
      {
        title: 'Cek Kata Kunci Kubus 3D',
        pattern: 'Tambahan = (p × l × t) − (kubus yang sudah ada)',
        explanation: 'Selalu baca ulang apakah yang ditanya kubus yang sudah ada atau kubus tambahan untuk memenuhi kotak.',
        examples: ['Kotak 6×5×4 = 120, sudah ada 22 → tambahan = 98 kubus.'],
      },
    ],
    quiz: [
      ['Bangun datar yang memiliki tepat 3 sisi adalah …', ['Persegi', 'Segitiga', 'Trapesium', 'Layang-layang'], 1, 'Segitiga memiliki 3 sisi; lainnya memiliki 4 sisi.'],
      ['Dua persegi masing-masing bersisi 5 cm ditempelkan sepanjang satu sisinya. Keliling bangun gabungan adalah … cm.', ['30', '35', '40', '25'], 0, 'Keliling 2 persegi = 2×20 = 40 cm, dikurangi 2×5 = 10 cm → 30 cm.'],
      ['Jika sudut pusat sebuah lingkaran adalah 80°, maka sudut keliling yang menghadap busur yang sama adalah …', ['20°', '40°', '80°', '160°'], 1, 'Sudut keliling = ½ × 80° = 40°.'],
      ['Sebuah kotak berukuran 5 × 4 × 3 kubus satuan sudah terisi 18 kubus. Banyak kubus tambahan untuk memenuhi kotak adalah …', ['18', '40', '42', '60'], 2, 'Kapasitas penuh = 5×4×3 = 60. Tambahan = 60 − 18 = 42 kubus.'],
      ['Dua daerah A dan B punya luas masing-masing 50 cm² dan 50 cm², lalu saling tumpang tindih di daerah putih P. Selisih daerah A dan B yang tidak tumpang tindih adalah … cm².', ['0', '10', '25', '50'], 0, '(50 − P) − (50 − P) = 0 cm².'],
    ],
  },
  {
    slug: 'gfn-l1-08-logika-antrean-petak-strategi',
    theme: THEME,
    emoji: '🏆',
    title: 'Modul 8: Logika Antrean, Petak Maksimum & Strategi 60 Menit',
    titleId: 'Jurus anti-jebakan dan cara mengatur waktu saat babak Grand Final',
    minutes: 8,
    intro: md(String.raw`
      Banyak peserta sebenarnya bisa berhitung cepat, tetapi kehilangan poin karena jebakan logika atau kehabisan waktu.

      **1. Rumus Kilat Antrean**
      • Ada $a$ orang **di depan** dan $b$ orang **di belakang** $\implies \text{Total} = a + b + 1$ (jangan lupa orangnya sendiri!).
      • *KMSI 2025:* $9$ orang di depan Mutia, $8$ di belakang Mutia $\to 9 + 1 + 8 = \mathbf{18}$ orang.
      • Urutan **ke-$p$ dari depan** dan **ke-$q$ dari belakang** $\implies \text{Total} = p + q - 1$.

      **2. Trik Substitusi $0$ untuk Urutan Persamaan**
      • *KMSI 2025:* $C - 1999 = A + 2001 = B - 2025$.
      Buat semuanya $= 0$: $A = -2001$, $C = 1999$, $B = 2025 \implies$ urutan dari terkecil: **$A, C, B$**!

      **3. Logika Petak Maksimum (Blok Terpisah)**
      • *KMSI 2025:* Petak $5 \times 5$ diisi $0$ atau $1$ agar tiap petak $2 \times 2$ memuat tepat $3$ angka sama.
      • Ada $4$ petak $2 \times 2$ di keempat sudut yang tidak bertumpuk $\to$ minimal ada $4$ angka $0$, jadi maksimal angka $1$ adalah $25 - 4 = \mathbf{21}$!

      **4. Strategi 3 Gelombang (60 Menit)**
      1. **Menit 0–20 (Gelombang 1):** Sapu bersih semua soal cepat ($< 45$ detik: operasi dasar, satuan, antrean, uang, sisa bagi).
      2. **Menit 20–45 (Gelombang 2):** Garap soal cerita usia, jumlah–selisih, pola, pecahan/persen, keliling/luas.
      3. **Menit 45–57 (Gelombang 3):** Taklukkan soal pembeda medali (kubus 3D, petak, sudut lingkaran, isian singkat).
      4. **Menit 57–60 (Cek Akhir):** Cek ulang kata kunci jebakan (*selisih*, *tambahan*, *tersisa*, *windu*).

      > **Cek Aturan Skor Sebelum Mulai!** Jika salah = $-1$ dan kosong = $0$, jangan menebak acak. Namun jika di lembar KMSI asli **kosong juga $-1$**, maka **isi semua soal**!
    `),
    notes: [
      {
        title: 'Rumus Antrean Anti-Keliru',
        pattern: 'Di depan/belakang → a + b + 1 | Urutan ke-p/ke-q → p + q − 1',
        explanation: 'Jika ragu, gambar 3 atau 4 titik kecil di kertas buram untuk mengecek!',
        examples: ['9 di depan, 8 di belakang → 9 + 8 + 1 = 18', 'Ke-5 dari depan, ke-4 dari belakang → 5 + 4 − 1 = 8'],
      },
    ],
    quiz: [
      ['Ada 9 orang di depan Mutia dan 8 orang di belakang Mutia. Jumlah seluruh orang dalam antrean adalah …', ['16', '17', '18', '19'], 2, '9 + 1 (Mutia) + 8 = 18 orang.'],
      ['Budi berada di urutan ke-6 dari depan dan ke-7 dari belakang. Jumlah seluruh anak dalam barisan adalah …', ['11', '12', '13', '14'], 1, '6 + 7 − 1 = 12 anak (Budi tidak dihitung dua kali).'],
      ['Jika C − 1999 = A + 2001 = B − 2025, urutan dari bilangan terkecil adalah …', ['A, B, C', 'A, C, B', 'B, C, A', 'C, A, B'], 1, 'Misalkan = 0: A = −2001, C = 1999, B = 2025 → A < C < B.'],
      ['Pada petak 5 × 5 diisi 0 atau 1 agar tiap petak 2 × 2 berisi tepat 3 angka sama, jumlah terbesar semua angka adalah …', ['18', '20', '21', '25'], 2, 'Empat sudut 2×2 terpisah wajib punya minimal 4 nol → maks 25 − 4 = 21.'],
      ['Saat ujian 60 menit berlangsung dan bertemu soal yang sangat panjang di nomor 1, langkah terbaik adalah …', ['Terus berpikir 15 menit sampai ketemu', 'Lewati dulu, kerjakan soal cepat, lalu kembali di gelombang akhir', 'Langsung menebak acak tanpa membaca', 'Menyerah dan menutup lembar soal'], 1, 'Strategi 3 Gelombang mengamankan semua poin mudah dulu agar waktu tidak habis di satu soal.'],
    ],
  },
];
