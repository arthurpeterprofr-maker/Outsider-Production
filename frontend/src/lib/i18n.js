import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import { defaultContent } from "./content";
import { PREVIEW_KEY, isPreview, readPreview } from "./preview";

const BACKEND = process.env.REACT_APP_BACKEND_URL ?? "";
const LangContext = createContext(null);

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
export const deepMerge = (base, over) => {
  if (!isObj(base) || !isObj(over)) return over === undefined ? base : over;
  const out = { ...base };
  Object.keys(over).forEach((k) => { out[k] = deepMerge(base[k], over[k]); });
  return out;
};

// Site languages. Arabic is written right to left.
export const LANGS = ["fr", "en", "ar"];
export const isRtl = (l) => l === "ar";

const isStr = (v) => typeof v === "string";
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Arabic texts with French as the fallback: an empty Arabic text shows the French one, and so does a
// built-in translation whose French source was changed since (it would translate an outdated text).
export const withFallback = (fr, ar, frDef, arDef) => {
  if (fr === undefined) return ar;
  if (isStr(fr) || isStr(ar)) {
    if (!isStr(ar) || !ar.trim()) return fr;
    const stale = isStr(frDef) && ar === arDef && fr !== frDef;
    return stale ? fr : ar;
  }
  if (Array.isArray(fr)) {
    if (!Array.isArray(ar) || !ar.length) return fr;
    const base = same(ar, arDef) ? fr : ar; // untouched built-in list: follow the French length
    return base.map((_, i) => withFallback(fr[i], ar[i], frDef?.[i], arDef?.[i])).filter((x) => x !== undefined);
  }
  if (isObj(fr)) {
    const o = isObj(ar) ? ar : {};
    const out = { ...o, ...fr };
    Object.keys(fr).forEach((k) => { out[k] = withFallback(fr[k], o[k], frDef?.[k], arDef?.[k]); });
    return out;
  }
  return ar ?? fr;
};
// Text of a { fr, en, ar } field (film synopsis, artist bio…) in the current language, French when missing.
export const pick = (v, lang) => {
  if (!isObj(v)) return isStr(v) ? v : "";
  const x = v[lang];
  return isStr(x) && x.trim() ? x : v.fr || v.en || "";
};

export const asset = (url) => (url && url.startsWith("/api/") ? `${BACKEND}${url}` : url);

// Saved menus predate new pages: insert any default page link that is missing, before "contact".
const withNewPages = (site) => {
  LANGS.forEach((l) => {
    const nav = Array.isArray(site[l]?.nav) ? site[l].nav.map((n) => {
      const d = (defaultContent[l].nav || []).find((x) => x.id === n?.id);
      return d?.route && !n.route ? { ...n, route: d.route } : n;
    }) : null;
    if (!nav) return;
    (defaultContent[l].nav || []).filter((d) => d.route && !nav.some((n) => n.id === d.id)).forEach((d) => {
      const at = nav.findIndex((n) => n.id === "contact");
      nav.splice(at < 0 ? nav.length : at, 0, d);
    });
    site[l] = { ...site[l], nav };
  });
  // Films saved before the trailer field existed: add it so the admin shows it.
  if (Array.isArray(site.films)) site.films = site.films.map((f) => (f && typeof f === "object" && !("trailer" in f) ? { ...f, trailer: "" } : f));
  // Artists saved with a single "film": move it into the "videos" list; add the commercials list and the show/hide switches.
  if (Array.isArray(site.artists)) {
    site.artists = site.artists.map((ar) => {
      if (!ar || typeof ar !== "object") return ar;
      // Keys taken out and put back in tab order (Film, Pub, Photo) so the admin lists them in that order.
      const { film, showFilms, videos: vids, showAds, ads, showPhotos, photos, ...rest } = ar;
      const videos = Array.isArray(vids) ? vids : film ? [{ title: "", image: film.image || "", link: film.link || "" }] : [];
      return { ...rest, showFilms: showFilms !== false, videos, showAds: showAds !== false, ads: Array.isArray(ads) ? ads : [],
        showPhotos: showPhotos !== false, photos: Array.isArray(photos) ? photos : [] };
    });
  }
  // Old contact address on the domain without hyphen (outsidersproduction.ma), which has no mailbox: use the default one.
  if (site.contact && /@outsidersproduction\.ma$/i.test(String(site.contact.email || "").trim())) site.contact = { ...site.contact, email: defaultContent.contact.email };
  // Home order: keep saved order of known sections, append sections added since.
  const known = defaultContent.homeSections.map((s) => s.id);
  const saved = (Array.isArray(site.homeSections) ? site.homeSections : []).filter((s, i, a) => known.includes(s?.id) && a.findIndex((x) => x?.id === s.id) === i);
  site.homeSections = [...saved, ...defaultContent.homeSections.filter((d) => !saved.some((s) => s.id === d.id))];
  return site;
};
const build = (over) => withNewPages(deepMerge(defaultContent, over));

export const LangProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    let saved = null;
    try { saved = localStorage.getItem("op-lang"); } catch { /* ignore */ }
    return LANGS.includes(saved) ? saved : "fr";
  });
  const [site, setSite] = useState(defaultContent);

  const reload = useCallback(async () => {
    if (isPreview()) {
      const draft = readPreview();
      if (isObj(draft)) { setSite(build(draft)); return; }
    }
    try {
      const { data } = await axios.get(`${BACKEND}/api/content`);
      if (isObj(data?.content)) setSite(build(data.content));
    } catch {
      setSite(defaultContent);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);
  useEffect(() => {
    if (!isPreview()) return undefined;
    const onStorage = (e) => { if (e.key === PREVIEW_KEY) reload(); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [reload]);
  useEffect(() => {
    try { localStorage.setItem("op-lang", lang); } catch { /* ignore */ }
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useMemo(() => (lang === "ar"
    ? withFallback(site.fr || defaultContent.fr, site.ar, defaultContent.fr, defaultContent.ar)
    : site[lang] || defaultContent[lang]), [lang, site]);
  const value = useMemo(() => ({ lang, setLang, t, site, setSite, reload }), [lang, t, site, reload]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
};

export const useLang = () => useContext(LangContext);

// Arabic fonts are only downloaded once a visitor picks Arabic.
const ARABIC_FONTS = "https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600&display=swap";
const loadArabicFonts = () => {
  if (document.getElementById("op-arabic-fonts")) return;
  const link = document.createElement("link");
  link.id = "op-arabic-fonts";
  link.rel = "stylesheet";
  link.href = ARABIC_FONTS;
  document.head.appendChild(link);
};

// Right-to-left layout for Arabic on the public site; the admin keeps its own language and stays left to right.
export const LangDir = () => {
  const { lang } = useLang();
  const { pathname } = useLocation();
  useEffect(() => {
    if (isRtl(lang)) loadArabicFonts();
    document.documentElement.dir = isRtl(lang) && !pathname.startsWith("/admin") ? "rtl" : "ltr";
  }, [lang, pathname]);
  return null;
};
