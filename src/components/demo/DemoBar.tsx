import { Link, useNavigate } from "react-router-dom";
import { signOut } from "@/lib/auth";
import { useIsDemoUser } from "@/lib/demo";

/** Slim notice shown above every page while a demo account is signed in. */
export function DemoBar() {
  const isDemo = useIsDemoUser();
  const navigate = useNavigate();
  if (!isDemo) return null;

  const exit = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div role="note" className="bg-muted text-muted-foreground border-b text-xs py-1 px-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-0.5">
      <span>Demo school with sample data. It resets regularly.</span>
      <Link to="/demo" className="underline underline-offset-2 hover:text-foreground">Switch role</Link>
      <button type="button" onClick={exit} className="underline underline-offset-2 hover:text-foreground">Exit demo</button>
    </div>
  );
}
