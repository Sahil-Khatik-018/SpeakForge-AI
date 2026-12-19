import { motion } from "motion/react";
import { Home, LifeBuoy, LineChart, LogOut, Mic, ShieldCheck } from "lucide-react";
import Wordmark from "./brand/Wordmark";
import Avatar from "./brand/Avatar";
import Mascot from "./brand/Mascot";
import { MASCOT_NAME } from "./brand/mascotName";
import { ThemeButton } from "./landing/Nav";
import { Stagger } from "./app/ui";
import { btn } from "./app/styles";
import usePageMeta from "../utils/usePageMeta";

const NAV_ITEMS = [
  { key: "dashboard", label: "Home", icon: Home },
  { key: "practice", label: "Practice", icon: Mic },
  { key: "progress", label: "Progress", icon: LineChart },
  { key: "help", label: "Help", icon: LifeBuoy },
];

const PAGE_TITLES = { dashboard: "Home", practice: "Practice", result: "Your feedback", progress: "Progress", help: "Help", profile: "Profile" };

const isActiveKey = (activePage, key) =>
  activePage === key || (activePage === "result" && key === "dashboard");

/** Page frame for the signed-in app. The admin panel passes its own `navItems` ({ key, label, icon, badge }). */
export default function AppShell({
  activePage,
  navItems = NAV_ITEMS,
  title = PAGE_TITLES[activePage] || "Home",
  onNavigate,
  user,
  onLogout,
  headerLeft = null,
  headerRight = null,
  maxWidthClass = "max-w-5xl",
  hideMobileNav = false,
  hideMobileHeader = false,
  children,
}) {
  usePageMeta({ title, noindex: true });
  return (
    <div className="grain min-h-screen flex bg-page text-fg">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-[232px] shrink-0 sticky top-0 h-screen flex-col justify-between border-r border-line px-4 py-6">
        <div className="flex flex-col gap-10">
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="self-start px-2 text-[22px] text-fg rounded-md"
            aria-label="SpeakForge home"
          >
            <Wordmark />
          </button>

          <nav aria-label="Primary navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActiveKey(activePage, item.key);
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.key)}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 h-11 px-3.5 rounded-full font-label text-[14px] font-medium text-left transition-colors ${
                    active ? "text-on-invert" : "text-muted hover:text-fg"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-full bg-invert"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  {!active && (
                    <span className="absolute inset-0 rounded-full bg-card-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                  <Icon size={18} strokeWidth={1.9} className="relative" />
                  <span className="relative">{item.label}</span>
                  {item.badge > 0 ? (
                    <span className="relative ml-auto min-w-6 h-6 px-1.5 grid place-items-center rounded-full bg-ember text-ink text-[12px]">{item.badge}</span>
                  ) : (
                    active && <span className="relative ml-auto w-1.5 h-1.5 rounded-full bg-ember" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rounded-[20px] border border-line bg-card p-3.5 flex items-center gap-3">
          <Mascot mood="idle" size={38} title={MASCOT_NAME} />
          <p className="font-body text-[12.5px] leading-snug text-muted">
            <span className="text-fg font-medium">{MASCOT_NAME} is here.</span> Recordings are never saved. 18+ only.
          </p>
        </div>
      </aside>

      {/* Main column */}
      <div className={`flex-1 flex flex-col min-w-0 ${hideMobileNav ? "" : "pb-28 md:pb-0"}`}>
        <header
          className={`sticky top-0 z-30 bg-page/80 backdrop-blur-xl border-b border-line/70 ${
            hideMobileHeader ? "hidden md:block" : ""
          }`}
        >
          <div className={`${maxWidthClass} mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4`}>
            <div className="flex items-center gap-3 min-w-0">
              <span className="md:hidden text-[20px] text-fg">
                <Wordmark />
              </span>
              <div className="hidden md:flex items-center min-w-0 font-mono text-[12px] uppercase tracking-[0.12em] text-muted">
                {headerLeft || <span className="truncate">Daily speaking coach</span>}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {user?.isAdmin && navItems === NAV_ITEMS && (
                <button type="button" onClick={() => onNavigate("admin")} className={btn.quiet}>
                  <ShieldCheck size={16} /> Admin
                </button>
              )}
              <ThemeButton />
              {headerRight || (
                <div className="flex items-center gap-2 pl-2 ml-1 border-l border-line">
                  <button
                    type="button"
                    onClick={() => onNavigate("profile")}
                    aria-label="Your profile"
                    aria-current={activePage === "profile" ? "page" : undefined}
                    className="rounded-full hover:opacity-80 transition-opacity"
                  >
                    <Avatar user={user} />
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    aria-label="Sign out"
                    className="w-9 h-9 sm:w-auto sm:px-3 rounded-full grid sm:flex place-items-center items-center gap-1.5 font-label text-[13px] text-muted hover:text-fg hover:bg-card-2 transition-colors"
                  >
                    <LogOut size={16} strokeWidth={1.9} />
                    <span className="hidden sm:inline">Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <Stagger
          as="main"
          className={`flex-1 ${maxWidthClass} w-full mx-auto px-5 sm:px-8 py-8 md:py-12 flex flex-col gap-6`}
        >
          {children}
        </Stagger>
      </div>

      {/* Mobile bottom navigation */}
      {!hideMobileNav && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-4 inset-x-4 z-30 h-16 p-1.5 rounded-full bg-ink/95 dark:bg-card/95 backdrop-blur-xl border border-ink-soft dark:border-line shadow-[0_18px_40px_-16px_rgba(22,19,15,0.55)] flex items-center"
        >
          {navItems.map((item) => {
            const active = isActiveKey(activePage, item.key);
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={`relative flex-1 h-full rounded-full flex items-center justify-center gap-1.5 font-label text-[12.5px] font-medium transition-colors ${
                  active ? "text-ink" : "text-paper/60 dark:text-muted"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-active"
                    className="absolute inset-0 rounded-full bg-ember"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon size={18} strokeWidth={2} className="relative" />
                {item.badge > 0 && !active && <span className="absolute top-2 right-[calc(50%-16px)] w-2.5 h-2.5 rounded-full bg-ember" />}
                {active && <span className="relative">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
