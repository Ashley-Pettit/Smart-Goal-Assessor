import { useState } from "react";
import { ask } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import GoalInput from "@/components/GoalInput";
import AnalysisResults from "@/components/AnalysisResults";
import SuccessModal from "@/components/SuccessModal";
import SubmittedGoalsList from "@/components/SubmittedGoalsList";
import GoalIdeasTab from "@/components/GoalIdeasTab";
import { SmartAnalysis, CriterionKey, CRITERIA_INFO } from "@/types/smart-goal";
import { Info, X } from "lucide-react";

/** Finished goals are kept in this browser only. */
const kept = (): string[] => {
  try {
    const list = JSON.parse(localStorage.getItem("my-goals") ?? "[]");
    return Array.isArray(list) ? list.filter((g) => typeof g === "string") : [];
  } catch {
    return [];
  }
};

const Index = () => {
  const [showBanner, setShowBanner] = useState(true);
  const [showAssistant, setShowAssistant] = useState(false);
  const [goal, setGoal] = useState("");
  const [analysis, setAnalysis] = useState<SmartAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submittedGoal, setSubmittedGoal] = useState("");
  const [submittedGoals, setSubmittedGoals] = useState<string[]>(kept);
  const analyzeGoal = async (goalText: string) => {
    setGoal(goalText);
    setIsLoading(true);
    setAnalysis(null);
    try {
      setAnalysis(await ask<SmartAnalysis>("analyze-goal", { goal: goalText }));
    } catch (error) {
      toast({
        title: "Your goal wasn't checked",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  const handleEditGoal = () => {
    setAnalysis(null);
  };
  const handleSubmit = () => {
    // The examples in a suggested goal come in [brackets]. Once they've kept them, they're part of the goal
    const done = goal.replace(/\[([^[\]]+)\]/g, "$1").trim();
    setSubmittedGoal(done);
    keep([done, ...submittedGoals]);
    setShowSuccess(true);
  };
  const keep = (goals: string[]) => {
    setSubmittedGoals(goals);
    try {
      localStorage.setItem("my-goals", JSON.stringify(goals));
    } catch {
      /* kept until the page is closed */
    }
  };
  const handleCloseSuccess = () => {
    setShowSuccess(false);
    setGoal("");
    setAnalysis(null);
  };
  const handleBackToIdeas = () => {
    setShowAssistant(false);
    setGoal("");
    setAnalysis(null);
  };
  const criteriaKeys: CriterionKey[] = ['specific', 'measurable', 'achievable', 'relevant', 'timeBound'];
  return <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="relative overflow-hidden">
        {/* Colorful accent bar */}
        <div className="h-1.5 flex">
          <div className="flex-1 bg-brand-cyan" />
          <div className="flex-1 bg-brand-purple" />
          <div className="flex-1 bg-brand-green" />
          <div className="flex-1 bg-brand-coral" />
          <div className="flex-1 bg-brand-yellow" />
        </div>

        {/* Prototype Warning Banner */}
        {showBanner && (
          <div className="bg-orange-100 border-b border-orange-300 text-orange-900 py-2.5 px-4 text-center text-sm md:text-base font-medium flex items-center justify-center gap-2">
            <span>⚠️ Prototype – Please do not put in sensitive data or company private information</span>
            <button
              onClick={() => setShowBanner(false)}
              className="ml-2 p-0.5 rounded hover:bg-accent transition-colors"
              aria-label="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </header>

      <main className="container mx-auto px-4 py-10">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-3 animate-fade-up">
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-primary">
              SMART Goal Assistant
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Helping you create better goals and set yourself up for success.
            </p>
          </div>

          {showAssistant ? (
            <div className="space-y-6 animate-fade-in">
              {/* SMART Info Pills */}
              <div className="flex flex-wrap justify-center gap-2">
                {criteriaKeys.map((key, index) => {
                  const colors = ['bg-brand-cyan/20 text-brand-navy border-brand-cyan/40', 'bg-brand-purple/15 text-brand-purple border-brand-purple/30', 'bg-brand-green/15 text-brand-green border-brand-green/30', 'bg-brand-coral/15 text-brand-coral border-brand-coral/30', 'bg-brand-yellow/20 text-brand-navy border-brand-yellow/40'];
                  const bgColors = ['bg-brand-cyan', 'bg-brand-purple', 'bg-brand-green', 'bg-brand-coral', 'bg-brand-yellow'];
                  return (
                    <div key={key} className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium ${colors[index]}`}>
                      <span className={`w-6 h-6 ${bgColors[index]} rounded-full flex items-center justify-center text-xs font-bold text-white`}>
                        {CRITERIA_INFO[key].letter}
                      </span>
                      <span>{CRITERIA_INFO[key].label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Main Card */}
              <div className="bg-card rounded-2xl p-6 md:p-8 card-shadow border-t-4 border-t-brand-cyan">
                <button
                  onClick={handleBackToIdeas}
                  className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1 transition-colors"
                >
                  ← Back to goal types
                </button>
                {!analysis ? (
                  <GoalInput onAnalyze={analyzeGoal} isLoading={isLoading} initialGoal={goal} />
                ) : (
                  <AnalysisResults analysis={analysis} isLoading={isLoading} onReset={handleEditGoal} onSubmit={handleSubmit} onUse={(better) => { setGoal(better); setAnalysis(null); }} />
                )}
              </div>

              {/* Submitted Goals History */}
              <SubmittedGoalsList goals={submittedGoals} onRemove={(at) => keep(submittedGoals.filter((_, i) => i !== at))} />

              {/* Info Section */}
              {!analysis && (
                <div className="flex items-start gap-3 p-4 bg-brand-cyan/10 border border-brand-cyan/30 rounded-xl">
                  <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-muted-foreground">
                    <p className="font-medium text-foreground mb-1">What makes a SMART goal?</p>
                    <p>
                      SMART goals are <strong className="text-brand-cyan">Specific</strong> (clear and defined), <strong className="text-brand-purple">Measurable</strong> (trackable), <strong className="text-brand-green">Achievable</strong> (realistic), <strong className="text-brand-coral">Relevant</strong> (meaningful), and <strong className="text-brand-yellow">Time-bound</strong> (has a deadline). 
                      This framework helps you create goals you can actually accomplish.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-card rounded-2xl p-6 md:p-8 card-shadow border-t-4 border-t-brand-green animate-fade-in">
              <GoalIdeasTab onOpenAssistant={() => setShowAssistant(true)} />
            </div>
          )}
        </div>
      </main>

      {/* Success Modal */}
      <SuccessModal open={showSuccess} onClose={handleCloseSuccess} goal={submittedGoal} />
    </div>;
};
export default Index;