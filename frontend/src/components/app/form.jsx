import { useId, useState } from "react";
import { motion } from "motion/react";
import { Eye, EyeOff } from "lucide-react";
import { field } from "./styles";
import { STATES } from "../../utils/profileOptions";

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="font-body text-[13px] text-error dark:text-[#ff8a75]">
      {children}
    </p>
  );
}

/** Labelled input with its error message directly underneath. */
export function TextField({ label, error, hint, action, className = "", ...input }) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="font-label text-[13px] text-fg">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`${field} w-full ${action ? "pr-12" : ""} ${error ? "border-error" : ""}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          {...input}
        />
        {action}
      </div>
      {error ? (
        <FieldError id={`${id}-note`}>{error}</FieldError>
      ) : (
        hint && (
          <p id={`${id}-note`} className="font-body text-[13px] text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** Password input with a show/hide button. `onVisibleChange` lets the page react, e.g. Bolu closes his eyes. */
export function PasswordField({ onVisibleChange, ...props }) {
  const [shown, setShown] = useState(false);
  const toggle = () => {
    setShown(!shown);
    onVisibleChange?.(!shown);
  };
  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      autoCapitalize="none"
      spellCheck={false}
      action={
        <button
          type="button"
          onClick={toggle}
          aria-label={shown ? "Hide password" : "Show password"}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full grid place-items-center text-muted hover:text-fg hover:bg-card-2 transition-colors"
        >
          {shown ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      }
    />
  );
}

export function StateSelect({ value, onChange, error }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-label text-[13px] text-fg">
        State
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="address-level1"
        className={`${field} ${error ? "border-error" : ""}`}
      >
        <option value="" disabled>
          Choose your state
        </option>
        {STATES.map((state) => (
          <option key={state}>{state}</option>
        ))}
      </select>
      <FieldError>{error}</FieldError>
    </div>
  );
}

const optionSkin = (active) =>
  active ? "bg-ember border-ember text-ink" : "bg-card border-line text-fg hover:border-fg/40";

/** Tap-to-choose answers. */
export function Choices({ label, options, value, onChange }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {options.map((option) => (
        <motion.button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          whileTap={{ scale: 0.97 }}
          onClick={() => onChange(option.value)}
          className={`min-h-13 px-4 py-3 rounded-2xl border text-left font-label text-[15px] transition-colors ${optionSkin(value === option.value)}`}
        >
          {option.label}
        </motion.button>
      ))}
    </div>
  );
}

/** 1 to 10 self-rating. */
export function Scale({ label, low, high, value, onChange }) {
  return (
    <div>
      <div role="radiogroup" aria-label={label} className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            onClick={() => onChange(n)}
            className={`h-12 rounded-xl border font-label text-[15px] tabular-nums transition-colors ${optionSkin(value === n)}`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-between font-body text-[13px] text-muted">
        <span>1 · {low}</span>
        <span>{high} · 10</span>
      </div>
    </div>
  );
}
