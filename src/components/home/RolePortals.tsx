import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Crown, UserPlus, Users, type LucideIcon } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  attendanceSummary, createSeed, examAverage, CLASS_NAME, FOCUS_STUDENT_ID, SCHOOL_NAME,
  type AttendanceStatus,
} from "@/demo/data";

type RoleKey = "student" | "teacher" | "parent" | "principal";

interface RoleDef {
  key: RoleKey;
  title: string;
  blurb: string;
  teaser: string;
  icon: LucideIcon;
  tint: string;
}

const ROLES: RoleDef[] = [
  { key: "student", title: "Student", blurb: "Homework, attendance, marks and notices in one view.", teaser: "See what is due this week", icon: Users, tint: "bg-sky-500" },
  { key: "teacher", title: "Teacher", blurb: "Take attendance, set and grade homework, enter marks.", teaser: "See the roll call screen", icon: BookOpen, tint: "bg-orange-500" },
  { key: "parent", title: "Parent", blurb: "Follow a child's progress and read school notices.", teaser: "See a child's week at a glance", icon: UserPlus, tint: "bg-violet-500" },
  { key: "principal", title: "Principal", blurb: "Class overview and school announcements.", teaser: "See the school overview", icon: Crown, tint: "bg-slate-600" },
];

const pill: Record<AttendanceStatus, string> = {
  present: "bg-green-100 text-green-900",
  absent: "bg-red-100 text-red-900",
  late: "bg-amber-100 text-amber-900",
};

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="text-2xl font-extrabold text-slate-900">{value}</div>
      <div className="text-xs font-medium text-slate-700">{label}</div>
    </div>
  );
}

function Row({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <li className="flex items-center justify-between gap-3 py-2 text-sm text-slate-900">
      <span className="min-w-0 truncate">{left}</span>
      <span className="shrink-0">{right}</span>
    </li>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-700">{title}</p>
      {children}
    </div>
  );
}

function Preview({ role }: { role: RoleKey }) {
  const seed = useMemo(() => createSeed(), []);
  const me = seed.students.find((s) => s.id === FOCUS_STUDENT_ID)!;
  const mine = attendanceSummary(seed, FOCUS_STUDENT_ID);
  const cls = attendanceSummary(seed);
  const latestDay = Object.keys(seed.attendance).sort().reverse()[0];
  const unread = seed.notices.filter((n) => !n.readByParent).length;
  const ungraded = seed.submissions.filter((s) => s.score === null).length;

  const homework = (
    <Block title="Homework">
      <ul className="divide-y divide-slate-200">
        {seed.homework.map((h) => {
          const sub = seed.submissions.find((s) => s.homeworkId === h.id && s.studentId === FOCUS_STUDENT_ID);
          return (
            <Row
              key={h.id}
              left={<><span className="font-semibold">{h.subject}</span> <span className="text-slate-700">{h.title}</span></>}
              right={<span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-900">{sub ? (sub.score === null ? "Submitted" : `Graded ${sub.score}/10`) : "Due " + h.due.slice(5)}</span>}
            />
          );
        })}
      </ul>
    </Block>
  );

  const marks = (studentId?: string) => (
    <Block title="Marks">
      <ul className="divide-y divide-slate-200">
        {seed.exams.map((e) => (
          <Row key={e.id} left={<span className="font-semibold">{e.subject}</span>} right={<span className="font-bold">{studentId ? `${e.marks[studentId]}/${e.maxMarks}` : `${examAverage(seed, undefined, e.id)}%`}</span>} />
        ))}
      </ul>
    </Block>
  );

  let body: ReactNode;
  if (role === "student") {
    body = (
      <>
        <div className="grid grid-cols-2 gap-3">
          <Mini label="Attendance, last 10 school days" value={`${mine.rate}%`} />
          <Mini label="Homework items" value={String(seed.homework.length)} />
        </div>
        {homework}
        {marks(FOCUS_STUDENT_ID)}
      </>
    );
  } else if (role === "teacher") {
    body = (
      <>
        <div className="grid grid-cols-2 gap-3">
          <Mini label="Students in class" value={String(seed.students.length)} />
          <Mini label="Submissions to grade" value={String(ungraded)} />
        </div>
        <Block title={`Roll call, ${latestDay}`}>
          <ul className="divide-y divide-slate-200">
            {seed.students.slice(0, 5).map((s) => (
              <Row key={s.id} left={s.name} right={<span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${pill[seed.attendance[latestDay][s.id]]}`}>{seed.attendance[latestDay][s.id]}</span>} />
            ))}
          </ul>
        </Block>
        {marks()}
      </>
    );
  } else if (role === "parent") {
    body = (
      <>
        <div className="grid grid-cols-2 gap-3">
          <Mini label={`${me.name}, attendance`} value={`${mine.rate}%`} />
          <Mini label="Unread notices" value={String(unread)} />
        </div>
        <Block title="Notices">
          <ul className="divide-y divide-slate-200">
            {seed.notices.map((n) => <Row key={n.id} left={n.title} right={<span className="text-xs font-semibold text-slate-700">{n.readByParent ? "Read" : "New"}</span>} />)}
          </ul>
        </Block>
        {marks(FOCUS_STUDENT_ID)}
      </>
    );
  } else {
    body = (
      <>
        <div className="grid grid-cols-2 gap-3">
          <Mini label="Class attendance" value={`${cls.rate}%`} />
          <Mini label="Class exam average" value={`${examAverage(seed)}%`} />
        </div>
        <Block title={CLASS_NAME}>
          <ul className="divide-y divide-slate-200">
            <Row left="Students" right={<span className="font-bold">{seed.students.length}</span>} />
            <Row left="Homework items" right={<span className="font-bold">{seed.homework.length}</span>} />
            <Row left="Exams recorded" right={<span className="font-bold">{seed.exams.length}</span>} />
          </ul>
        </Block>
        <Block title="Announcements">
          <ul className="divide-y divide-slate-200">
            {seed.notices.map((n) => <Row key={n.id} left={n.title} right={<span className="text-xs text-slate-700">{n.date.slice(5)}</span>} />)}
          </ul>
        </Block>
      </>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-300 bg-slate-100 shadow-lg" data-testid="role-preview">
      <div className="flex items-center gap-1.5 border-b border-slate-300 bg-white px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
        <span className="ml-2 truncate text-xs font-medium text-slate-700">{SCHOOL_NAME}</span>
      </div>
      <div className="space-y-3 p-3">{body}</div>
    </div>
  );
}

export function RolePortals() {
  const [open, setOpen] = useState<RoleKey | null>(null);
  const active = ROLES.find((r) => r.key === open);

  return (
    <>
      <ul
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4"
        aria-label="Role portals"
      >
        {ROLES.map((r) => (
          <li key={r.key} className="w-[78%] shrink-0 snap-center sm:w-auto">
            <button
              type="button"
              onClick={() => setOpen(r.key)}
              aria-haspopup="dialog"
              className="group relative flex h-full min-h-[320px] w-full flex-col overflow-hidden rounded-3xl bg-white p-6 text-left text-slate-900 shadow-xl transition duration-300 hover:-translate-y-2 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${r.tint} shadow-lg transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none`}>
                <r.icon className="h-8 w-8 text-white" aria-hidden="true" />
              </span>
              <span className="text-3xl font-extrabold tracking-tight">{r.title}</span>
              <span className="mt-2 flex-1 text-base leading-relaxed text-slate-800">{r.blurb}</span>
              <span className="mt-5 flex items-center gap-2 text-base font-bold text-sky-900">
                <span className="relative block h-6 overflow-hidden">
                  <span className="block transition-transform duration-300 group-hover:-translate-y-6 motion-reduce:transition-none">Preview dashboard</span>
                  <span className="block transition-transform duration-300 group-hover:-translate-y-6 motion-reduce:transition-none">{r.teaser}</span>
                </span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-center text-sm text-sky-100 sm:hidden">Swipe for more roles</p>

      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          {active && (
            <div className="space-y-4 pt-4">
              <div>
                <SheetTitle className="text-2xl font-extrabold">{active.title} dashboard</SheetTitle>
                <SheetDescription className="text-sm text-foreground/80">
                  Preview built from the demo's sample records. Fictional school, no real students.
                </SheetDescription>
              </div>
              <Preview role={active.key} />
              <Button asChild size="lg" className="h-12 w-full text-base">
                <Link to={`/demo/${active.key}`}>Open the {active.title.toLowerCase()} demo <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
