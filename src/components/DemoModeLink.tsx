import { Link } from "react-router-dom";
import { PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

/** One-click entry to the demo school: the real portals with demo accounts. */
export function DemoModeLink({ to = "/demo", className = "" }: { to?: string; className?: string }) {
  return (
    <div className={`rounded-xl border-2 border-dashed border-primary/40 p-3 text-center ${className}`} dir="ltr" lang="en">
      <Button asChild className="w-full gap-2">
        <Link to={to}>
          <PlayCircle className="w-4 h-4" />
          Enter the demo school
        </Link>
      </Button>
      <p className="text-xs text-muted-foreground mt-2">Real portals, sample data. No account needed.</p>
    </div>
  );
}
