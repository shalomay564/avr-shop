import { useEffect } from "react";

type Seo = { title: string; description?: string; image?: string | null; noindex?: boolean; jsonLd?: object | null };
const SITE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "");

function meta(attr: "name" | "property", key: string, content?: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!content) { el?.remove(); return; }
  if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute("content", content);
}

// Заголовок, опис, Open Graph, canonical та Schema.org для поточної сторінки
export function useSeo(s: Seo) {
  const key = JSON.stringify(s);
  useEffect(() => {
    const url = (SITE ?? window.location.origin) + window.location.pathname;
    document.title = s.title;
    meta("name", "description", s.description);
    meta("property", "og:title", s.title);
    meta("property", "og:description", s.description);
    meta("property", "og:type", "website");
    meta("property", "og:url", url);
    meta("property", "og:locale", "uk_UA");
    meta("property", "og:image", s.image ?? null);
    meta("name", "twitter:card", s.image ? "summary_large_image" : "summary");
    meta("name", "robots", s.noindex ? "noindex, nofollow" : null);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = url;
    document.getElementById("ld-json")?.remove();
    if (s.jsonLd) {
      const ld = document.createElement("script");
      ld.id = "ld-json"; ld.type = "application/ld+json"; ld.textContent = JSON.stringify(s.jsonLd);
      document.head.appendChild(ld);
    }
    return () => { document.getElementById("ld-json")?.remove(); meta("name", "robots", null); };
  }, [key]);
}
