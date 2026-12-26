import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

/** For whoever looks after the app next. */
const DevInstructions = () => (
  <div className="min-h-screen bg-background">
    {/* Accent bar */}
    <div className="h-1.5 flex">
      <div className="flex-1 bg-brand-cyan" />
      <div className="flex-1 bg-brand-purple" />
      <div className="flex-1 bg-brand-green" />
      <div className="flex-1 bg-brand-coral" />
      <div className="flex-1 bg-brand-yellow" />
    </div>

    <main className="container mx-auto px-4 py-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link to="/" className="inline-flex text-sm text-muted-foreground hover:text-foreground items-center gap-1 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to app
        </Link>
        <div className="text-center space-y-3">
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-primary">Developer Instructions</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">How the SMART Goal Assistant is put together.</p>
        </div>

        <Section title="Overview">
          <p>
            It's a React and TypeScript site with a small Cloudflare Worker behind it. The Worker answers two questions, and the site does everything else. There's no database and no
            sign-in.
          </p>
        </Section>

        <Section title="The two questions">
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <Code>POST /api/analyze-goal</Code> takes a goal and gives back a pass or fail, feedback and a tip for each SMART part, plus a better version.
            </li>
            <li>
              <Code>POST /api/generate-goals</Code> takes what someone typed about their role, and any documents, and gives back goal ideas for the short, medium and long term.
            </li>
            <li>
              Both are in <Code>cloudflare/goals.ts</Code>, including the instructions the AI gets. The Worker tidies the AI's answer before the page sees it.
            </li>
          </ul>
        </Section>

        <Section title="The AI">
          <p>
            The Worker asks one shared private AI service, so this app holds no keys. Changing the model is a setting on that service, not a change here.
          </p>
        </Section>

        <Section title="What's kept">
          <ul className="list-disc pl-6 space-y-2">
            <li>Goals someone finishes are kept in their own browser, and they can remove them.</li>
            <li>Documents are read in the browser. The first few pages of words go to the AI with the question, and nothing is stored.</li>
          </ul>
        </Section>

        <Section title="Running it">
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <Code>npm install</Code>, then <Code>npm run dev</Code> for the screens.
            </li>
            <li>
              <Code>npm run deploy</Code> builds the site and puts it live on Cloudflare.
            </li>
          </ul>
        </Section>
      </div>
    </main>
  </div>
);

const Code = ({ children }: { children: React.ReactNode }) => <code className="bg-muted px-1.5 py-0.5 rounded text-sm break-words">{children}</code>;

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-card rounded-2xl p-6 md:p-8 card-shadow space-y-4">
    <h2 className="text-xl font-serif font-bold text-foreground">{title}</h2>
    <div className="text-muted-foreground leading-relaxed space-y-3">{children}</div>
  </div>
);

export default DevInstructions;
