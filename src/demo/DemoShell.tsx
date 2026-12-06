import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { GraduationCap, RotateCcw, ArrowLeft, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ThemeToggle";
import { createSeed, loadState, saveState, SCHOOL_NAME, STORAGE_KEY, type DemoState } from "./data";

interface DemoStore {
  state: DemoState;
  update: (fn: (s: DemoState) => DemoState) => void;
}

const DemoContext = createContext<DemoStore | null>(null);

export function useDemo(): DemoStore {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}

const links = [
  { to: "/demo/principal", label: "Principal" },
  { to: "/demo/teacher", label: "Teacher" },
  { to: "/demo/parent", label: "Parent" },
  { to: "/demo/student", label: "Student" },
  { to: "/demo/overview", label: "All roles" },
];

export function DemoShell({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(loadState);
  const [saveFailed, setSaveFailed] = useState(false);
  const [resetCount, setResetCount] = useState(0);

  const latest = useRef(state);
  latest.current = state;

  const update = useCallback((fn: (s: DemoState) => DemoState) => {
    const next = fn(latest.current);
    latest.current = next;
    setSaveFailed(!saveState(next));
    setState(next);
  }, []);

  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setState(loadState());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const reset = () => {
    const seed = createSeed();
    setSaveFailed(!saveState(seed));
    setState(seed);
    setResetCount((n) => n + 1);
  };

  return (
    <DemoContext.Provider value={{ state, update }}>
      <Helmet><title>Demo mode: School Smart Pakistan</title></Helmet>
      <div className="min-h-screen bg-background text-foreground" dir="ltr" lang="en">
        <div role="note" className="bg-muted text-muted-foreground border-b text-center text-xs py-1 px-4">
          Demo school with sample data, saved only in this browser. No account needed.
        </div>
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <Link to="/demo/principal" className="flex items-center gap-3">
              <span className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </span>
              <span>
                <span className="block font-bold leading-tight">School Smart demo</span>
                <span className="block text-xs text-muted-foreground">{SCHOOL_NAME}</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="More demo options">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={reset} className="gap-2">
                    <RotateCcw className="w-3.5 h-3.5" /> Reset sample data
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button asChild variant="ghost" size="sm" className="gap-1.5">
                <Link to="/"><ArrowLeft className="w-3.5 h-3.5" /> Exit demo</Link>
              </Button>
            </div>
          </div>
          <nav aria-label="Demo roles" className="container mx-auto px-4 pb-3 flex flex-wrap gap-2">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${isActive ? "bg-primary text-primary-foreground border-primary" : "text-muted-foreground hover:text-foreground"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </header>
        {saveFailed && (
          <p role="alert" className="bg-destructive text-destructive-foreground text-center text-sm py-2 px-4">
            This browser is blocking storage, so changes will be lost when you leave the page.
          </p>
        )}
        <main key={resetCount} className="container mx-auto px-4 py-6 space-y-6">{children}</main>
      </div>
    </DemoContext.Provider>
  );
}

export function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-2xl font-bold text-primary">{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader className="p-4 sm:p-6 pb-2 sm:pb-3">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-3">{children}</CardContent>
    </Card>
  );
}

export function PageTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h1 className="text-2xl font-extrabold">{title}</h1>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}
