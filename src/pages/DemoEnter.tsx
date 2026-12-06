import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, GraduationCap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signIn, signOut } from "@/lib/auth";
import { DEMO_PASSWORD, DEMO_ROLES, type DemoRole } from "@/lib/demo";

const SIGN_IN_TIMEOUT_MS = 12000;

/**
 * One-click entry to the real portals. Each card signs in as a demo account in
 * the sample school and opens that role's real dashboard.
 */
export default function DemoEnter() {
  const { role: roleParam } = useParams();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const autoStarted = useRef(false);

  const enter = useCallback(
    async (role: DemoRole) => {
      setBusy(role.key);
      setFailed(false);
      try {
        await signOut();
        const result = await Promise.race([
          signIn(role.email, DEMO_PASSWORD),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), SIGN_IN_TIMEOUT_MS)),
        ]);
        if (result.error || !result.data.user) throw result.error ?? new Error("no user");
        navigate(role.dashboard);
      } catch {
        setFailed(true);
        setBusy(null);
      }
    },
    [navigate],
  );

  // A direct link such as /demo/principal goes straight in.
  useEffect(() => {
    if (!roleParam || autoStarted.current) return;
    autoStarted.current = true;
    const match = DEMO_ROLES.find((r) => r.key === roleParam);
    if (match) enter(match);
  }, [roleParam, enter]);

  const main = DEMO_ROLES.slice(0, 4);
  const more = DEMO_ROLES.slice(4);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet><title>Enter the demo school: School Smart Pakistan</title></Helmet>
      <header className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <span className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </span>
          <span className="font-bold">School Smart Pakistan</span>
        </Link>
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link to="/"><ArrowLeft className="w-3.5 h-3.5" /> Back</Link>
        </Button>
      </header>
      <main className="container mx-auto px-4 pb-16 max-w-4xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-6">Enter the demo school</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">
          These are the real portals, signed in to a fictional school with sample data. Pick a role. No account is needed, and you can switch roles at any time.
        </p>

        {failed && (
          <p role="alert" className="mt-6 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
            The demo is temporarily unavailable. Please try again in a minute.
          </p>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {main.map((r, i) => (
            <button
              key={r.key}
              type="button"
              disabled={busy !== null}
              onClick={() => enter(r)}
              className={`text-left rounded-xl border-2 p-5 transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 ${i === 0 ? "border-primary bg-primary/5" : "border-border bg-card"}`}
            >
              <span className="flex items-center justify-between">
                <span className="text-xl font-bold">{r.label}</span>
                {i === 0 && <span className="text-xs font-semibold rounded-full bg-primary text-primary-foreground px-2 py-0.5">Start here</span>}
              </span>
              <span className="mt-1 block text-sm text-muted-foreground">{r.blurb}</span>
              <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary">
                {busy === r.key ? (<><Loader2 className="w-4 h-4 animate-spin" /> Signing in</>) : "Open as " + r.label.toLowerCase()}
              </span>
            </button>
          ))}
        </div>

        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-medium text-muted-foreground">More roles</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {more.map((r) => (
              <button
                key={r.key}
                type="button"
                disabled={busy !== null}
                onClick={() => enter(r)}
                className="text-left rounded-lg border bg-card p-4 hover:shadow disabled:opacity-60"
              >
                <span className="font-semibold">{r.label}</span>
                <span className="block text-sm text-muted-foreground">{r.blurb}</span>
              </button>
            ))}
          </div>
        </details>

        <p className="mt-8 text-sm text-muted-foreground">
          Changing passwords and creating real accounts is turned off in the demo school.{" "}
          Have a real school account? <Link to="/#portals" className="underline">Sign in here</Link>.
        </p>
      </main>
    </div>
  );
}
