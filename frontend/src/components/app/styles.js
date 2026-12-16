// Shared class strings for the signed-in app, so every page uses the same buttons and fields.

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-label text-[14px] font-medium transition-[transform,background-color,opacity,color] duration-200 active:scale-[0.97] disabled:opacity-45 disabled:pointer-events-none";

export const btn = {
  primary: `${base} h-11 px-5 bg-invert text-on-invert hover:opacity-90`,
  ember: `${base} h-12 px-6 bg-ember text-ink hover:bg-[#f0683a]`,
  ghost: `${base} h-10 px-4 border border-line bg-card text-fg hover:bg-card-2`,
  quiet: `${base} h-9 px-3 text-muted hover:text-fg hover:bg-card-2`,
  danger: `${base} h-10 px-4 bg-error text-white hover:opacity-90`,
};

export const field =
  "w-full h-11 px-4 rounded-2xl bg-card border border-line text-fg font-body text-[15px] placeholder:text-muted/70 focus:outline-none focus:border-ember focus:ring-4 focus:ring-ember/15 transition";

export const scoreTone = (score) => {
  if (score >= 75) return { label: "Strong answer", text: "text-sage dark:text-[#7fc4a8]", bar: "bg-sage dark:bg-[#7fc4a8]", chip: "bg-sage-soft text-sage dark:bg-[#7fc4a8]/15 dark:text-[#7fc4a8]" };
  if (score >= 50) return { label: "Good progress", text: "text-ember", bar: "bg-ember", chip: "bg-ember-soft text-ember-deep dark:bg-ember/15 dark:text-[#f0835e]" };
  return { label: "Keep practicing", text: "text-[#b8860b] dark:text-sun", bar: "bg-sun", chip: "bg-sun/25 text-[#8a5a00] dark:bg-sun/15 dark:text-sun" };
};
