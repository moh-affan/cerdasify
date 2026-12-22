// Set game keterampilan komputer: mengetik (Indonesia & Inggris), mouse, dan pengenalan perangkat.

import type { Phase } from '../../../lib/learning';
import type { CustomPair, GameEngine, MouseConfig, TypingConfig, TypingRainConfig, TypingText, VocabCard } from '../../../lib/games/types';
import type { SeedGameSet } from './index';
import { DECK_ANIMALS, DECK_BODY, DECK_FOOD, DECK_FRUITS, DECK_HOME, DECK_NATURE, DECK_SCHOOL, DECK_TRANSPORT, DECK_VERBS } from './vocab-decks';

const COMPUTER = 'subj_computer';

/** Balik dek Inggris → Indonesia; arti yang bukan satu kata a–z (mis. "kura-kura") dilewati. */
const toIndonesian = (...decks: VocabCard[][]): VocabCard[] => {
  const seen = new Set<string>();
  return decks.flat().flatMap((c) => {
    if (!/^[a-z]{2,10}$/.test(c.meaning) || seen.has(c.meaning)) return [];
    seen.add(c.meaning);
    return [{ word: c.meaning, meaning: c.word, emoji: c.emoji }];
  });
};

const COMPUTER_WORDS: [id: string, en: string, emoji: string][] = [
  ['komputer', 'computer', '💻'],
  ['layar', 'screen', '🖥️'],
  ['tetikus', 'mouse', '🖱️'],
  ['pencetak', 'printer', '🖨️'],
  ['berkas', 'file', '📄'],
  ['folder', 'folder', '📁'],
  ['kamera', 'camera', '📷'],
  ['ponsel', 'phone', '📱'],
  ['pesan', 'message', '💬'],
  ['surel', 'email', '📧'],
  ['sandi', 'password', '🔑'],
  ['kunci', 'lock', '🔒'],
  ['internet', 'internet', '🌐'],
  ['simpan', 'save', '💾'],
  ['cari', 'search', '🔍'],
  ['hapus', 'delete', '🗑️'],
  ['suara', 'sound', '🔊'],
  ['baterai', 'battery', '🔋'],
  ['tautan', 'link', '🔗'],
  ['gambar', 'picture', '🖼️'],
  ['video', 'video', '🎬'],
  ['musik', 'music', '🎵'],
  ['robot', 'robot', '🤖'],
  ['grafik', 'chart', '📊'],
  ['pengaturan', 'settings', '⚙️'],
  ['unduh', 'download', '📥'],
  ['unggah', 'upload', '📤'],
];
const WORDS_COMPUTER_ID: VocabCard[] = COMPUTER_WORDS.map(([word, meaning, emoji]) => ({ word, meaning, emoji }));
const WORDS_COMPUTER_EN: VocabCard[] = [...COMPUTER_WORDS.map(([meaning, word, emoji]) => ({ word, meaning, emoji })), { word: 'keyboard', meaning: 'papan ketik', emoji: '⌨️' }];

const texts = (...rows: (string | [text: string, note: string])[]): TypingText[] =>
  rows.map((r) => (typeof r === 'string' ? { text: r } : { text: r[0], note: r[1] }));

// Huruf kecil tanpa tanda baca: belum perlu Shift
const SENTENCES_ID_EASY = texts(
  'ibu memasak nasi',
  'kucing itu lucu sekali',
  'adik minum susu',
  'ayah membaca buku',
  'saya suka makan apel',
  'burung terbang tinggi',
  'kami bermain bola',
  'hari ini hujan turun',
  'kakak pergi ke sekolah',
  'ikan berenang di kolam',
  'bunga itu berwarna merah',
  'nenek menyiram tanaman'
);
const SENTENCES_ID = texts(
  'Rina membantu Ibu menyapu halaman.',
  'Apakah kamu sudah mengerjakan tugas?',
  'Jangan lupa mencuci tangan sebelum makan!',
  'Pada hari Minggu, kami berkunjung ke rumah Kakek.',
  'Budi membawa buku, pensil, dan penghapus.',
  'Tolong matikan komputer setelah dipakai, ya!',
  'Ibu kota Provinsi Bali adalah Denpasar.',
  'Matahari terbit di timur dan terbenam di barat.',
  'Siapa nama guru kelasmu?',
  'Danau Toba terletak di Sumatra Utara.',
  'Kami menanam pohon di halaman sekolah.',
  'Simpan pekerjaanmu agar tidak hilang.'
);
const PROVERBS_ID = texts(
  ['Berakit-rakit ke hulu, berenang-renang ke tepian.', 'Bersusah dahulu, bersenang kemudian.'],
  ['Sedikit demi sedikit, lama-lama menjadi bukit.', 'Usaha kecil yang terus-menerus membuahkan hasil besar.'],
  ['Tak kenal maka tak sayang.', 'Kita baru menyukai sesuatu setelah mengenalnya.'],
  ['Air beriak tanda tak dalam.', 'Orang yang banyak bicara biasanya sedikit ilmunya.'],
  ['Besar pasak daripada tiang.', 'Pengeluaran lebih besar daripada pendapatan.'],
  ['Ada gula, ada semut.', 'Di mana ada rezeki, di situ banyak orang datang.'],
  ['Bagai pinang dibelah dua.', 'Dua orang yang sangat mirip.'],
  ['Di mana bumi dipijak, di situ langit dijunjung.', 'Hormati adat tempat kita berada.'],
  ['Berat sama dipikul, ringan sama dijinjing.', 'Suka dan duka ditanggung bersama.'],
  ['Seperti ilmu padi, kian berisi kian merunduk.', 'Semakin berilmu, semakin rendah hati.']
);
const PARAGRAPHS_ID = texts(
  'Kata sandi yang kuat terdiri dari huruf besar, huruf kecil, angka, dan simbol. Jangan pernah membagikannya kepada orang lain.',
  'Indonesia adalah negara kepulauan terbesar di dunia. Penduduknya terdiri dari ratusan suku dengan bahasa daerah yang beragam.',
  'Fotosintesis adalah proses tumbuhan membuat makanan sendiri dengan bantuan cahaya matahari, air, dan karbon dioksida.',
  'Sebelum membagikan berita, periksa dulu sumbernya. Berita bohong dapat menyebar cepat dan merugikan banyak orang.',
  'Proklamasi kemerdekaan dibacakan oleh Soekarno pada tanggal 17 Agustus 1945 di Jalan Pegangsaan Timur 56, Jakarta.',
  'Duduklah dengan tegak saat memakai komputer. Istirahatkan mata setiap 20 menit dengan melihat benda yang jauh.'
);

const SENTENCES_EN_EASY = texts(
  ['i like my cat', 'aku suka kucingku'],
  ['the sun is hot', 'matahari itu panas'],
  ['we play a game', 'kami bermain sebuah permainan'],
  ['she has a red bag', 'dia punya tas merah'],
  ['birds can fly', 'burung bisa terbang'],
  ['this is my book', 'ini bukuku'],
  ['he can swim fast', 'dia bisa berenang cepat'],
  ['the dog is big', 'anjing itu besar'],
  ['open the door', 'buka pintunya'],
  ['i drink milk', 'aku minum susu'],
  ['it is a blue car', 'itu mobil biru'],
  ['my mother is kind', 'ibuku baik hati']
);
const SENTENCES_EN = texts(
  ['What is your favorite color?', 'Apa warna kesukaanmu?'],
  ['My brother goes to school by bus.', 'Kakakku pergi ke sekolah naik bus.'],
  ['Please turn off the computer.', 'Tolong matikan komputernya.'],
  ["Don't forget to save your work!", 'Jangan lupa simpan pekerjaanmu!'],
  ['I have two cats, a dog, and a rabbit.', 'Aku punya dua kucing, seekor anjing, dan seekor kelinci.'],
  ['Where do you live?', 'Di mana kamu tinggal?'],
  ['The library opens at eight on Monday.', 'Perpustakaan buka pukul delapan pada hari Senin.'],
  ["Let's play football after school!", 'Ayo bermain sepak bola sepulang sekolah!'],
  ['She is reading a story about Indonesia.', 'Dia sedang membaca cerita tentang Indonesia.'],
  ['Can you help me, please?', 'Bisakah kamu membantuku?']
);
const PROVERBS_EN = texts(
  ['Practice makes perfect.', 'Latihan membuat kita mahir.'],
  ['The early bird catches the worm.', 'Siapa yang bergerak lebih awal akan mendapat peluang.'],
  ['Actions speak louder than words.', 'Perbuatan lebih bermakna daripada perkataan.'],
  ['Better late than never.', 'Lebih baik terlambat daripada tidak sama sekali.'],
  ["Don't judge a book by its cover.", 'Jangan menilai sesuatu dari tampilan luarnya.'],
  ['Where there is a will, there is a way.', 'Di mana ada kemauan, di situ ada jalan.'],
  ['Many hands make light work.', 'Pekerjaan terasa ringan bila dikerjakan bersama.'],
  ['Honesty is the best policy.', 'Kejujuran adalah sikap yang terbaik.'],
  ['The quick brown fox jumps over the lazy dog.', 'Kalimat ini memuat semua huruf A sampai Z.']
);
const PARAGRAPHS_EN = texts(
  ['A strong password has letters, numbers, and symbols. Never share it with anyone except your parents.', 'Tentang kata sandi yang kuat.'],
  ['Water covers about 71 percent of the surface of the Earth. Most of it is salt water in the oceans.', 'Tentang air di bumi.'],
  ['When you copy a picture from the internet, always write down where it came from and who made it.', 'Tentang menghargai karya orang lain.'],
  ['Komodo dragons are the largest lizards in the world. They live on a few islands in Indonesia.', 'Tentang komodo.'],
  ['Rest your eyes every 20 minutes. Look at something far away, blink slowly, and stretch your hands.', 'Tentang memakai komputer dengan sehat.'],
  ["A computer follows instructions step by step. If one step is wrong, the program won't work well.", 'Tentang cara kerja program.']
);

const set = (
  slug: string,
  engine: GameEngine,
  phaseMin: Phase,
  phaseMax: Phase,
  title: string,
  description: string,
  emoji: string,
  config: unknown,
  items?: unknown
): SeedGameSet => ({ slug, engine, subjectId: COMPUTER, phaseMin, phaseMax, title, description, emoji, config, items });

const typing = (slug: string, min: Phase, max: Phase, title: string, description: string, emoji: string, config: TypingConfig, items?: VocabCard[] | TypingText[]) =>
  set(slug, 'TYPING', min, max, title, description, emoji, config, items);
const rain = (slug: string, min: Phase, max: Phase, title: string, description: string, emoji: string, config: TypingRainConfig, items?: VocabCard[]) =>
  set(slug, 'TYPING_RAIN', min, max, title, description, emoji, config, items);
const mouse = (slug: string, min: Phase, max: Phase, title: string, description: string, emoji: string, config: MouseConfig) =>
  set(slug, 'MOUSE_SKILL', min, max, title, description, emoji, config);

const PARTS: CustomPair[] = [
  { a: 'Laptop', b: '💻' },
  { a: 'Monitor', b: '🖥️' },
  { a: 'Keyboard', b: '⌨️' },
  { a: 'Mouse', b: '🖱️' },
  { a: 'Printer', b: '🖨️' },
  { a: 'Kamera', b: '📷' },
  { a: 'Mikrofon', b: '🎤' },
  { a: 'Headphone', b: '🎧' },
  { a: 'Ponsel', b: '📱' },
  { a: 'Baterai', b: '🔋' },
];
const SHORTCUTS: CustomPair[] = [
  { a: 'Ctrl + C', b: 'Salin' },
  { a: 'Ctrl + V', b: 'Tempel' },
  { a: 'Ctrl + X', b: 'Potong' },
  { a: 'Ctrl + Z', b: 'Batalkan' },
  { a: 'Ctrl + S', b: 'Simpan' },
  { a: 'Ctrl + P', b: 'Cetak' },
  { a: 'Ctrl + A', b: 'Pilih semua' },
  { a: 'Ctrl + F', b: 'Cari' },
  { a: 'Ctrl + B', b: 'Huruf tebal' },
  { a: 'Alt + Tab', b: 'Ganti jendela' },
];

export const COMPUTER_SETS: SeedGameSet[] = [
  // Mengenal papan ketik
  typing('ketik-huruf-f-j', 'A', 'C', '1. Rumah Jari: F dan J', 'Langkah pertama: telunjuk di tombol F dan J yang bergaris timbul.', '☝️', {
    mode: 'KEYS', lang: 'id', rounds: 8, keys: 'fj', groupLen: 3, targetCpm: [20, 45], showFinger: true,
  }),
  typing('ketik-baris-tengah', 'A', 'D', '2. Baris Tengah', 'Latihan huruf A S D F G H J K L, tempat jari beristirahat.', '🏠', {
    mode: 'KEYS', lang: 'id', rounds: 10, keys: 'asdfghjkl', groupLen: 4, targetCpm: [25, 60], showFinger: true,
  }),
  typing('ketik-baris-atas', 'A', 'D', '3. Baris Atas', 'Latihan huruf Q W E R T Y U I O P.', '⬆️', {
    mode: 'KEYS', lang: 'id', rounds: 10, keys: 'qwertyuiop', groupLen: 4, targetCpm: [25, 60], showFinger: true,
  }),
  typing('ketik-baris-bawah', 'A', 'D', '4. Baris Bawah', 'Latihan huruf Z X C V B N M.', '⬇️', {
    mode: 'KEYS', lang: 'id', rounds: 10, keys: 'zxcvbnm', groupLen: 4, targetCpm: [25, 60], showFinger: true,
  }),
  typing('ketik-semua-huruf', 'B', 'E', '5. Semua Huruf A–Z', 'Campuran semua huruf. Usahakan tidak melihat tombol!', '🔡', {
    mode: 'KEYS', lang: 'id', rounds: 12, keys: 'abcdefghijklmnopqrstuvwxyz', groupLen: 4, targetCpm: [40, 90], showFinger: true,
  }),
  typing('ketik-angka', 'B', 'L', '6. Baris Angka', 'Latihan mengetik angka 0 sampai 9.', '🔢', {
    mode: 'KEYS', lang: 'id', rounds: 10, keys: '1234567890', groupLen: 4, targetCpm: [35, 80], showFinger: true,
  }),

  // Bahasa Indonesia
  typing('ketik-kata-hewan', 'A', 'C', 'Ketik Kata: Hewan', 'Ketik nama hewan dalam bahasa Indonesia.', '🐘', {
    mode: 'WORDS', lang: 'id', rounds: 8, targetCpm: [25, 60], showFinger: true, speak: true,
  }, toIndonesian(DECK_ANIMALS)),
  typing('ketik-kata-makanan', 'A', 'C', 'Ketik Kata: Buah & Makanan', 'Ketik nama buah dan makanan dalam bahasa Indonesia.', '🍌', {
    mode: 'WORDS', lang: 'id', rounds: 8, targetCpm: [25, 60], showFinger: true, speak: true,
  }, toIndonesian(DECK_FRUITS, DECK_FOOD)),
  typing('ketik-kata-sekitar', 'B', 'D', 'Ketik Kata: Rumah & Sekolah', 'Benda di rumah dan sekolah, lebih banyak dan lebih cepat.', '🏠', {
    mode: 'WORDS', lang: 'id', rounds: 12, targetCpm: [45, 100], showFinger: true,
  }, toIndonesian(DECK_HOME, DECK_SCHOOL)),
  typing('ketik-kata-komputer', 'C', 'L', 'Ketik Kata: Dunia Komputer', 'Istilah komputer dalam bahasa Indonesia: berkas, unduh, tautan…', '💻', {
    mode: 'WORDS', lang: 'id', rounds: 15, targetCpm: [70, 140],
  }, WORDS_COMPUTER_ID),
  typing('ketik-kalimat-pendek', 'B', 'C', 'Ketik Kalimat Pendek', 'Kalimat sederhana huruf kecil. Belajar memakai tombol spasi.', '📝', {
    mode: 'TEXT', lang: 'id', rounds: 5, targetCpm: [40, 90], showFinger: true,
  }, SENTENCES_ID_EASY),
  typing('ketik-kalimat-shift', 'C', 'E', 'Huruf Besar & Tanda Baca', 'Belajar tombol Shift untuk huruf besar, tanda tanya, dan tanda seru.', '🔠', {
    mode: 'TEXT', lang: 'id', rounds: 4, targetCpm: [60, 120], showFinger: true,
  }, SENTENCES_ID),
  typing('ketik-peribahasa', 'C', 'L', 'Ketik Peribahasa', 'Mengetik sambil mengenal peribahasa Indonesia dan artinya.', '📜', {
    mode: 'TEXT', lang: 'id', rounds: 4, targetCpm: [80, 150],
  }, PROVERBS_ID),
  typing('ketik-paragraf', 'D', 'L', 'Ketik Paragraf', 'Ujian mengetik: paragraf pengetahuan dalam bahasa Indonesia.', '🏆', {
    mode: 'TEXT', lang: 'id', rounds: 2, targetCpm: [110, 190],
  }, PARAGRAPHS_ID),

  // Bahasa Inggris
  typing('typing-animals', 'A', 'C', 'Type the Word: Animals', 'Ketik nama hewan dalam bahasa Inggris dan dengarkan bunyinya.', '🐱', {
    mode: 'WORDS', lang: 'en', rounds: 8, targetCpm: [25, 60], showFinger: true, speak: true,
  }, DECK_ANIMALS),
  typing('typing-fruits', 'A', 'C', 'Type the Word: Fruits', 'Ketik nama buah dan sayur dalam bahasa Inggris.', '🍎', {
    mode: 'WORDS', lang: 'en', rounds: 8, targetCpm: [25, 60], showFinger: true, speak: true,
  }, DECK_FRUITS),
  typing('typing-school-verbs', 'B', 'D', 'Type the Word: School & Actions', 'Benda sekolah dan kata kerja bahasa Inggris.', '🎒', {
    mode: 'WORDS', lang: 'en', rounds: 12, targetCpm: [45, 100], showFinger: true, speak: true,
  }, [...DECK_SCHOOL, ...DECK_VERBS]),
  typing('typing-computer', 'C', 'L', 'Type the Word: Computers', 'Istilah komputer dalam bahasa Inggris beserta artinya.', '🖥️', {
    mode: 'WORDS', lang: 'en', rounds: 15, targetCpm: [70, 140], speak: true,
  }, WORDS_COMPUTER_EN),
  typing('typing-short-sentences', 'B', 'C', 'Type Short Sentences', 'Kalimat bahasa Inggris pendek dengan huruf kecil.', '✏️', {
    mode: 'TEXT', lang: 'en', rounds: 5, targetCpm: [40, 90], showFinger: true,
  }, SENTENCES_EN_EASY),
  typing('typing-sentences', 'C', 'E', 'Type Full Sentences', 'Kalimat bahasa Inggris dengan huruf besar dan tanda baca.', '🔤', {
    mode: 'TEXT', lang: 'en', rounds: 4, targetCpm: [60, 120], showFinger: true,
  }, SENTENCES_EN),
  typing('typing-proverbs', 'C', 'L', 'Type English Proverbs', 'Mengetik peribahasa Inggris sambil memahami artinya.', '📖', {
    mode: 'TEXT', lang: 'en', rounds: 4, targetCpm: [80, 150],
  }, PROVERBS_EN),
  typing('typing-paragraphs', 'D', 'L', 'Type Paragraphs', 'Ujian mengetik: paragraf pendek bahasa Inggris.', '🏆', {
    mode: 'TEXT', lang: 'en', rounds: 2, targetCpm: [110, 190],
  }, PARAGRAPHS_EN),

  // Mouse
  mouse('mouse-klik', 'A', 'B', 'Mouse 1: Klik', 'Belajar mengarahkan mouse dan menekan tombol kiri.', '👆', {
    tasks: ['CLICK'], rounds: 12, size: 'big', avgSec: [6, 3.5],
  }),
  mouse('mouse-seret', 'A', 'C', 'Mouse 2: Seret & Lepas', 'Seret benda ke tempatnya: sampah ke tong, apel ke keranjang.', '✊', {
    tasks: ['DRAG'], rounds: 10, size: 'big', avgSec: [8, 4.5],
  }),
  mouse('mouse-klik-dua-kali', 'A', 'C', 'Mouse 3: Klik Dua Kali', 'Bedakan klik sekali dan klik dua kali untuk membuka folder.', '📁', {
    tasks: ['CLICK', 'DOUBLE'], rounds: 12, size: 'big', avgSec: [7, 4],
  }),
  mouse('mouse-campuran', 'B', 'D', 'Mouse 4: Semua Gerakan', 'Klik, klik dua kali, klik kanan, dan seret secara bergantian.', '🖱️', {
    tasks: ['CLICK', 'DOUBLE', 'RIGHT', 'DRAG'], rounds: 16, size: 'medium', avgSec: [6, 3.5],
  }),
  mouse('mouse-jitu', 'C', 'L', 'Mouse 5: Si Jitu', 'Sasaran kecil! Uji ketepatan dan kecepatan mousemu.', '🎯', {
    tasks: ['CLICK', 'DOUBLE', 'RIGHT', 'DRAG'], rounds: 20, size: 'small', avgSec: [4, 2.2],
  }),

  // Pengenalan perangkat & pintasan
  set('kartu-perangkat-komputer', 'MEMORY_MATCH', 'A', 'C', 'Kartu Kembar: Perangkat Komputer', 'Cocokkan nama perangkat dengan gambarnya.', '🖨️', { pairMode: 'CUSTOM', pairs: 6 }, PARTS),
  set('kartu-pintasan-keyboard', 'MEMORY_MATCH', 'C', 'L', 'Kartu Kembar: Pintasan Keyboard', 'Hafalkan pintasan penting seperti Ctrl + C dan Ctrl + V.', '⌨️', { pairMode: 'CUSTOM', pairs: 8 }, SHORTCUTS),

  // Arcade
  rain('hujan-huruf', 'A', 'B', 'Hujan Huruf', 'Tekan huruf yang jatuh sebelum menyentuh tanah.', '🌧️', {
    source: 'KEYS', keys: 'abcdefghijklmnopqrstuvwxyz', durationSec: 60, pace: 'slow', hearts: 5,
  }),
  rain('hujan-kata-indonesia', 'B', 'C', 'Hujan Kata: Indonesia', 'Ketik kata bahasa Indonesia yang berjatuhan.', '☔', {
    source: 'WORDS', durationSec: 75, pace: 'slow', hearts: 5,
  }, toIndonesian(DECK_ANIMALS, DECK_FRUITS, DECK_BODY)),
  rain('hujan-kata-inggris', 'B', 'C', 'Word Rain: English', 'Ketik kata bahasa Inggris yang berjatuhan.', '🌦️', {
    source: 'WORDS', durationSec: 75, pace: 'slow', hearts: 5,
  }, [...DECK_ANIMALS, ...DECK_NATURE].filter((c) => c.word.length <= 8)),
  rain('hujan-kata-komputer', 'C', 'E', 'Hujan Kata: Dunia Komputer', 'Istilah komputer berjatuhan lebih cepat.', '⛈️', {
    source: 'WORDS', durationSec: 90, pace: 'normal', hearts: 5,
  }, WORDS_COMPUTER_ID),
  rain('hujan-kata-inggris-cepat', 'D', 'L', 'Word Rain: Fast Typing', 'Kata bahasa Inggris berjatuhan cepat. Seberapa lama kamu bertahan?', '🌪️', {
    source: 'WORDS', durationSec: 90, pace: 'fast', hearts: 5,
  }, [...DECK_TRANSPORT, ...DECK_HOME, ...WORDS_COMPUTER_EN.filter((c) => c.word !== 'phone')].filter((c) => c.word.length <= 10)),
  set('tangkap-input-output', 'CATCHER', 'C', 'E', 'Alat Masukan atau Keluaran?', 'Bedakan perangkat masukan (input) dan keluaran (output) komputer.', '🔌', {
    durationSec: 60, waveSec: 20, pace: 'slow',
    rules: [
      { type: 'CATEGORY', prompt: 'Tangkap alat MASUKAN (input)!', good: ['Keyboard', 'Mouse', 'Mikrofon', 'Pemindai', 'Webcam'], bad: ['Monitor', 'Printer', 'Speaker', 'Proyektor', 'Headphone'] },
      { type: 'CATEGORY', prompt: 'Tangkap alat KELUARAN (output)!', good: ['Monitor', 'Printer', 'Speaker', 'Proyektor', 'Headphone'], bad: ['Keyboard', 'Mouse', 'Mikrofon', 'Pemindai', 'Webcam'] },
    ],
  }),
];
