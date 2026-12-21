// Build-time plugin: adds the Content-Security-Policy, canonical URL and the crawler files.
// It runs only for production builds, because Vite's dev server needs inline scripts.

const PUBLIC_PAGES = ["/", "/guides"];
const PRIVATE_PREFIXES = ["/dashboard", "/practice", "/result", "/progress", "/help", "/profile", "/my-data", "/login", "/signup", "/forgot-password"];

const originOf = (url) => {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

export function buildCsp(apiUrl) {
  const api = originOf(apiUrl);
  const google = "https://accounts.google.com";
  return [
    "default-src 'self'",
    `script-src 'self' ${google}/gsi/client`,
    // Inline style attributes are how the animations set transforms.
    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com ${google}/gsi/style`,
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://*.googleusercontent.com",
    "media-src 'self' blob:",
    `connect-src 'self' ${api || "https:"} ${google}/gsi/`,
    `frame-src ${google}/gsi/`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    // Skipped for a local http API so `vite preview` keeps working.
    ...(api && api.startsWith("http:") ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export default function siteMeta({ siteUrl, apiUrl }) {
  const site = siteUrl ? siteUrl.replace(/\/+$/, "") : "";
  return {
    name: "speakforge-site-meta",
    apply: "build",
    transformIndexHtml(html) {
      const tags = [
        { tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: buildCsp(apiUrl) }, injectTo: "head-prepend" },
      ];
      if (site) {
        tags.push(
          { tag: "link", attrs: { rel: "canonical", href: `${site}/` }, injectTo: "head" },
          { tag: "meta", attrs: { property: "og:url", content: `${site}/` }, injectTo: "head" },
        );
      }
      return { html, tags };
    },
    generateBundle() {
      const robots = [
        "User-agent: *",
        "Allow: /",
        ...PRIVATE_PREFIXES.map((p) => `Disallow: ${p}`),
        ...(site ? ["", `Sitemap: ${site}/sitemap.xml`] : []),
        "",
      ].join("\n");
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots });

      if (site) {
        const today = new Date().toISOString().slice(0, 10);
        const urls = PUBLIC_PAGES.map(
          (p) => `  <url><loc>${site}${p}</loc><lastmod>${today}</lastmod><priority>${p === "/" ? "1.0" : "0.7"}</priority></url>`,
        ).join("\n");
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        });
      } else {
        this.warn("VITE_SITE_URL is not set: skipping sitemap.xml and canonical URL.");
      }
    },
  };
}
