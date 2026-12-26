import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { fileToText } from "@/lib/fileText";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { DevelopmentContext, UploadedDocument } from "@/types/goal-ideas";
import { Upload, FileText, X, Sparkles, Loader2, ArrowLeft, Info, Play } from "lucide-react";

interface DevelopmentGoalFormProps {
  context: DevelopmentContext;
  onContextChange: (context: DevelopmentContext) => void;
  documents: UploadedDocument[];
  onDocumentUpload: (doc: UploadedDocument) => void;
  onDocumentRemove: (id: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  onBack: () => void;
}

const DevelopmentGoalForm = ({
  context,
  onContextChange,
  documents,
  onDocumentUpload,
  onDocumentRemove,
  onGenerate,
  isGenerating,
  onBack,
}: DevelopmentGoalFormProps) => {
  const [dragActive, setDragActive] = useState(false);

  const fillDemoData = () => {
    onContextChange({
      purposeType: 'aspirational',
      aspirationalRole: 'Principal',
      skillFocus: 'Strategic leadership, operational management, and leading whole-school improvement initiatives',
      priorFeedback: 'Strong instructional leader with deep curriculum knowledge. Feedback suggests need to develop broader systems thinking, financial acumen, and ability to manage competing stakeholder priorities at a whole-school level.',
      specificOutcomes: 'Build capacity to lead school-wide strategic planning, manage school budgets effectively, and confidently navigate complex staffing and community engagement challenges.',
    });
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files) return;
    
    for (const file of Array.from(files)) {
      let content: string;
      try {
        content = await fileToText(file);
      } catch (err) {
        toast({ title: "Couldn't add that file", description: err instanceof Error ? err.message : undefined, variant: "destructive" });
        continue;
      }
      const doc: UploadedDocument = {
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        content,
        uploadedAt: new Date(),
      };
      onDocumentUpload(doc);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    handleFileUpload(e.dataTransfer.files);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          aria-label="Back"
          className="p-2 rounded-full hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <div>
          <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-brand-green/15 flex items-center justify-center">
              <span className="text-brand-green text-sm font-bold">D</span>
            </span>
            Development Goal Ideas
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            We'll help you build skills and capabilities for growth.
          </p>
        </div>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={fillDemoData}
        className="flex items-center gap-2 self-start"
      >
        <Play className="w-4 h-4" />
        Demo Mode
      </Button>

      {/* Purpose Type */}
      <div className="space-y-3">
        <Label>Is this development for your current role or a future aspiration?</Label>
        <RadioGroup
          value={context.purposeType || ""}
          onValueChange={(value) => onContextChange({ ...context, purposeType: value as 'current' | 'aspirational' })}
          className="flex gap-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="current" id="current" />
            <Label htmlFor="current" className="font-normal cursor-pointer">Support current role</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="aspirational" id="aspirational" />
            <Label htmlFor="aspirational" className="font-normal cursor-pointer">Build for the future</Label>
          </div>
        </RadioGroup>
      </div>

      {context.purposeType === 'aspirational' && (
        <div className="space-y-2">
          <Label htmlFor="aspirationalRole">What role or position are you working towards?</Label>
          <Input
            id="aspirationalRole"
            value={context.aspirationalRole || ""}
            onChange={(e) => onContextChange({ ...context, aspirationalRole: e.target.value })}
            placeholder="e.g., Team Leader, Department Head, Principal"
          />
        </div>
      )}

      {/* Optional Fields Notice */}
      <p className="text-sm text-muted-foreground italic">
        All fields below are optional — provide as much or as little as you like to help us generate relevant goal ideas.
      </p>

      {/* Document Upload */}
      <div className="space-y-2">
        <Label>Upload supporting documents</Label>
        <p className="text-xs text-muted-foreground">
          Prior feedback, development notes, capability frameworks, etc.
        </p>
        <div
          className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
            dragActive ? "border-brand-green bg-brand-green/5" : "border-border"
          }`}
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
        >
          <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground mb-2">
            Drag and drop files here, or
          </p>
          <label className="cursor-pointer">
            <span className="text-sm font-medium text-brand-green hover:underline">
              browse files
            </span>
            <input
              type="file"
              multiple
              className="sr-only"
              onChange={(e) => {
                void handleFileUpload(e.target.files);
              }}
              accept=".txt,.pdf,.docx,.xlsx,.md"
            />
          </label>
        </div>

        {documents.length > 0 && (
          <ul className="space-y-2 mt-3">
            {documents.map((doc) => (
              <li key={doc.id} className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm flex-1 truncate">{doc.name}</span>
                <button
                  onClick={() => onDocumentRemove(doc.id)}
                  aria-label={`Remove ${doc.name}`}
                  className="p-1 hover:bg-destructive/10 rounded"
                >
                  <X className="w-4 h-4 text-destructive" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Context Questions */}
      <div className="grid gap-4">
        <div className="space-y-2">
          <Label htmlFor="skillFocus">What skill, capability or leadership behaviour do you want to develop?</Label>
          <Textarea
            id="skillFocus"
            value={context.skillFocus || ""}
            onChange={(e) => onContextChange({ ...context, skillFocus: e.target.value })}
            placeholder="e.g., Coaching conversations, Data literacy, Strategic thinking"
            className="min-h-20"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="priorFeedback">Prior feedback you've received</Label>
          <p className="text-xs text-muted-foreground">
            This could include feedback from 1-1s with your manager, performance reviews, or peer feedback.
          </p>
          <Textarea
            id="priorFeedback"
            value={context.priorFeedback || ""}
            onChange={(e) => onContextChange({ ...context, priorFeedback: e.target.value })}
            placeholder="What feedback have you received that informs this development area?"
            className="min-h-20"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="outcomes">Specific outcomes or things you want to work on</Label>
          <Textarea
            id="outcomes"
            value={context.specificOutcomes || ""}
            onChange={(e) => onContextChange({ ...context, specificOutcomes: e.target.value })}
            placeholder="What does success look like? What areas are you personally motivated to develop?"
            className="min-h-20"
          />
        </div>

      </div>

      {/* 70:20:10 Model Info */}
      <div className="flex items-start gap-3 p-4 bg-brand-green/10 border border-brand-green/30 rounded-xl">
        <Info className="w-5 h-5 text-brand-green flex-shrink-0 mt-0.5" />
        <div className="text-sm text-muted-foreground">
          <p className="font-medium text-foreground mb-1">The 70:20:10 Learning Model</p>
          <p>
            Development is most effective when it combines <strong className="text-brand-green">70%</strong> on-the-job experiences (projects, challenges, shadowing), 
            <strong className="text-brand-purple"> 20%</strong> learning from others (mentoring, coaching, feedback), and 
            <strong className="text-brand-cyan"> 10%</strong> formal learning (courses, reading). 
            We'll suggest goals that incorporate these approaches.
          </p>
        </div>
      </div>

      <Button
        onClick={onGenerate}
        variant="hero"
        size="lg"
        className="w-full"
        disabled={isGenerating}
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Generating goal ideas...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Generate Goal Ideas
          </>
        )}
      </Button>
    </div>
  );
};

export default DevelopmentGoalForm;
