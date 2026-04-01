import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/lib/i18n";
import Home from "@/pages/home";
import ExamPage from "@/pages/exam";
import KnowledgeHubPage from "@/pages/knowledge-hub";
import QuestionBankPage from "@/pages/question-bank";
import BookASessionPage from "@/pages/book-a-session";
import SurveyPage from "@/pages/survey";
import RoadmapPage from "@/pages/roadmap";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/exam" component={ExamPage} />
      <Route path="/knowledge-hub" component={KnowledgeHubPage} />
      <Route path="/question-bank" component={QuestionBankPage} />
      <Route path="/book-a-session" component={BookASessionPage} />
      <Route path="/survey" component={SurveyPage} />
      <Route path="/roadmap" component={RoadmapPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
