import { pgTable, text, integer, boolean, primaryKey } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  username: text('username').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['SUPER_ADMIN', 'ADMIN', 'USER'] }).notNull().default('USER'),
  isActive: boolean('is_active').notNull().default(true),
  isParent: boolean('is_parent').notNull().default(false), // akun orang tua (punya akses dasbor orang tua)
  gradeLevel: integer('grade_level'), // 1-12 = SD 1 s.d. SMA 12, 13 = Lanjut/Umum
  parentId: text('parent_id'), // akun orang tua (relasi orang tua-anak)
  dailyGameMinutes: integer('daily_game_minutes'), // batas bermain per hari (diatur orang tua), null = tanpa batas
  tokenVersion: integer('token_version').notNull().default(1), // versi token sesi; increment saat reset password/nonaktif untuk cabut sesi aktif
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP::text`),
});

export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  orderIndex: integer('order_index').notNull().default(0),
});

export const topics = pgTable('topics', {
  id: text('id').primaryKey(),
  categoryId: text('category_id')
    .notNull()
    .references(() => categories.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
});

export const questions = pgTable('questions', {
  id: text('id').primaryKey(),
  topicId: text('topic_id')
    .notNull()
    .references(() => topics.id, { onDelete: 'cascade' }),
  type: text('type', { enum: ['SINGLE_CHOICE', 'MULTI_CHOICE', 'GRADED_SCALE', 'ESSAY'] })
    .notNull()
    .default('SINGLE_CHOICE'),
  contentMarkdown: text('content_markdown').notNull(),
  imageUrl: text('image_url'),
  // Soal uraian (ESSAY): JSON EssayAnswerKey { accepted: string[], unit? } — HARAM dikirim ke klien saat ujian
  answerKey: text('answer_key'),
  explanationMarkdown: text('explanation_markdown'),
  explanationImageUrl: text('explanation_image_url'),
  difficulty: text('difficulty', { enum: ['EASY', 'MEDIUM', 'HARD', 'HOTS'] })
    .notNull()
    .default('MEDIUM'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP::text`),
});

export const questionOptions = pgTable('question_options', {
  id: text('id').primaryKey(),
  questionId: text('question_id')
    .notNull()
    .references(() => questions.id, { onDelete: 'cascade' }),
  label: text('label').notNull(), // A, B, C, D, E
  contentMarkdown: text('content_markdown').notNull(),
  imageUrl: text('image_url'),
  isCorrect: boolean('is_correct').notNull().default(false),
  scoreValue: integer('score_value').notNull().default(0),
  orderIndex: integer('order_index').notNull().default(0),
});

export const examPackages = pgTable('exam_packages', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  categoryId: text('category_id')
    .notNull()
    .references(() => categories.id, { onDelete: 'cascade' }),
  type: text('type', { enum: ['SIMULATION', 'PRACTICE'] })
    .notNull()
    .default('SIMULATION'),
  durationMinutes: integer('duration_minutes').notNull().default(60),
  shuffleQuestions: boolean('shuffle_questions').notNull().default(false),
  shuffleOptions: boolean('shuffle_options').notNull().default(false),
  passingGradeRules: text('passing_grade_rules'), // JSON string
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP::text`),
});

export const packageQuestions = pgTable(
  'package_questions',
  {
    packageId: text('package_id')
      .notNull()
      .references(() => examPackages.id, { onDelete: 'cascade' }),
    questionId: text('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    orderIndex: integer('order_index').notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.packageId, table.questionId] }),
  ]
);

export const attempts = pgTable('attempts', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  packageId: text('package_id')
    .notNull()
    .references(() => examPackages.id, { onDelete: 'cascade' }),
  startedAt: text('started_at').notNull(),
  finishedAt: text('finished_at'),
  scoreTotal: integer('score_total').notNull().default(0),
  scoreBreakdown: text('score_breakdown'), // JSON string
  isPassed: boolean('is_passed').notNull().default(false),
  status: text('status', { enum: ['IN_PROGRESS', 'PAUSED', 'COMPLETED', 'TIMED_OUT'] })
    .notNull()
    .default('IN_PROGRESS'),
  remainingSeconds: integer('remaining_seconds'),
  // Awal segmen waktu berjalan (saat mulai / dilanjutkan). Dipakai server menghitung sisa waktu.
  segmentStartedAt: text('segment_started_at'),
  // Diisi saat akun anak menghapus hasilnya: masuk sampah, menunggu konfirmasi orang tua/admin
  deletedAt: text('deleted_at'),
});

export const attemptAnswers = pgTable('attempt_answers', {
  id: text('id').primaryKey(),
  attemptId: text('attempt_id')
    .notNull()
    .references(() => attempts.id, { onDelete: 'cascade' }),
  questionId: text('question_id')
    .notNull()
    .references(() => questions.id, { onDelete: 'cascade' }),
  selectedOptionIds: text('selected_option_ids'), // JSON array of string IDs e.g. ["opt_id"]
  answerText: text('answer_text'), // soal uraian: JSON EssayAnswer { known, asked, work, final }
  scoreAwarded: integer('score_awarded').notNull().default(0),
  isDoubtful: boolean('is_doubtful').notNull().default(false),
  answeredAt: text('answered_at').notNull().default(sql`CURRENT_TIMESTAMP::text`),
});

// ─── Pustaka Belajar (Learning Content) ─────────────────────────────────────

export const subjects = pgTable('subjects', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  icon: text('icon'), // emoji
  orderIndex: integer('order_index').notNull().default(0),
});

export const learningContents = pgTable('learning_contents', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  subjectId: text('subject_id')
    .notNull()
    .references(() => subjects.id, { onDelete: 'cascade' }),
  type: text('type', {
    enum: ['DAILY_READING', 'STORY', 'ENCYCLOPEDIA', 'COMIC', 'SPEECH', 'LESSON'],
  }).notNull(),
  phaseMin: text('phase_min', { enum: ['A', 'B', 'C', 'D', 'E', 'F', 'L'] }).notNull(),
  phaseMax: text('phase_max', { enum: ['A', 'B', 'C', 'D', 'E', 'F', 'L'] }).notNull(),
  cefrLevel: text('cefr_level'), // PRE_A1, A1, A2, B1, B2, C1
  theme: text('theme'),
  title: text('title').notNull(),
  titleTranslation: text('title_translation'),
  summary: text('summary'),
  coverEmoji: text('cover_emoji'),
  coverImageUrl: text('cover_image_url'),
  segmentsJson: text('segments_json'), // JSON: ContentSegment[] (kalimat + terjemahan / teks Arab)
  bodyMarkdown: text('body_markdown'),
  readingMinutes: integer('reading_minutes').notNull().default(3),
  orderIndex: integer('order_index').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP::text`),
  editedAt: text('edited_at'), // diisi saat diubah lewat editor admin; seeder tidak menimpa konten ini
});

export const contentVocab = pgTable('content_vocab', {
  id: text('id').primaryKey(),
  contentId: text('content_id')
    .notNull()
    .references(() => learningContents.id, { onDelete: 'cascade' }),
  word: text('word').notNull(),
  forms: text('forms'), // JSON string[]: bentuk lain yang ikut di-highlight (cats, ran, ...)
  partOfSpeech: text('part_of_speech'),
  meaning: text('meaning').notNull(),
  example: text('example'),
  emoji: text('emoji'),
  orderIndex: integer('order_index').notNull().default(0),
});

export const contentGrammarNotes = pgTable('content_grammar_notes', {
  id: text('id').primaryKey(),
  contentId: text('content_id')
    .notNull()
    .references(() => learningContents.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  pattern: text('pattern'),
  explanation: text('explanation').notNull(),
  examples: text('examples'), // JSON string[] (kutipan kalimat dari bacaan)
  orderIndex: integer('order_index').notNull().default(0),
});

export const contentQuizItems = pgTable('content_quiz_items', {
  id: text('id').primaryKey(),
  contentId: text('content_id')
    .notNull()
    .references(() => learningContents.id, { onDelete: 'cascade' }),
  prompt: text('prompt').notNull(),
  options: text('options').notNull(), // JSON string[]
  correctIndex: integer('correct_index').notNull(),
  explanation: text('explanation'),
  orderIndex: integer('order_index').notNull().default(0),
});

export const readingProgress = pgTable(
  'reading_progress',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    contentId: text('content_id')
      .notNull()
      .references(() => learningContents.id, { onDelete: 'cascade' }),
    completedAt: text('completed_at').notNull(),
    readDate: text('read_date').notNull(), // YYYY-MM-DD (Asia/Jakarta) untuk streak harian
    quizScore: integer('quiz_score').notNull().default(0),
    quizTotal: integer('quiz_total').notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.userId, table.contentId] })]
);

// ─── Bermain (Game Edukasi) ─────────────────────────────────────────────────

const PHASE_ENUM = ['A', 'B', 'C', 'D', 'E', 'F', 'L'] as const;

export const gameSets = pgTable('game_sets', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  engine: text('engine', {
    enum: [
      'MATH_SPRINT',
      'MEMORY_MATCH',
      'CROSSMATH',
      'CROSSWORD',
      'VOCAB_PICTURE',
      'QURAN_AYAT',
      'BALLOON_POP',
      'CATCHER',
      'LANE_RUNNER',
      'TOWER_DEFENSE',
      'TYPING',
      'MOUSE_SKILL',
      'TYPING_RAIN',
    ],
  }).notNull(),
  subjectId: text('subject_id')
    .notNull()
    .references(() => subjects.id, { onDelete: 'cascade' }),
  phaseMin: text('phase_min', { enum: PHASE_ENUM }).notNull(),
  phaseMax: text('phase_max', { enum: PHASE_ENUM }).notNull(),
  title: text('title').notNull(),
  description: text('description'),
  coverEmoji: text('cover_emoji'),
  configJson: text('config_json').notNull(), // parameter engine (rentang angka, durasi, ambang bintang)
  itemsJson: text('items_json'), // data kurasi: pasangan kartu, dek kata, kata + tata letak TTS
  orderIndex: integer('order_index').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP::text`),
  editedAt: text('edited_at'), // diisi saat diubah lewat panel admin; seeder tidak menimpa tanpa --force
});

export const gameSessions = pgTable('game_sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  gameSetId: text('game_set_id')
    .notNull()
    .references(() => gameSets.id, { onDelete: 'cascade' }),
  seed: integer('seed').notNull(),
  context: text('context'), // mis. slug bacaan untuk kartu kosakata bacaan
  stateJson: text('state_json'), // data sesi di server: ronde kosakata, jumlah bantuan TTS
  startedAt: text('started_at').notNull(),
  finishedAt: text('finished_at'),
  playDate: text('play_date').notNull(), // YYYY-MM-DD (Asia/Jakarta) untuk streak & batas harian
  score: integer('score').notNull().default(0),
  correct: integer('correct').notNull().default(0),
  total: integer('total').notNull().default(0),
  durationMs: integer('duration_ms'),
  stars: integer('stars').notNull().default(0),
  status: text('status', { enum: ['IN_PROGRESS', 'COMPLETED', 'REJECTED'] })
    .notNull()
    .default('IN_PROGRESS'),
});

export const gameProgress = pgTable(
  'game_progress',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    gameSetId: text('game_set_id')
      .notNull()
      .references(() => gameSets.id, { onDelete: 'cascade' }),
    bestScore: integer('best_score').notNull().default(0),
    bestStars: integer('best_stars').notNull().default(0),
    plays: integer('plays').notNull().default(0),
    lastPlayedAt: text('last_played_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.gameSetId] })]
);

export const vocabMastery = pgTable(
  'vocab_mastery',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    wordKey: text('word_key').notNull(), // 'en:cat'
    box: integer('box').notNull().default(1), // 1–5 (Leitner)
    dueDate: text('due_date').notNull(), // YYYY-MM-DD
    correctCount: integer('correct_count').notNull().default(0),
    wrongCount: integer('wrong_count').notNull().default(0),
    lastSeenAt: text('last_seen_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.wordKey] })]
);
