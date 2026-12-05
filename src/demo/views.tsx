import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Crown, UserPlus, Users } from "lucide-react";
import { RoleCard } from "@/components/RoleCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { calculateGrade, calculatePercentage, formatPercentage, getGradeColors } from "@/utils/grades";
import { PageTitle, Section, Stat, useDemo } from "./DemoShell";
import {
  actions, attendanceSummary, examAverage, isoDate,
  CLASS_NAME, FOCUS_STUDENT_ID, TEACHER_NAME,
  type AttendanceStatus, type Homework,
} from "./data";

const pct = (n: number | null) => (n === null ? "-" : `${n}%`);

const statusClass: Record<AttendanceStatus, string> = {
  present: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  absent: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  late: "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-300",
};

function StatusPill({ status }: { status: AttendanceStatus }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusClass[status]}`}>{status}</span>;
}

const tabList = "flex flex-wrap h-auto justify-start gap-1";

export function Overview() {
  return (
    <>
      <PageTitle
        title="Try the portal without an account"
        subtitle="Pick a role. Changes you make are saved in this browser and show up in the other roles."
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <RoleCard title="Student" description="Homework, attendance, marks and notices" icon={Users} href="/demo/student" colorClass="bg-role-student" />
        <RoleCard title="Teacher" description="Mark attendance, set and grade homework, enter marks" icon={BookOpen} href="/demo/teacher" colorClass="bg-role-teacher" />
        <RoleCard title="Parent" description="Follow a child's progress and read notices" icon={UserPlus} href="/demo/parent" colorClass="bg-role-parent" />
        <RoleCard title="Principal" description="Class overview and school announcements" icon={Crown} href="/demo/principal" colorClass="bg-role-principal" />
      </div>
      <Section title="What the demo covers">
        <p className="text-sm text-muted-foreground">
          This is a simplified walkthrough with its own screens and fictional records. It does not connect to the real
          portal, its database or its sign-in. Features such as chat, file uploads, exports and user management are not
          part of the demo.
        </p>
        <p className="text-sm">
          <Link to="/" className="text-primary underline">Back to the home page</Link>
        </p>
      </Section>
    </>
  );
}

function AttendanceList({ studentId }: { studentId: string }) {
  const { state } = useDemo();
  const sum = attendanceSummary(state, studentId);
  const days = Object.keys(state.attendance).sort().reverse().filter((d) => state.attendance[d][studentId]);
  return (
    <Section title="Attendance">
      <p className="text-sm text-muted-foreground">
        {sum.present} present, {sum.late} late, {sum.absent} absent. Late counts as attended.
      </p>
      <Progress value={sum.rate} aria-label="Attendance rate" />
      <ul className="divide-y">
        {days.map((d) => (
          <li key={d} className="flex items-center justify-between py-2 text-sm">
            <span>{d}</span>
            <StatusPill status={state.attendance[d][studentId]} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function MarksList({ studentId }: { studentId: string }) {
  const { state } = useDemo();
  return (
    <Section title="Marks">
      <ul className="divide-y">
        {state.exams.map((e) => {
          const m = e.marks[studentId] ?? null;
          const p = calculatePercentage(m, e.maxMarks);
          const g = getGradeColors(calculateGrade(p));
          return (
            <li key={e.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span>
                <span className="font-medium">{e.subject}</span>
                <span className="block text-muted-foreground">{e.title}, {e.date}</span>
              </span>
              <span className="flex items-center gap-2 text-right">
                <span>{m === null ? "Not entered" : `${m}/${e.maxMarks} (${formatPercentage(p)})`}</span>
                <span className={`rounded px-2 py-0.5 font-bold ${g.color} ${g.bgColor}`}>{g.grade}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function HomeworkCard({ hw, studentId, canSubmit }: { hw: Homework; studentId: string; canSubmit: boolean }) {
  const { state, update } = useDemo();
  const sub = state.submissions.find((s) => s.homeworkId === hw.id && s.studentId === studentId);
  const [note, setNote] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    update((s) => actions.submitHomework(s, hw.id, studentId, note.trim()));
  };
  return (
    <div className="rounded-lg border p-3 space-y-2" data-testid={`homework-${hw.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-medium">{hw.title}</p>
          <p className="text-xs text-muted-foreground">{hw.subject}, due {hw.due}</p>
        </div>
        <Badge variant={sub ? "default" : "outline"}>
          {!sub ? "Not submitted" : sub.score === null ? "Submitted" : `Graded ${sub.score}/10`}
        </Badge>
      </div>
      <p className="text-sm">{hw.details}</p>
      {sub && <p className="text-sm text-muted-foreground break-words">Answer: {sub.note}</p>}
      {!sub && canSubmit && (
        <form onSubmit={submit} className="space-y-2">
          <Label htmlFor={`ans-${hw.id}`} className="sr-only">Your answer for {hw.title}</Label>
          <Textarea id={`ans-${hw.id}`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Type your answer" maxLength={500} />
          <Button type="submit" size="sm" disabled={!note.trim()}>Submit homework</Button>
        </form>
      )}
    </div>
  );
}

function Notices({ parent = false }: { parent?: boolean }) {
  const { state, update } = useDemo();
  return (
    <Section title="Notices">
      {state.notices.map((n) => (
        <div key={n.id} className="rounded-lg border p-3 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium break-words">{n.title}</p>
            <span className="text-xs text-muted-foreground">{n.date}</span>
          </div>
          <p className="text-sm break-words">{n.body}</p>
          {parent && (n.readByParent
            ? <p className="text-xs text-muted-foreground">Marked as read</p>
            : <Button size="sm" variant="outline" onClick={() => update((s) => actions.markNoticeRead(s, n.id))}>Mark as read</Button>)}
        </div>
      ))}
    </Section>
  );
}

function StudentSummary({ studentId }: { studentId: string }) {
  const { state } = useDemo();
  const pending = state.homework.filter((h) => !state.submissions.some((s) => s.homeworkId === h.id && s.studentId === studentId)).length;
  return (
    <div className="grid grid-cols-3 gap-3">
      <Stat label="Attendance" value={pct(attendanceSummary(state, studentId).rate)} />
      <Stat label="Exam average" value={pct(examAverage(state, studentId))} />
      <Stat label="Homework to do" value={pending} />
    </div>
  );
}

export function StudentView() {
  const { state } = useDemo();
  const me = state.students.find((s) => s.id === FOCUS_STUDENT_ID) ?? state.students[0];
  return (
    <>
      <PageTitle title="Student dashboard" subtitle={`${me.name}, ${me.roll}, ${CLASS_NAME}`} />
      <StudentSummary studentId={me.id} />
      <Tabs defaultValue="homework">
        <TabsList className={tabList}>
          <TabsTrigger value="homework">Homework</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="marks">Marks</TabsTrigger>
          <TabsTrigger value="notices">Notices</TabsTrigger>
        </TabsList>
        <TabsContent value="homework">
          <Section title="Homework">
            {state.homework.map((h) => <HomeworkCard key={h.id} hw={h} studentId={me.id} canSubmit />)}
          </Section>
        </TabsContent>
        <TabsContent value="attendance"><AttendanceList studentId={me.id} /></TabsContent>
        <TabsContent value="marks"><MarksList studentId={me.id} /></TabsContent>
        <TabsContent value="notices"><Notices /></TabsContent>
      </Tabs>
    </>
  );
}

export function ParentView() {
  const { state } = useDemo();
  const child = state.students.find((s) => s.id === FOCUS_STUDENT_ID) ?? state.students[0];
  const unread = state.notices.filter((n) => !n.readByParent).length;
  return (
    <>
      <PageTitle title="Parent dashboard" subtitle={`Child: ${child.name}, ${CLASS_NAME}. ${unread} unread notice(s).`} />
      <StudentSummary studentId={child.id} />
      <Tabs defaultValue="academics">
        <TabsList className={tabList}>
          <TabsTrigger value="academics">Marks</TabsTrigger>
          <TabsTrigger value="homework">Homework</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="notices">Notices</TabsTrigger>
        </TabsList>
        <TabsContent value="academics"><MarksList studentId={child.id} /></TabsContent>
        <TabsContent value="homework">
          <Section title="Homework">
            {state.homework.map((h) => <HomeworkCard key={h.id} hw={h} studentId={child.id} canSubmit={false} />)}
          </Section>
        </TabsContent>
        <TabsContent value="attendance"><AttendanceList studentId={child.id} /></TabsContent>
        <TabsContent value="notices"><Notices parent /></TabsContent>
      </Tabs>
    </>
  );
}

function TeacherAttendance() {
  const { state, update } = useDemo();
  const [date, setDate] = useState(isoDate(new Date()));
  const day = state.attendance[date] ?? {};
  return (
    <Section title="Mark attendance">
      <div className="max-w-xs">
        <Label htmlFor="att-date">Date</Label>
        <Input id="att-date" type="date" value={date} max={isoDate(new Date())} onChange={(e) => e.target.value && setDate(e.target.value)} />
      </div>
      <p className="text-sm text-muted-foreground">{Object.keys(day).length} of {state.students.length} marked. Each choice saves immediately.</p>
      <ul className="divide-y">
        {state.students.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="text-sm font-medium">{s.name}</span>
            <span className="flex gap-1" role="group" aria-label={`Attendance for ${s.name}`}>
              {(["present", "late", "absent"] as const).map((st) => (
                <Button
                  key={st}
                  size="sm"
                  variant={day[s.id] === st ? "default" : "outline"}
                  aria-pressed={day[s.id] === st}
                  className="capitalize"
                  onClick={() => update((x) => actions.setAttendance(x, date, s.id, st))}
                >
                  {st}
                </Button>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function TeacherHomework() {
  const { state, update } = useDemo();
  const empty = { subject: "", title: "", details: "", due: "" };
  const [form, setForm] = useState(empty);
  const ready = Object.values(form).every((v) => v.trim());
  const field = (k: keyof typeof empty) => ({
    id: `hw-${k}`,
    value: form[k],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value })),
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    update((s) => actions.addHomework(s, { ...form, title: form.title.trim() }));
    setForm(empty);
  };
  return (
    <>
      <Section title="Set new homework">
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-3">
          <div><Label htmlFor="hw-subject">Subject</Label><Input {...field("subject")} maxLength={40} /></div>
          <div><Label htmlFor="hw-title">Title</Label><Input {...field("title")} maxLength={80} /></div>
          <div><Label htmlFor="hw-due">Due date</Label><Input type="date" {...field("due")} /></div>
          <div className="sm:col-span-3"><Label htmlFor="hw-details">Instructions</Label><Textarea {...field("details")} maxLength={500} /></div>
          <div><Button type="submit" disabled={!ready}>Add homework</Button></div>
        </form>
      </Section>
      <Section title="Submissions">
        {state.homework.map((h) => {
          const subs = state.submissions.filter((s) => s.homeworkId === h.id);
          return (
            <div key={h.id} className="rounded-lg border p-3 space-y-2">
              <p className="font-medium break-words">{h.title}</p>
              <p className="text-xs text-muted-foreground">{h.subject}, due {h.due}, {subs.length} of {state.students.length} submitted</p>
              {subs.map((sub) => {
                const who = state.students.find((s) => s.id === sub.studentId)?.name ?? sub.studentId;
                return (
                  <div key={sub.studentId} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm">
                    <span className="min-w-0 flex-1 break-words"><span className="font-medium">{who}:</span> {sub.note}</span>
                    <select
                      aria-label={`Score for ${who} on ${h.title}`}
                      className="h-9 rounded-md border bg-background px-2"
                      value={sub.score ?? ""}
                      onChange={(e) => e.target.value !== "" && update((x) => actions.gradeSubmission(x, h.id, sub.studentId, Number(e.target.value)))}
                    >
                      <option value="">Grade</option>
                      {Array.from({ length: 11 }, (_, n) => <option key={n} value={n}>{n}/10</option>)}
                    </select>
                  </div>
                );
              })}
            </div>
          );
        })}
      </Section>
    </>
  );
}

function TeacherMarks() {
  const { state, update } = useDemo();
  const [examId, setExamId] = useState(state.exams[0]?.id ?? "");
  const exam = state.exams.find((e) => e.id === examId) ?? state.exams[0];
  if (!exam) return null;
  return (
    <Section title="Enter marks">
      <div className="max-w-sm">
        <Label htmlFor="exam">Exam</Label>
        <select id="exam" className="h-10 w-full rounded-md border bg-background px-2 text-sm" value={exam.id} onChange={(e) => setExamId(e.target.value)}>
          {state.exams.map((e) => <option key={e.id} value={e.id}>{e.subject}: {e.title} ({e.date})</option>)}
        </select>
      </div>
      <p className="text-sm text-muted-foreground">Out of {exam.maxMarks}. Class average {pct(examAverage(state, undefined, exam.id))}. Values save as you type.</p>
      <ul className="divide-y">
        {state.students.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 py-2">
            <Label htmlFor={`m-${exam.id}-${s.id}`}>{s.name}</Label>
            <Input
              id={`m-${exam.id}-${s.id}`}
              type="number"
              inputMode="numeric"
              min={0}
              max={exam.maxMarks}
              className="w-24"
              value={exam.marks[s.id] ?? ""}
              onChange={(e) => {
                const v = e.target.value === "" ? null : Number(e.target.value);
                update((x) => actions.setMark(x, exam.id, s.id, v));
              }}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function TeacherView() {
  return (
    <>
      <PageTitle title="Teacher dashboard" subtitle={`${TEACHER_NAME}, ${CLASS_NAME}. Combines class teacher and subject teacher tasks.`} />
      <Tabs defaultValue="attendance">
        <TabsList className={tabList}>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="homework">Homework</TabsTrigger>
          <TabsTrigger value="marks">Marks</TabsTrigger>
        </TabsList>
        <TabsContent value="attendance"><TeacherAttendance /></TabsContent>
        <TabsContent value="homework"><TeacherHomework /></TabsContent>
        <TabsContent value="marks"><TeacherMarks /></TabsContent>
      </Tabs>
    </>
  );
}

export function PrincipalView() {
  const { state, update } = useDemo();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const ready = title.trim() && body.trim();
  const publish = (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    update((s) => actions.addNotice(s, title.trim(), body.trim()));
    setTitle("");
    setBody("");
  };
  return (
    <>
      <PageTitle title="Principal dashboard" subtitle={`Overview of the sample class, ${CLASS_NAME}.`} />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Students" value={state.students.length} />
        <Stat label="Attendance" value={pct(attendanceSummary(state).rate)} />
        <Stat label="Exam average" value={pct(examAverage(state))} />
        <Stat label="Homework set" value={state.homework.length} />
      </div>
      <Tabs defaultValue="classes">
        <TabsList className={tabList}>
          <TabsTrigger value="classes">Class progress</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
        </TabsList>
        <TabsContent value="classes">
          <Section title="Students">
            <ul className="divide-y">
              {state.students.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <span className="font-medium">{s.name}</span>
                  <span className="text-muted-foreground">
                    Attendance {pct(attendanceSummary(state, s.id).rate)}, exam average {pct(examAverage(state, s.id))}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        </TabsContent>
        <TabsContent value="announcements" className="space-y-4">
          <Section title="New announcement">
            <form onSubmit={publish} className="space-y-3">
              <div><Label htmlFor="n-title">Title</Label><Input id="n-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} /></div>
              <div><Label htmlFor="n-body">Message</Label><Textarea id="n-body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={500} /></div>
              <Button type="submit" disabled={!ready}>Publish announcement</Button>
            </form>
          </Section>
          <Notices />
        </TabsContent>
      </Tabs>
    </>
  );
}
