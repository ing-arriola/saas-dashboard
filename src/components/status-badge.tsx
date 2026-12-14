import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { titleCase } from "@/lib/format";

const tones: Record<string, string> = {
  active: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  trialing: "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  past_due: "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  canceled: "border-border bg-muted text-muted-foreground",
  open: "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  in_progress: "border-brand/30 bg-brand/10 text-brand",
  resolved: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  closed: "border-border bg-muted text-muted-foreground",
  low: "border-border bg-muted text-muted-foreground",
  medium: "border-border bg-secondary text-secondary-foreground",
  high: "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  urgent: "border-destructive/20 bg-destructive/10 text-destructive",
  starter: "border-border bg-muted text-muted-foreground",
  growth: "border-brand/20 bg-brand/10 text-brand",
  scale: "border-foreground/15 bg-foreground text-background",
  owner: "border-brand/30 bg-brand/10 text-brand",
  admin: "border-border bg-secondary text-secondary-foreground",
  member: "border-border bg-muted text-muted-foreground",
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <Badge variant="outline" className={cn("capitalize", tones[value])}>
      {titleCase(value)}
    </Badge>
  );
}
