import ThemeToggle from "./ThemeToggle.jsx";
import { useTheme } from "../context/useTheme.js";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", mobileLabel: "Home", icon: "home" },
  { key: "practice", label: "Practice", mobileLabel: "Practice", icon: "mic" },
  {
    key: "progress",
    label: "Progress",
    mobileLabel: "Progress",
    icon: "trending_up",
  },
  { key: "help", label: "Help", mobileLabel: "Help", icon: "help_outline" },
];

const getInitials = (name, email) => {
  if (typeof name === "string" && name.trim()) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }
  if (typeof email === "string" && email.trim()) {
    return email.trim().slice(0, 2).toUpperCase();
  }
  return "SF";
};

export default function AppShell({
  activePage,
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
  const { resolvedTheme, setTheme } = useTheme();
  const initials = getInitials(user?.name, user?.email);

  const toggleMobileTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <div className="min-h-screen flex bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-60 shrink-0 min-h-screen sticky top-0 h-screen flex-col justify-between bg-light-surface/80 dark:bg-dark-surface/80 backdrop-blur-md border-r border-light-outline dark:border-dark-outline p-gutter-lg">
        <div className="flex flex-col gap-gutter-xl">
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="flex items-center gap-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md"
          >
            <span className="w-8 h-8 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                graphic_eq
              </span>
            </span>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              SpeakForge AI
            </span>
          </button>

          <nav aria-label="Primary navigation" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const isActive =
                activePage === item.key ||
                (activePage === "result" && item.key === "dashboard");
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.key)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full font-label text-label-lg transition-colors duration-state-change text-left ${
                    isActive
                      ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                      : "text-light-on-surface-secondary dark:text-dark-on-surface-secondary hover:bg-light-surface-secondary dark:hover:bg-dark-surface-secondary hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-gutter-md border-t border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            18+ · Audio never stored
          </span>
        </div>
      </aside>

      {/* Main Workspace */}
      <div
        className={`flex-1 flex flex-col min-w-0 ${
          hideMobileNav ? "" : "pb-24 md:pb-0"
        }`}
      >
        {/* Top Utility Bar */}
        <header
          className={`sticky top-0 z-30 bg-light-background/70 md:bg-light-background/90 dark:bg-dark-background/65 md:dark:bg-dark-background/90 backdrop-blur-xl md:backdrop-blur-md border-b border-light-outline/80 dark:border-dark-outline/80 ${
            hideMobileHeader ? "hidden md:block" : ""
          }`}
        >
          <div
            className={`${maxWidthClass} mx-auto px-gutter-md sm:px-gutter-lg h-14 md:h-16 flex items-center justify-between gap-gutter-md`}
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <div className="flex md:hidden items-center gap-gutter-sm">
                <span className="w-7 h-7 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-body-lg"
                    aria-hidden="true"
                  >
                    graphic_eq
                  </span>
                </span>
                <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                  SpeakForge AI
                </span>
              </div>

              <div className="hidden md:flex items-center min-w-0">
                {headerLeft || (
                  <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary truncate">
                    Daily Speaking &amp; Interview Coach
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-gutter-sm shrink-0">
              <ThemeToggle displayClass="hidden sm:inline-flex" />

              <button
                type="button"
                onClick={toggleMobileTheme}
                aria-label="Toggle theme"
                className="sm:hidden w-9 h-9 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  {resolvedTheme === "dark" ? "light_mode" : "dark_mode"}
                </span>
              </button>

              {headerRight || (
                <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-light-outline dark:border-dark-outline">
                  {user?.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name || "User"}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-light-outline dark:border-dark-outline"
                    />
                  ) : (
                    <span className="w-8 h-8 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center font-label text-label-md">
                      {initials}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={onLogout}
                    className="hidden sm:inline font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:opacity-75 transition-opacity duration-state-change"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main
          className={`flex-1 ${maxWidthClass} w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg`}
        >
          {children}
        </main>
      </div>

      {/* Touch-Friendly Floating Glassy Mobile Bottom Navigation */}
      {!hideMobileNav && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-3 inset-x-3 z-30 h-16 px-gutter-sm rounded-2xl bg-light-surface/65 dark:bg-dark-surface/55 backdrop-blur-xl border border-light-outline/80 dark:border-dark-outline/80 shadow-lg flex items-center justify-around"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activePage === item.key ||
              (activePage === "result" && item.key === "dashboard");
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                aria-current={isActive ? "page" : undefined}
                className={`flex-1 flex flex-col items-center justify-center py-gutter-xs rounded-xl transition-all duration-surface-enter ease-surface-enter ${
                  isActive
                    ? "text-light-primary dark:text-accent"
                    : "text-light-on-surface-secondary dark:text-dark-on-surface-secondary"
                }`}
              >
                <span
                  className={`flex items-center justify-center rounded-full transition-all duration-surface-enter ease-surface-enter ${
                    isActive
                      ? "-translate-y-2.5 w-10 h-10 bg-light-surface/90 dark:bg-dark-surface-secondary/90 backdrop-blur-2xl border border-light-primary/20 dark:border-accent/40 shadow-md"
                      : "translate-y-0 w-8 h-7"
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                </span>
                <span
                  className={`font-label text-label-md transition-all duration-state-change ${
                    isActive ? "-mt-1.5 font-semibold" : ""
                  }`}
                >
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
