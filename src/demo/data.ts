// Demo mode data: fictional sample records kept only in this browser.
// Nothing under src/demo may import the Supabase client or any real data source.

export const STORAGE_KEY = "edunest-demo-v1";

export type AttendanceStatus = "present" | "absent" | "late";

export interface DemoStudent {
  id: string;
  roll: string;
  name: string;
}

export interface Homework {
  id: string;
  subject: string;
  title: string;
  details: string;
  due: string; // YYYY-MM-DD
}

export interface Submission {
  homeworkId: string;
  studentId: string;
  note: string;
  score: number | null; // out of 10
}

export interface Exam {
  id: string;
  subject: string;
  title: string;
  date: string;
  maxMarks: number;
  marks: Record<string, number | null>; // studentId -> marks
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  date: string;
  readByParent: boolean;
}

export interface DemoState {
  version: 1;
  students: DemoStudent[];
  attendance: Record<string, Record<string, AttendanceStatus>>; // date -> studentId -> status
  homework: Homework[];
  submissions: Submission[];
  exams: Exam[];
  notices: Notice[];
}

export const SCHOOL_NAME = "Sample Valley School (fictional)";
export const CLASS_NAME = "Class 8-A";
export const TEACHER_NAME = "Ms. Hina Farooq";
/** The student shown in the student and parent views. */
export const FOCUS_STUDENT_ID = "s1";

export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function shift(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

function pastSchoolDays(today: Date, count: number): string[] {
  const out: string[] = [];
  for (let i = 1; out.length < count; i++) {
    const d = shift(today, -i);
    if (d.getDay() !== 0) out.push(isoDate(d));
  }
  return out;
}

// Common first and family names, invented combinations. Not real pupils.
const NAMES = ["Ayesha Noor", "Hamza Raza", "Zainab Malik", "Bilal Ahmed", "Maryam Siddiqui", "Usman Tariq"];

export function createSeed(today: Date = new Date()): DemoState {
  const students = NAMES.map((name, i) => ({ id: `s${i + 1}`, roll: `8A-${String(i + 1).padStart(2, "0")}`, name }));

  const attendance: DemoState["attendance"] = {};
  pastSchoolDays(today, 10).forEach((date, day) => {
    attendance[date] = {};
    students.forEach((s, i) => {
      const k = (day * 3 + i * 5) % 17;
      attendance[date][s.id] = k === 0 ? "absent" : k === 7 ? "late" : "present";
    });
  });

  const homework: Homework[] = [
    { id: "h1", subject: "Mathematics", title: "Linear equations practice", details: "Solve questions 1 to 10 and show your working.", due: isoDate(shift(today, 2)) },
    { id: "h2", subject: "English", title: "Paragraph writing", details: "Write 150 words about a place you would like to visit.", due: isoDate(shift(today, 4)) },
    { id: "h3", subject: "Science", title: "States of matter", details: "List three examples each of solids, liquids and gases.", due: isoDate(shift(today, -3)) },
  ];

  const submissions: Submission[] = [
    { homeworkId: "h3", studentId: "s1", note: "Ice, wood, iron. Water, milk, oil. Air, oxygen, steam.", score: 8 },
    { homeworkId: "h3", studentId: "s2", note: "Completed in my notebook.", score: null },
    { homeworkId: "h1", studentId: "s3", note: "All ten solved.", score: null },
  ];

  const marks = (values: number[]) => Object.fromEntries(students.map((s, i) => [s.id, values[i]]));
  const exams: Exam[] = [
    { id: "e1", subject: "Mathematics", title: "Monthly test", date: isoDate(shift(today, -20)), maxMarks: 50, marks: marks([42, 35, 47, 28, 39, 44]) },
    { id: "e2", subject: "English", title: "Monthly test", date: isoDate(shift(today, -18)), maxMarks: 50, marks: marks([38, 41, 44, 33, 22, 40]) },
    { id: "e3", subject: "Science", title: "Weekly test", date: isoDate(shift(today, -6)), maxMarks: 20, marks: marks([17, 12, 19, 14, 15, 9]) },
  ];

  const notices: Notice[] = [
    { id: "n1", title: "Parent teacher meeting", body: "A sample meeting is planned for next week in the main hall.", date: isoDate(shift(today, -2)), readByParent: false },
    { id: "n2", title: "Library books", body: "Please return borrowed books before the end of the month.", date: isoDate(shift(today, -9)), readByParent: true },
  ];

  return { version: 1, students, attendance, homework, submissions, exams, notices };
}

function isState(x: unknown): x is DemoState {
  const s = x as DemoState | null;
  return !!s && s.version === 1 && Array.isArray(s.students) && Array.isArray(s.homework) &&
    Array.isArray(s.submissions) && Array.isArray(s.exams) && Array.isArray(s.notices) && !!s.attendance;
}

export function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isState(parsed)) return parsed;
    }
  } catch {
    // Unreadable or blocked storage: fall back to fresh sample data.
  }
  return createSeed();
}

export function saveState(state: DemoState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));

export const actions = {
  setAttendance(s: DemoState, date: string, studentId: string, status: AttendanceStatus): DemoState {
    return { ...s, attendance: { ...s.attendance, [date]: { ...s.attendance[date], [studentId]: status } } };
  },
  addHomework(s: DemoState, hw: Omit<Homework, "id">): DemoState {
    return { ...s, homework: [{ ...hw, id: newId("h") }, ...s.homework] };
  },
  submitHomework(s: DemoState, homeworkId: string, studentId: string, note: string): DemoState {
    const others = s.submissions.filter((x) => !(x.homeworkId === homeworkId && x.studentId === studentId));
    return { ...s, submissions: [...others, { homeworkId, studentId, note, score: null }] };
  },
  gradeSubmission(s: DemoState, homeworkId: string, studentId: string, score: number): DemoState {
    return {
      ...s,
      submissions: s.submissions.map((x) =>
        x.homeworkId === homeworkId && x.studentId === studentId ? { ...x, score: clamp(score, 10) } : x,
      ),
    };
  },
  setMark(s: DemoState, examId: string, studentId: string, value: number | null): DemoState {
    return {
      ...s,
      exams: s.exams.map((e) =>
        e.id === examId ? { ...e, marks: { ...e.marks, [studentId]: value === null ? null : clamp(value, e.maxMarks) } } : e,
      ),
    };
  },
  addNotice(s: DemoState, title: string, body: string, today: Date = new Date()): DemoState {
    return { ...s, notices: [{ id: newId("n"), title, body, date: isoDate(today), readByParent: false }, ...s.notices] };
  },
  markNoticeRead(s: DemoState, id: string): DemoState {
    return { ...s, notices: s.notices.map((n) => (n.id === id ? { ...n, readByParent: true } : n)) };
  },
};

export function attendanceSummary(s: DemoState, studentId?: string) {
  const counts = { present: 0, absent: 0, late: 0 };
  Object.values(s.attendance).forEach((day) => {
    Object.entries(day).forEach(([id, status]) => {
      if (!studentId || id === studentId) counts[status]++;
    });
  });
  const total = counts.present + counts.absent + counts.late;
  // Late still counts as attended.
  const rate = total ? Math.round(((counts.present + counts.late) / total) * 100) : 0;
  return { ...counts, total, rate };
}

export function examAverage(s: DemoState, studentId?: string, examId?: string): number | null {
  let got = 0;
  let max = 0;
  s.exams.filter((e) => !examId || e.id === examId).forEach((e) => {
    Object.entries(e.marks).forEach(([id, m]) => {
      if (m !== null && (!studentId || id === studentId)) {
        got += m;
        max += e.maxMarks;
      }
    });
  });
  return max ? Math.round((got / max) * 1000) / 10 : null;
}
