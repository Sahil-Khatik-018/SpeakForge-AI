import { useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { Cpu, History, Inbox as InboxIcon, LayoutGrid, MessageSquareText, Users as UsersIcon, X } from "lucide-react";
import AppShell from "../../components/AppShell";
import { useAuth } from "../../context/useAuth";
import { getAlerts } from "../../services/admin.service";
import NotFound from "../NotFound";
import Activity from "./Activity";
import AiUsage from "./AiUsage";
import Inbox from "./Inbox";
import Overview from "./Overview";
import Reviews from "./Reviews";
import UserDetail from "./UserDetail";
import Users from "./Users";

const CHECK_EVERY_MS = 10_000;

/** Asks the server for waiting work, and reports a help message that arrives while the panel is open. */
function useAlerts() {
  const [alerts, setAlerts] = useState({ newMessages: 0, pendingReviews: 0, latest: null });
  const [arrived, setArrived] = useState(null);
  const lastSeen = useRef(null);

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const next = await getAlerts();
        if (!active) return;
        const latestId = next.latest?._id || "";
        // Ids grow with time, so a bigger one is a newer message.
        if (lastSeen.current !== null && latestId > lastSeen.current) setArrived(next.latest);
        if (latestId > (lastSeen.current ?? "")) lastSeen.current = latestId;
        else lastSeen.current ??= "";
        setAlerts(next);
      } catch {
        // Offline for a moment: the next check tries again.
      }
    };
    check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return { alerts, arrived, dismiss: () => setArrived(null) };
}

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { alerts, arrived, dismiss } = useAlerts();

  const navItems = [
    { key: "overview", label: "Overview", icon: LayoutGrid },
    { key: "inbox", label: "Inbox", icon: InboxIcon, badge: alerts.newMessages },
    { key: "users", label: "Users", icon: UsersIcon },
    { key: "reviews", label: "Reviews", icon: MessageSquareText, badge: alerts.pendingReviews },
    { key: "ai", label: "AI", icon: Cpu },
    { key: "activity", label: "Activity", icon: History },
  ];
  const activePage = pathname.split("/")[2] || "overview";
  const label = navItems.find((item) => item.key === activePage)?.label || "Admin";

  const go = (key) => {
    if (key === "overview") navigate("/admin");
    else navigate(navItems.some((item) => item.key === key) ? `/admin/${key}` : `/${key}`);
  };

  return (
    <>
      <AppShell
        activePage={activePage}
        navItems={navItems}
        title={alerts.newMessages ? `(${alerts.newMessages}) ${label}` : label}
        onNavigate={go}
        user={user}
        onLogout={logout}
        headerLeft={<span>Admin</span>}
      >
        <Routes>
          <Route index element={<Overview alerts={alerts} />} />
          <Route path="inbox" element={<Inbox latestId={alerts.latest?._id} />} />
          <Route path="users" element={<Users />} />
          <Route path="users/:id" element={<UserDetail />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="ai" element={<AiUsage />} />
          <Route path="activity" element={<Activity />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AppShell>

      <AnimatePresence>
        {arrived && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 right-4 left-4 sm:left-auto sm:w-96 z-40 flex items-center gap-3 rounded-2xl border border-line bg-card p-4 shadow-[0_18px_40px_-16px_rgba(22,19,15,0.55)]"
          >
            <InboxIcon size={20} className="text-ember shrink-0" />
            <button
              type="button"
              onClick={() => {
                dismiss();
                go("inbox");
              }}
              className="flex-1 min-w-0 text-left font-body text-[14px] text-muted"
            >
              <span className="block font-medium text-fg">New help message from {arrived.name}</span>
              <span className="block truncate">{arrived.subject}</span>
            </button>
            <button type="button" aria-label="Dismiss" onClick={dismiss} className="text-muted hover:text-fg">
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
