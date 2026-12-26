import { CheckCircle2, Copy, Target, X } from "lucide-react";
import { copyText } from "@/lib/copy";
import { cn } from "@/lib/utils";

interface SubmittedGoalsListProps {
  goals: string[];
  onRemove: (at: number) => void;
}

const SubmittedGoalsList = ({ goals, onRemove }: SubmittedGoalsListProps) => {
  if (goals.length === 0) return null;

  return (
    <div className="bg-card rounded-2xl p-6 card-shadow border-l-4 border-l-brand-green">
      <div className="flex items-center gap-2 mb-4">
        <Target className="w-5 h-5 text-brand-green" />
        <h2 className="text-lg font-semibold text-foreground">
          My Goals ({goals.length})
        </h2>
      </div>
      <ul className="space-y-3">
        {goals.map((goal, index) => (
          <li
            key={index}
            className={cn(
              "flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border/50",
              "animate-fade-in"
            )}
          >
            <CheckCircle2 className="w-5 h-5 text-brand-green flex-shrink-0 mt-0.5" />
            <p className="flex-1 min-w-0 break-words text-sm text-foreground/90 italic">"{goal}"</p>
            <button onClick={() => copyText(goal, "Goal copied")} aria-label="Copy goal" className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted">
              <Copy className="w-4 h-4" />
            </button>
            <button onClick={() => onRemove(index)} aria-label="Remove goal" className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10">
              <X className="w-4 h-4" />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">Kept in this browser only.</p>
    </div>
  );
};

export default SubmittedGoalsList;
