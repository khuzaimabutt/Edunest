import { beforeEach, describe, expect, it } from "vitest";
import { actions, attendanceSummary, createSeed, examAverage, loadState, saveState, STORAGE_KEY } from "../data";

const sources = import.meta.glob("../**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

describe("demo mode", () => {
  beforeEach(() => localStorage.clear());

  it("never imports the Supabase client, auth helpers or data hooks", () => {
    const files = Object.entries(sources).filter(([path]) => !path.includes("__tests__"));
    expect(files.length).toBeGreaterThan(1);
    for (const [, text] of files) {
      expect(text).not.toMatch(/from ["'][^"']*(integrations\/supabase|@supabase|lib\/auth|hooks\/useAuth|hooks\/useStudentData)/);
    }
  });

  it("persists changes and reloads them", () => {
    const next = actions.submitHomework(createSeed(), "h2", "s1", "My answer");
    expect(saveState(next)).toBe(true);
    expect(loadState().submissions.some((s) => s.homeworkId === "h2" && s.studentId === "s1")).toBe(true);
  });

  it("falls back to sample data when storage is unreadable", () => {
    localStorage.setItem(STORAGE_KEY, "{not json");
    expect(loadState().students).toHaveLength(6);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 99 }));
    expect(loadState().students).toHaveLength(6);
  });

  it("clamps marks and homework scores", () => {
    const s = actions.setMark(createSeed(), "e1", "s1", 999);
    expect(s.exams[0].marks.s1).toBe(50);
    expect(actions.gradeSubmission(s, "h3", "s2", -4).submissions.find((x) => x.studentId === "s2")?.score).toBe(0);
  });

  it("summarises attendance and exam averages", () => {
    let s = { ...createSeed(), attendance: {} };
    s = actions.setAttendance(s, "2026-01-05", "s1", "late");
    s = actions.setAttendance(s, "2026-01-06", "s1", "absent");
    expect(attendanceSummary(s, "s1")).toMatchObject({ total: 2, rate: 50 });
    expect(examAverage(s, "s1")).toBe(80.8);
  });
});
