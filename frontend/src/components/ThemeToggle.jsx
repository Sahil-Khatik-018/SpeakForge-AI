import { useTheme } from "../context/useTheme.js";

const OPTIONS = [
  { mode: "light", icon: "light_mode", label: "Light theme" },
  { mode: "dark", icon: "dark_mode", label: "Dark theme" },
];

export default function ThemeToggle({
  displayClass = "inline-flex",
  className = "",
}) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className={`${displayClass} items-center p-gutter-xs rounded-full bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline ${className}`}
    >
      {OPTIONS.map(({ mode, icon, label }) => {
        const active = resolvedTheme === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => setTheme(mode)}
            aria-label={label}
            aria-pressed={active}
            className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change ${
              active
                ? "bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-sm dark:shadow-none"
                : "bg-transparent text-light-on-surface-secondary dark:text-dark-on-surface-secondary hover:text-light-on-surface dark:hover:text-dark-on-surface"
            }`}
          >
            <span
              className="material-symbols-outlined text-body-md"
              aria-hidden="true"
            >
              {icon}
            </span>
          </button>
        );
      })}
    </div>
  );
}
