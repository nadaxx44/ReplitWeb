import { useEffect, useRef } from "react";
import { Switch, Route, Router as WouterRouter, useLocation, useParams } from "wouter";
import { track } from "@/lib/analytics";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/lib/i18n";
import { ClerkProvider, useClerk, useUser } from "@clerk/react";
import { ProtectedRoute } from "@/components/protected-route";
import { ErrorBoundary } from "@/components/error-boundary";
import { api } from "@/lib/api";
import Home from "@/pages/home";

import KnowledgeHubPage from "@/pages/knowledge-hub";
import NcaIsoArticle from "@/pages/articles/nca-iso27001";
import FrameworkAnalysisPage from "@/pages/framework-analysis";
import LibraryHubPage from "@/pages/library-hub";
import QuestionBankPage from "@/pages/question-bank";
import BookASessionPage from "@/pages/book-a-session";
import SurveyPage from "@/pages/survey";
import PublicSurveyPage from "@/pages/public-survey";
import RoadmapPage from "@/pages/roadmap";
import SignInPage from "@/pages/sign-in";
import SignUpPage from "@/pages/sign-up";
import NotFound from "@/pages/not-found";
import AdminPage from "@/pages/admin";
import FrameworkAwarenessPage from "@/pages/framework-awareness";
import ProfilePage from "@/pages/profile";
import LmsCoursePage from "@/pages/lms-course";
import LmsPortalPage from "@/pages/lms-portal";
import PaymentSuccessPage from "@/pages/payment-success";
import MyLearningPage from "@/pages/my-learning";
import FrameworkLearnPage from "@/pages/framework-learn";
import LmsDashboardPage from "@/pages/lms-dashboard";
import LmsAcceptInvitePage from "@/pages/lms-accept-invite";
import PrivacyPage from "@/pages/privacy";
import TermsPage from "@/pages/terms";

const queryClient = new QueryClient();

function ServiceRedirect({ slug: propSlug }: { slug?: string } = {}) {
  const params = useParams<{ slug: string }>();
  const slug = propSlug || params.slug;
  const [, setLocation] = useLocation();
  useEffect(() => {
    if (!slug) { setLocation("/", { replace: true }); return; }
    api.getService(slug)
      .then(svc => setLocation(svc.ctaLink || "/", { replace: true }))
      .catch(() => setLocation("/", { replace: true }));
  }, [slug]);
  return null;
}

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
// Explicit build-time env var takes priority.  If it was not baked into the
// bundle (e.g. the env var was added after the last deploy), fall back to a
// runtime-derived value so the Clerk proxy always works on the live domain.
const clerkProxyUrl =
  import.meta.env.VITE_CLERK_PROXY_URL ||
  (import.meta.env.PROD
    ? `${window.location.origin}/api/__clerk`
    : undefined);
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY");
}

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

function PageTracker() {
  const [location] = useLocation();
  const prevRef = useRef<string | null>(null);
  useEffect(() => {
    if (prevRef.current !== location) {
      prevRef.current = location;
      track("page_view", undefined, location);
    }
  }, [location]);
  return null;
}

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location]);
  return null;
}

function ClerkQueryCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsub = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsub;
  }, [addListener, qc]);

  return null;
}

function BeneficiaryTracker() {
  const { user, isLoaded } = useUser();
  const firedRef = useRef(false);

  useEffect(() => {
    if (!isLoaded || firedRef.current) return;

    const sessionKey = "baw_be_tracked";
    if (sessionStorage.getItem(sessionKey)) return;

    sessionStorage.setItem(sessionKey, "1");
    firedRef.current = true;

    const sessionId = (() => {
      const k = "baw_sid";
      let s = localStorage.getItem(k);
      if (!s) { s = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(k, s); }
      return s;
    })();

    api.trackBeneficiaryEvent({
      userId: user?.id ?? undefined,
      sessionId: user?.id ? undefined : sessionId,
      eventType: user?.id ? "user_registered" : "content_viewed",
    }).catch(() => {});
  }, [isLoaded, user?.id]);

  return null;
}

function Router() {
  return (
    <>
      <PageTracker />
      <BeneficiaryTracker />
      <ScrollToTop />
      <Switch>
      <Route path="/" component={Home} />
      <Route path="/sign-in/*?" component={SignInPage} />
      <Route path="/sign-up/*?" component={SignUpPage} />
      <Route path="/knowledge-hub" component={KnowledgeHubPage} />
      <Route path="/knowledge-hub/articles/nca-vs-iso27001-gap-analysis" component={NcaIsoArticle} />
      <Route path="/cyber-knowledge-hub/articles/nca-vs-iso27001-gap-analysis" component={NcaIsoArticle} />
      <Route path="/knowledge-hub/framework-analysis/:slug" component={FrameworkAnalysisPage} />
      <Route path="/library-hub" component={LibraryHubPage} />

      <Route path="/question-bank">
        <ProtectedRoute><QuestionBankPage /></ProtectedRoute>
      </Route>
      <Route path="/book-a-session" component={BookASessionPage} />
      <Route path="/survey">
        <ProtectedRoute><SurveyPage /></ProtectedRoute>
      </Route>
      <Route path="/survey/:id" component={PublicSurveyPage} />
      <Route path="/roadmap">
        <ProtectedRoute><RoadmapPage /></ProtectedRoute>
      </Route>
      <Route path="/service/:slug" component={ServiceRedirect} />
      <Route path="/consulting"><ServiceRedirect slug="consulting" /></Route>
      <Route path="/vciso"><ServiceRedirect slug="vciso" /></Route>
      <Route path="/vapt"><ServiceRedirect slug="vapt" /></Route>
      <Route path="/frameworks" component={FrameworkAwarenessPage} />
      <Route path="/lms" component={LmsPortalPage} />
      <Route path="/lms/accept-invite" component={LmsAcceptInvitePage} />
      <Route path="/org/invite/accept" component={LmsAcceptInvitePage} />
      <Route path="/lms/dashboard">
        <ProtectedRoute><LmsDashboardPage /></ProtectedRoute>
      </Route>
      <Route path="/lms/:id" component={LmsCoursePage} />
      <Route path="/admin">
        <ProtectedRoute><AdminPage /></ProtectedRoute>
      </Route>
      <Route path="/profile">
        <ProtectedRoute><ProfilePage /></ProtectedRoute>
      </Route>
      <Route path="/payment/success">
        <ProtectedRoute><PaymentSuccessPage /></ProtectedRoute>
      </Route>
      <Route path="/my-learning">
        <ProtectedRoute><MyLearningPage /></ProtectedRoute>
      </Route>
      <Route path="/learn/:id">
        <ProtectedRoute><FrameworkLearnPage /></ProtectedRoute>
      </Route>
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/terms" component={TermsPage} />
      <Route path="/payment/cancel">
        <PaymentSuccessPage cancelled={true} />
      </Route>
      <Route component={NotFound} />
    </Switch>
    </>
  );
}

function AppWithClerk() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl || undefined}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryCacheInvalidator />
        <TooltipProvider>
          <LanguageProvider>
            <Router />
            <Toaster />
          </LanguageProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <WouterRouter base={basePath}>
        <AppWithClerk />
      </WouterRouter>
    </ErrorBoundary>
  );
}

export default App;
