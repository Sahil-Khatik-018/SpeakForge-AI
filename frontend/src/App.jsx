import { useEffect, useRef, useState } from "react";
import { useAuth } from "./context/useAuth";
import Landing from "./pages/Landing";
import Guides from "./pages/Guides";
import Login from "./pages/Login";
import ConsentGate from "./pages/ConsentGate";
import Dashboard from "./pages/Dashboard";
import Practice from "./pages/Practice";
import Result from "./pages/Result";
import Progress from "./pages/Progress";
import Help from "./pages/Help";

function App() {
  const { user, loading } = useAuth();
  const [publicPage, setPublicPage] = useState("landing"); // landing | login
  const [appPage, setAppPage] = useState("dashboard"); // dashboard | practice | result | progress | help
  const [practiceDifficulty, setPracticeDifficulty] = useState("easy");
  const [lastSession, setLastSession] = useState(null);
  const prevUserIdRef = useRef(null);

  useEffect(() => {
    const nextUserId = user?._id || null;
    if (prevUserIdRef.current !== nextUserId) {
      prevUserIdRef.current = nextUserId;
      setAppPage("dashboard");
      setPublicPage("landing");
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-background dark:bg-dark-background text-light-on-surface-secondary dark:text-dark-on-surface-secondary font-body text-body-md">
        Loading...
      </div>
    );
  }

  if (!user) {
    if (publicPage === "login") {
      return <Login onBack={() => setPublicPage("landing")} />;
    }
    if (publicPage === "guides") {
      return (
        <Guides
          onBack={() => setPublicPage("landing")}
          onGetStarted={() => setPublicPage("login")}
        />
      );
    }
    return (
      <Landing
        onGetStarted={() => setPublicPage("login")}
        onOpenGuides={() => setPublicPage("guides")}
      />
    );
  }

  if (!user.isAdultConfirmed || !user.privacyAcceptedAt) {
    return <ConsentGate />;
  }

  const handleNavigate = (page) => {
    setAppPage(page);
  };

  if (appPage === "practice") {
    return (
      <Practice
        difficulty={practiceDifficulty}
        onNavigate={handleNavigate}
        onComplete={(session) => {
          setLastSession(session);
          setAppPage("result");
        }}
        onBackToDashboard={() => setAppPage("dashboard")}
      />
    );
  }

  if (appPage === "result") {
    return (
      <Result
        session={lastSession}
        onNavigate={handleNavigate}
        onPracticeAgain={() => setAppPage("practice")}
        onBackToDashboard={() => setAppPage("dashboard")}
        onSessionUpdated={(updated) => setLastSession(updated)}
      />
    );
  }

  if (appPage === "progress") {
    return (
      <Progress
        onNavigate={handleNavigate}
        onStartPractice={(difficulty = "easy") => {
          setPracticeDifficulty(difficulty);
          setAppPage("practice");
        }}
      />
    );
  }

  if (appPage === "help") {
    return <Help onNavigate={handleNavigate} />;
  }

  return (
    <Dashboard
      onNavigate={handleNavigate}
      onStartPractice={(difficulty = "easy") => {
        setPracticeDifficulty(difficulty);
        setAppPage("practice");
      }}
      onViewSession={(session) => {
        setLastSession(session);
        setAppPage("result");
      }}
    />
  );
}

export default App;
