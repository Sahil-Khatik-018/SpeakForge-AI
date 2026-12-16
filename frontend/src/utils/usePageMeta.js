import { useEffect } from "react";

export const SITE_TITLE = "SpeakForge — Daily speaking practice for interviews and real life";
export const SITE_DESCRIPTION =
  "Answer a real interview question out loud, get honest feedback on clarity, filler words and pace, then say it better. Two minutes a day.";

const setMeta = (name, content) => {
  let el = document.head.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

/**
 * Sets the tab title, description and whether search engines may index this page.
 * Signed-in pages are noindex: they're personal and useless in search results.
 */
export default function usePageMeta({ title, description = SITE_DESCRIPTION, noindex = false } = {}) {
  useEffect(() => {
    document.title = title ? `${title} · SpeakForge` : SITE_TITLE;
    setMeta("description", description);
    setMeta("robots", noindex ? "noindex, nofollow" : "index, follow");
  }, [title, description, noindex]);
}
