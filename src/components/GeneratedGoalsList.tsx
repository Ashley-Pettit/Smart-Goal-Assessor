import { GeneratedGoal, GoalType } from "@/types/goal-ideas";
import { Copy, Target, TrendingUp, RefreshCw, ArrowRightLeft, Clock, Calendar, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/copy";

interface GeneratedGoalsListProps {
  goals: GeneratedGoal[];
  goalType: GoalType;
  onReset: () => void;
  onRegenerate: () => void;
  onSwitchType: (type: GoalType) => void;
}

// written out in full, so the styles are there to use
const colours = {
  purple: { circle: "bg-brand-purple/15", text: "text-brand-purple", card: "border-brand-purple/30", fill: "bg-brand-purple/5" },
  navy: { circle: "bg-brand-navy/15", text: "text-brand-navy", card: "border-brand-navy/30", fill: "bg-brand-navy/5" },
  green: { circle: "bg-brand-green/15", text: "text-brand-green", card: "border-brand-green/30", fill: "bg-brand-green/5" },
};

const GeneratedGoalsList = ({ goals, goalType, onReset, onRegenerate, onSwitchType }: GeneratedGoalsListProps) => {
  const typeColor = goalType === 'performance' ? colours.purple : colours.green;
  const TypeIcon = goalType === 'performance' ? Target : TrendingUp;
  const alternateType = goalType === 'performance' ? 'development' : 'performance';
  const alternateLabel = goalType === 'performance' ? 'Development' : 'Performance';

  // Helper to render rationale with structured formatting
  const renderRationale = (rationale: string) => {
    // Split into lines and process
    const lines = rationale.split('\n').filter(line => line.trim() !== '');
    
    const elements: JSX.Element[] = [];
    let whyLines: string[] = [];
    let foundActions = false;
    let currentSection: string | null = null;
    let currentItems: string[] = [];

    const flushSection = () => {
      if (currentSection && currentItems.length > 0) {
        elements.push(
          <div key={`section-${elements.length}`} className="mt-2">
            <p className="font-semibold underline text-foreground">{currentSection}</p>
            <ul className="list-disc list-inside ml-4 mt-1 space-y-0.5">
              {currentItems.map((item, i) => (
                <li key={i} className="text-sm text-muted-foreground">{item.replace(/^\d+\.\s*/, '')}</li>
              ))}
            </ul>
          </div>
        );
        currentItems = [];
        currentSection = null;
      }
    };

    for (const line of lines) {
      const trimmed = line.trim();
      
      const considerIdx = trimmed.toLowerCase().indexOf('consider some of the potential actions');
      if (considerIdx > -1) {
        // Extract any text before "Consider some..." as a why-line
        const beforeConsider = trimmed.substring(0, considerIdx).trim();
        if (beforeConsider) {
          whyLines.push(beforeConsider);
        }
        const considerText = trimmed.substring(considerIdx);
        
        foundActions = true;
        elements.push(
          <p key={`actions-header-${elements.length}`} className="font-bold underline text-foreground mt-3 mb-1">
            {considerText}
          </p>
        );
        continue;
      }

      if (trimmed.match(/^70%/i)) {
        flushSection();
        currentSection = "70% Experience (On-the-Job):";
        continue;
      }

      if (trimmed.match(/^20%/i)) {
        flushSection();
        currentSection = "20% Exposure (Learning from Others):";
        continue;
      }

      if (trimmed.match(/^10%/i)) {
        flushSection();
        currentSection = "10% Education (Internal or External Learning):";
        // Check if there's content after the colon on the same line
        const colonIdx = trimmed.indexOf(':');
        if (colonIdx > -1) {
          const afterColon = trimmed.substring(colonIdx + 1).trim();
          if (afterColon) {
            currentItems.push(afterColon);
          }
        }
        continue;
      }

      if (foundActions && trimmed.match(/^\d+\./)) {
        currentItems.push(trimmed);
        continue;
      }

      if (foundActions && currentSection) {
        currentItems.push(trimmed);
        continue;
      }

      if (!foundActions) {
        whyLines.push(trimmed);
      }
    }

    flushSection();

    // Add "Why this goal" section at the bottom from the initial explanation lines
    if (whyLines.length > 0) {
      elements.push(
        <div key="why-this-goal" className="mt-4 pt-3 border-t border-border">
          <p className="font-semibold text-foreground mb-1">Why this goal</p>
          <p className="text-sm text-muted-foreground">{whyLines.join(' ')}</p>
        </div>
      );
    }

    return <>{elements}</>;
  };

  const timeCategoryConfig = [
    { key: 'long-term' as const, label: 'Suggested Long Term Goals', icon: CalendarDays, color: colours.purple, description: 'Strategic goals spanning a full year or more' },
    { key: 'medium-term' as const, label: 'Suggested Medium Term Goals', icon: Calendar, color: colours.navy, description: 'Project-based goals spanning 1-2 terms' },
    { key: 'short-term' as const, label: 'Suggested Short Term Goals', icon: Clock, color: colours.green, description: 'Quick wins achievable within a term' },
  ];

  const renderGoalCard = (goal: GeneratedGoal, borderColor: string, bgColor: string) => (
    <div
      key={goal.id}
      className={cn(
        "p-4 rounded-xl border-2 transition-colors",
        borderColor, bgColor
      )}
    >
      <div className="flex items-start gap-2 mb-2">
        <p className="flex-1 min-w-0 text-foreground font-medium">{goal.goal}</p>
        <button onClick={() => copyText(goal.goal, "Goal copied")} aria-label="Copy goal" className="p-1.5 -mr-1 -mt-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Copy className="w-4 h-4" />
        </button>
      </div>
      {!goal.alignedWithDirection && <p className="text-xs font-medium text-muted-foreground mb-2">An extra idea worth a look</p>}
      <div className="text-sm text-muted-foreground">{renderRationale(goal.rationale)}</div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0", typeColor.circle)}>
            <TypeIcon className={cn("w-5 h-5", typeColor.text)} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Potential Goals
            </h2>
            <p className="text-sm text-muted-foreground">
              Here are some suggested goals based on your context
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={onReset}>
          Start Over
        </Button>
      </div>

      {/* Group all goals by time category */}
      {timeCategoryConfig.map(({ key, label, icon: Icon, color, description }) => {
        const categoryGoals = goals.filter(g => g.timeCategory === key);
        if (categoryGoals.length === 0) return null;
        return (
          <div key={key} className="space-y-3">
            <div className="flex items-center gap-2">
              <Icon className={cn("w-5 h-5 flex-shrink-0", color.text)} />
              <div>
                <span className="text-sm font-semibold text-foreground">{label} ({categoryGoals.length})</span>
                <p className="text-xs text-muted-foreground">{description}</p>
              </div>
            </div>
            <div className="space-y-3">
              {categoryGoals.map((goal) =>
                renderGoalCard(
                  goal,
                  goal.alignedWithDirection ? color.card : "border-brand-yellow/30",
                  goal.alignedWithDirection ? color.fill : "bg-brand-yellow/5"
                )
              )}
            </div>
          </div>
        );
      })}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={onRegenerate} className="flex items-center gap-2">
          <RefreshCw className="w-4 h-4" />
          Generate more ideas
        </Button>
        <Button variant="outline" onClick={() => onSwitchType(alternateType)} className="flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4" />
          Try {alternateLabel} goals instead
        </Button>
      </div>

    </div>
  );
};

export default GeneratedGoalsList;
