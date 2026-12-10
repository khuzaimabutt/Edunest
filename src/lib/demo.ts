import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// The demo school uses real accounts on the real app. They all share the
// @demo.com domain, which is how the app recognises a demo visitor.
export const DEMO_EMAIL_DOMAIN = "@demo.com";
// Published in the project README; these accounts only exist in the demo school.
export const DEMO_PASSWORD = "Demo123$";

export const DEMO_SCHOOL = {
  name: "Sample Valley School",
  address: "Sample Town, Pakistan (fictional school)",
  phone: "0300 0000000",
  email: "demo@example.com",
};

export type DemoRoleKey = "principal" | "teacher" | "parent" | "student" | "coordinator" | "class-teacher";

export interface DemoRole {
  key: DemoRoleKey;
  label: string;
  blurb: string;
  email: string;
  dashboard: string;
}

export const DEMO_ROLES: DemoRole[] = [
  { key: "principal", label: "Principal", blurb: "School-wide view: classes, staff, notices and results", email: "principal@demo.com", dashboard: "/principal/dashboard" },
  { key: "teacher", label: "Teacher", blurb: "Mark attendance, set homework, enter marks", email: "teacher@demo.com", dashboard: "/teacher/dashboard" },
  { key: "parent", label: "Parent", blurb: "Follow a child's attendance, homework and results", email: "parent@demo.com", dashboard: "/parent/dashboard" },
  { key: "student", label: "Student", blurb: "Homework, attendance, marks and notices", email: "student@demo.com", dashboard: "/student/dashboard" },
  { key: "coordinator", label: "Coordinator", blurb: "Manage classes and sections", email: "coordinator@demo.com", dashboard: "/coordinator/dashboard" },
  { key: "class-teacher", label: "Class teacher", blurb: "Run one class day to day", email: "classteacher@demo.com", dashboard: "/class-teacher/dashboard" },
];

/** Demo visitors see the fictional school, whatever is stored for it. */
export async function maskSchool<T extends object>(school: T): Promise<T> {
  return (await currentUserIsDemo()) ? { ...school, ...DEMO_SCHOOL, logo_url: null } : school;
}

export function isDemoEmail(email?: string | null): boolean {
  return !!email && email.toLowerCase().endsWith(DEMO_EMAIL_DOMAIN);
}

export async function currentUserIsDemo(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  return isDemoEmail(data.session?.user?.email);
}

/** True while a demo account is signed in. */
export function useIsDemoUser(): boolean {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    let alive = true;
    currentUserIsDemo().then((v) => alive && setDemo(v));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setDemo(isDemoEmail(session?.user?.email));
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);
  return demo;
}

const BLOCKED_MESSAGE = "This is turned off in the demo school.";
let guardInstalled = false;

/**
 * A demo visitor must not be able to lock the shared demo accounts (change a
 * password or email), create real accounts, or trigger notifications. One
 * wrapper covers every screen that calls these.
 */
export function installDemoGuard(): void {
  if (guardInstalled) return;
  guardInstalled = true;

  const blocked = () => ({ data: null, error: new Error(BLOCKED_MESSAGE) });

  const updateUser = supabase.auth.updateUser.bind(supabase.auth);
  (supabase.auth as { updateUser: unknown }).updateUser = async (...args: Parameters<typeof updateUser>) =>
    (await currentUserIsDemo()) ? blocked() : updateUser(...args);

  // The demo accounts are shared. A default (global) sign-out would end every
  // visitor's session on that account, so demo users sign out of this browser only.
  const signOut = supabase.auth.signOut.bind(supabase.auth);
  (supabase.auth as { signOut: unknown }).signOut = async (...args: Parameters<typeof signOut>) =>
    (await currentUserIsDemo()) && !args[0] ? signOut({ scope: "local" }) : signOut(...args);

  const invoke = supabase.functions.invoke.bind(supabase.functions);
  (supabase.functions as { invoke: unknown }).invoke = async (...args: Parameters<typeof invoke>) =>
    (await currentUserIsDemo()) ? blocked() : invoke(...args);
}
