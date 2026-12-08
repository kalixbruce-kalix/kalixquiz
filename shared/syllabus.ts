// ── Samacheer Kalvi syllabus structure (Tamil Nadu State Board) ──────────────
//
// This file is the STRUCTURE ONLY: which classes exist, which subjects each
// class has, and every lesson/chapter in each subject. It contains no questions.
//
// The app now covers CLASS 12 ONLY, with exactly four subjects: Physics,
// Chemistry, Mathematics and Computer Science. Class 10 and Class 11 were
// removed, along with every other Class 12 subject (Tamil, English, Botany,
// Zoology, Computer Applications, Commerce, Accountancy, Economics, Business
// Mathematics).
//
// Every subject and lesson name below is taken from the Tamil Nadu Samacheer
// Kalvi textbooks (SCERT / TN Textbook Corporation) as published for the
// 2019-revised syllabus. Nothing here is invented.
//
// A lesson's `key` is its stable identity across the whole app and the database:
//   `${classNo}-${subjectSlug}-${lessonNo}`   e.g. "12-physics-1"
// Question banks are attached to lesson keys, so a lesson with no bank yet
// simply reports 0 questions and is shown as "Questions not loaded yet" —
// never filled in with made-up questions.

export type Lesson = {
  /** Lesson/chapter number as printed in the textbook. */
  no: number;
  /** Lesson title as printed in the textbook. */
  title: string;
  /** Stable id used by the API, the database and the URL. */
  key: string;
};

export type Subject = {
  /** URL-safe id, unique within its class. */
  slug: string;
  /** Full subject name. */
  name: string;
  /** Short label for chips and table cells. */
  short: string;
  lessons: Lesson[];
};

export type ClassLevel = {
  no: 12;
  /** e.g. "Class 12" */
  label: string;
  /** e.g. "HSC" */
  stage: string;
  subjects: Subject[];
};

/** Build a subject's lesson list from an ordered array of titles. */
function lessons(classNo: number, slug: string, titles: string[]): Lesson[] {
  return titles.map((title, i) => ({
    no: i + 1,
    title,
    key: `${classNo}-${slug}-${i + 1}`,
  }));
}

// ── Class 12 (HSC) ──────────────────────────────────────────────────────────

const C12_PHYSICS = [
  "Electrostatics",
  "Current Electricity",
  "Magnetism and Magnetic Effects of Electric Current",
  "Electromagnetic Induction and Alternating Current",
  "Electromagnetic Waves",
  "Ray Optics",
  "Wave Optics",
  "Dual Nature of Radiation and Matter",
  "Atomic and Nuclear Physics",
  "Electronics and Communication",
  "Recent Developments in Physics",
];

const C12_CHEMISTRY = [
  "Metallurgy",
  "p-Block Elements – I",
  "p-Block Elements – II",
  "Transition and Inner Transition Elements",
  "Coordination Chemistry",
  "Solid State",
  "Chemical Kinetics",
  "Ionic Equilibrium",
  "Electro Chemistry",
  "Surface Chemistry",
  "Hydroxy Compounds and Ethers",
  "Carbonyl Compounds and Carboxylic Acids",
  "Organic Nitrogen Compounds",
  "Biomolecules",
  "Chemistry in Everyday Life",
];

const C12_MATHS = [
  "Applications of Matrices and Determinants",
  "Complex Numbers",
  "Theory of Equations",
  "Inverse Trigonometric Functions",
  "Two Dimensional Analytical Geometry-II",
  "Applications of Vector Algebra",
  "Applications of Differential Calculus",
  "Differentials and Partial Derivatives",
  "Applications of Integration",
  "Ordinary Differential Equations",
  "Probability Distributions",
  "Discrete Mathematics",
];

// ── The syllabus ────────────────────────────────────────────────────────────

// Class 12 Computer Science — the 16 chapters the supplied PDF covers.
const C12_CS = [
  "Function",
  "Data Abstraction",
  "Scoping",
  "Algorithmic Strategies",
  "Python – Variables and Operators",
  "Control Structures",
  "Python Functions",
  "Strings and String Manipulation",
  "Lists, Tuples, Sets and Dictionary",
  "Python Classes and Objects",
  "Database Concepts",
  "Structured Query Language (SQL)",
  "Python and CSV Files",
  "Importing C++ Programs in Python",
  "Data Manipulation through SQL",
  "Data Visualization using Pyplot",
];

export const CLASSES: ClassLevel[] = [
  {
    no: 12,
    label: "Class 12",
    stage: "HSC",
    subjects: [
      { slug: "physics", name: "Physics", short: "Physics", lessons: lessons(12, "physics", C12_PHYSICS) },
      {
        slug: "chemistry",
        name: "Chemistry",
        short: "Chemistry",
        lessons: lessons(12, "chemistry", C12_CHEMISTRY),
      },
      {
        slug: "mathematics",
        name: "Mathematics",
        short: "Maths",
        lessons: lessons(12, "mathematics", C12_MATHS),
      },
      {
        slug: "computer-science",
        name: "Computer Science",
        short: "Comp Sci",
        lessons: lessons(12, "computer-science", C12_CS),
      },
    ],
  },
];

// ── Lookups ─────────────────────────────────────────────────────────────────

const LESSON_INDEX = new Map<string, { lesson: Lesson; subject: Subject; klass: ClassLevel }>();
for (const klass of CLASSES) {
  for (const subject of klass.subjects) {
    for (const lesson of subject.lessons) {
      LESSON_INDEX.set(lesson.key, { lesson, subject, klass });
    }
  }
}

export const ALL_LESSONS = [...LESSON_INDEX.keys()];

export function findLesson(key: string) {
  return LESSON_INDEX.get(key) ?? null;
}

export function findClass(no: number) {
  return CLASSES.find((c) => c.no === no) ?? null;
}

export function findSubject(classNo: number, slug: string) {
  return findClass(classNo)?.subjects.find((s) => s.slug === slug) ?? null;
}

/** Total lessons across every class and subject. */
export const TOTAL_LESSONS = ALL_LESSONS.length;

/** Total subjects across every class. */
export const TOTAL_SUBJECTS = CLASSES.reduce((n, c) => n + c.subjects.length, 0);

/**
 * Human label for a set of lesson keys.
 * [] → "All lessons"; one → "Class 12 · Physics · Ch 3 · Magnetism…";
 * several → "3 lessons · Class 12 Physics".
 */
export function lessonsLabel(keys: string[] | null | undefined): string {
  const list = [...new Set(keys ?? [])];
  if (list.length === 0) return "All lessons";
  if (list.length === 1) {
    const found = findLesson(list[0]);
    if (!found) return "1 lesson";
    return `${found.klass.label} · ${found.subject.name} · Ch ${found.lesson.no} · ${found.lesson.title}`;
  }
  // Group by class+subject so a mixed selection still reads sensibly.
  const groups = new Map<string, number>();
  for (const key of list) {
    const found = findLesson(key);
    if (!found) continue;
    const label = `${found.klass.label} ${found.subject.name}`;
    groups.set(label, (groups.get(label) ?? 0) + 1);
  }
  const parts = [...groups.entries()].map(([label, n]) => `${label} (${n})`);
  return `${list.length} lessons · ${parts.join(", ")}`;
}

/** Short label for a table cell: "All", "12 Physics Ch 3", "3 lessons". */
export function lessonsShort(keys: string[] | null | undefined): string {
  const list = [...new Set(keys ?? [])];
  if (list.length === 0) return "All";
  if (list.length === 1) {
    const found = findLesson(list[0]);
    if (!found) return "1 lesson";
    return `${found.klass.no} ${found.subject.short} Ch ${found.lesson.no}`;
  }
  return `${list.length} lessons`;
}

/** Parse a comma-separated lesson-key list, dropping anything unknown. */
export function parseLessonKeys(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => LESSON_INDEX.has(s));
}
