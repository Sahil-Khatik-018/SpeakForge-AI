import { lazy, Suspense, useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";
import { useAuth } from "./context/useAuth";
import Landing from "./pages/Landing";
const Guides = lazy(() => import("./pages/Guides"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const BirthDate = lazy(() => import("./pages/BirthDate"));
const Under18 = lazy(() => import("./pages/Under18"));
const Profile = lazy(() => import("./pages/Profile"));
const MyData = lazy(() => import("./pages/MyData"));
const ConsentGate = lazy(() => import("./pages/ConsentGate"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Practice = lazy(() => import("./pages/Practice"));
const Result = lazy(() => import("./pages/Result"));
const Progress = lazy(() => import("./pages/Progress"));
const Help = lazy(() => import("./pages/Help"));
const Admin = lazy(() => import("./pages/admin/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));
import { Skeleton } from "./components/app/ui";
import { getPracticeSession } from "./services/practice.service";

const APP_PATHS = {
  dashboard: "/dashboard",
  practice: "/practice",
  progress: "/progress",
  help: "/help",
  profile: "/profile",
  guides: "/guides",
  admin: "/admin",
};

const DIFFICULTIES = ["easy", "medium", "hard", "roleplay"];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** Grey shapes in the layout of a page, shown while it loads. */
function FullScreenLoader({ label = "Loading" }) {
  return (
    <div role="status" aria-label={label} className="min-h-screen bg-page">
      <div className="h-16 px-5 sm:px-8 flex items-center justify-between border-b border-line">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-9 w-9 !rounded-full" />
      </div>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col gap-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-11 w-full max-w-[520px]" />
        <Skeleton className="h-4 w-full max-w-[380px]" />
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-56 md:col-span-2 !rounded-[24px]" />
          <Skeleton className="h-56 !rounded-[24px]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-36 !rounded-[24px]" />
          <Skeleton className="h-36 !rounded-[24px]" />
          <Skeleton className="h-36 !rounded-[24px]" />
        </div>
      </div>
    </div>
  );
}

/** Signed-in area: guests go to /login, then consent, date of birth and the welcome questions, in that order. */
function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (user.needsConsent) {
    return <ConsentGate />;
  }
  if (!user.hasBirthDate) {
    return <BirthDate />;
  }
  if (user.adultFrom) {
    return <Under18 />;
  }
  if (!user.onboardedAt) {
    return <Onboarding />;
  }
  return children;
}

/** Guest-only pages (login, sign-up, password reset): signed-in users go straight to their dashboard. */
function GuestOnly({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (user) {
    const from = location.state?.from;
    return <Navigate to={typeof from === "string" && from.startsWith("/") ? from : "/dashboard"} replace />;
  }
  return children;
}

function useAppNavigate() {
  const navigate = useNavigate();
  return (page) => navigate(APP_PATHS[page] || "/dashboard");
}

function DashboardRoute({ onSession }) {
  const navigate = useNavigate();
  const go = useAppNavigate();
  return (
    <Dashboard
      onNavigate={go}
      onStartPractice={(difficulty = "easy") => navigate(`/practice?level=${difficulty}`)}
      onViewSession={(session) => {
        onSession(session);
        navigate(`/result/${session._id}`);
      }}
    />
  );
}

function PracticeRoute({ onSession }) {
  const navigate = useNavigate();
  const go = useAppNavigate();
  const { search } = useLocation();
  const level = new URLSearchParams(search).get("level");
  const difficulty = DIFFICULTIES.includes(level) ? level : "easy";
  return (
    <Practice
      key={difficulty}
      difficulty={difficulty}
      onNavigate={go}
      onComplete={(session) => {
        onSession(session);
        navigate(`/result/${session._id}`);
      }}
      onBackToDashboard={() => navigate("/dashboard")}
    />
  );
}

function ResultRoute({ lastSession, onSession }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const go = useAppNavigate();
  const cached = lastSession?._id === id && lastSession?.evaluation ? lastSession : null;
  const [fetched, setFetched] = useState(null);
  const [failed, setFailed] = useState(false);
  const session = cached || (fetched?._id === id ? fetched : null);

  useEffect(() => {
    if (cached) return undefined;
    let active = true;
    getPracticeSession(id)
      .then((res) => {
        if (active) setFetched(res.session || null);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [id, cached]);

  if (!session && !failed) {
    return <FullScreenLoader label="Opening your feedback" />;
  }

  return (
    <Result
      // A different answer starts fresh, so its language and card choices don't carry over.
      key={session?._id}
      session={session}
      onNavigate={go}
      onPracticeAgain={() => navigate(`/practice?level=${session?.difficulty || "easy"}`)}
      onBackToDashboard={() => navigate("/dashboard")}
      onSessionUpdated={(updated) => {
        setFetched(updated);
        onSession(updated);
      }}
    />
  );
}

function ProgressRoute() {
  const navigate = useNavigate();
  const go = useAppNavigate();
  return (
    <Progress
      onNavigate={go}
      onStartPractice={(difficulty = "easy") => navigate(`/practice?level=${difficulty}`)}
    />
  );
}

function HelpRoute() {
  const go = useAppNavigate();
  return <Help onNavigate={go} />;
}

function LandingRoute() {
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <Landing
      isSignedIn={Boolean(user)}
      onGetStarted={() => navigate(user ? "/dashboard" : "/login")}
      onOpenGuides={() => navigate("/guides")}
    />
  );
}

function GuidesRoute() {
  const navigate = useNavigate();
  return (
    <Guides
      onBack={() => navigate("/")}
      onGetStarted={() => navigate("/login")}
    />
  );
}

function ProfileRoute() {
  const go = useAppNavigate();
  return <Profile onNavigate={go} />;
}

function LoginRoute() {
  const navigate = useNavigate();
  return <Login onBack={() => navigate("/")} />;
}

function App() {
  const { user, loading } = useAuth();
  const [lastSession, setLastSession] = useState(null);

  // Forget the cached result when the account changes (sign out / switch).
  const userId = user?._id || null;
  const [sessionOwner, setSessionOwner] = useState(userId);
  if (sessionOwner !== userId) {
    setSessionOwner(userId);
    setLastSession(null);
  }

  if (loading) {
    return <FullScreenLoader />;
  }

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<FullScreenLoader />}>
      <Routes>
        <Route path="/" element={<LandingRoute />} />
        <Route path="/guides" element={<GuidesRoute />} />
        <Route
          path="/login"
          element={
            <GuestOnly>
              <LoginRoute />
            </GuestOnly>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestOnly>
              <Signup />
            </GuestOnly>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <GuestOnly>
              <ForgotPassword />
            </GuestOnly>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <ProfileRoute />
            </RequireAuth>
          }
        />
        <Route
          path="/my-data"
          element={
            <RequireAuth>
              <MyData />
            </RequireAuth>
          }
        />
        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <DashboardRoute onSession={setLastSession} />
            </RequireAuth>
          }
        />
        <Route
          path="/practice"
          element={
            <RequireAuth>
              <PracticeRoute onSession={setLastSession} />
            </RequireAuth>
          }
        />
        <Route
          path="/result/:id"
          element={
            <RequireAuth>
              <ResultRoute lastSession={lastSession} onSession={setLastSession} />
            </RequireAuth>
          }
        />
        <Route
          path="/progress"
          element={
            <RequireAuth>
              <ProgressRoute />
            </RequireAuth>
          }
        />
        <Route
          path="/help"
          element={
            <RequireAuth>
              <HelpRoute />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/*"
          element={
            <RequireAuth>
              <Admin />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </>
  );
}

export default App;
