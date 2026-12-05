import { Link } from "react-router-dom";
import { PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

/** One-click entry to the browser-only demo. Needs no account and no backend. */
export function DemoModeLink({ to = "/demo", className = "" }: { to?: string; className?: string }) {
  return (
    <div className={`rounded-xl border-2 border-dashed border-primary/40 p-3 text-center ${className}`} dir="ltr" lang="en">
      <Button asChild className="w-full gap-2">
        <Link to={to}>
          <PlayCircle className="w-4 h-4" />
          Try demo mode
        </Link>
      </Button>
      <p className="text-xs text-muted-foreground mt-2">Sample data, saved in this browser. No account needed.</p>
    </div>
  );
}
