import { useId } from "react";
import { motion } from "motion/react";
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
export function TextField({ label, error, hint, className = "", ...input }) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="font-label text-[13px] text-fg">
        {label}
      </label>
      <input
        id={id}
        className={`${field} ${error ? "border-error" : ""}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        {...input}
      />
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
