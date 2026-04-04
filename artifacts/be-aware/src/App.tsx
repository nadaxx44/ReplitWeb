import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/protected-route";
import Home from "@/pages/home";
import ExamPage from "@/pages/exam";
import KnowledgeHubPage from "@/pages/knowledge-hub";
import QuestionBankPage from "@/pages/question-bank";
import BookASessionPage from "@/pages/book-a-session";
import SurveyPage from "@/pages/survey";
import RoadmapPage from "@/pages/roadmap";
import SignInPage from "@/pages/sign-in";
import SignUpPage from "@/pages/sign-up";
import NotFound from "@/pages/not-found";
import ConsultingPage from "@/pages/consulting";
import VCISOPage from "@/pages/vciso";
import VAPTPage from "@/pages/vapt";
import AdminPage from "@/pages/admin";

const queryClient = new QueryClient();

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/sign-in" component={SignInPage} />
      <Route path="/sign-up" component={SignUpPage} />
      <Route path="/knowledge-hub" component={KnowledgeHubPage} />
      <Route path="/exam">
        <ProtectedRoute><ExamPage /></ProtectedRoute>
      </Route>
      <Route path="/question-bank">
        <ProtectedRoute><QuestionBankPage /></ProtectedRoute>
      </Route>
      <Route path="/book-a-session">
        <ProtectedRoute><BookASessionPage /></ProtectedRoute>
      </Route>
      <Route path="/survey">
        <ProtectedRoute><SurveyPage /></ProtectedRoute>
      </Route>
      <Route path="/roadmap">
        <ProtectedRoute><RoadmapPage /></ProtectedRoute>
      </Route>
      <Route path="/consulting" component={ConsultingPage} />
      <Route path="/vciso" component={VCISOPage} />
      <Route path="/vapt" component={VAPTPage} />
      <Route path="/admin">
        <ProtectedRoute><AdminPage /></ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <LanguageProvider>
              <Router />
              <Toaster />
            </LanguageProvider>
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </WouterRouter>
  );
}

export default App;
