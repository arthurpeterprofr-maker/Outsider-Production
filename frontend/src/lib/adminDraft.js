import { createContext, useContext } from "react";

// True while the content editor holds changes that are not saved yet (read by the admin tabs and logout).
export const unsaved = { current: false };

// Gives nested fields access to the whole draft (e.g. the artist filters for the category picker).
export const DraftContext = createContext(null);
export const useDraft = () => useContext(DraftContext);

// "Nadia Assad" -> "nadia-assad"
export const slugify = (s) => String(s || "")
  .normalize("NFD").replace(/[̀-ͯ]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Fills the technical ids the editor no longer shows: artist URL ids and filter keys.
export const fillTechnicalIds = (draft) => {
  const used = new Set();
  const unique = (base, fallback) => {
    let s = base || fallback;
    let n = 2;
    while (used.has(s)) { s = `${base || fallback}-${n}`; n += 1; }
    used.add(s);
    return s;
  };
  const artists = Array.isArray(draft.artists) ? draft.artists.map((ar, i) => {
    if (ar?.slug && !used.has(ar.slug)) { used.add(ar.slug); return ar; }
    return { ...ar, slug: unique(slugify(ar?.name), `artiste-${i + 1}`) };
  }) : draft.artists;
  used.clear();
  const filters = Array.isArray(draft.artistFilters) ? draft.artistFilters.map((group) => (Array.isArray(group) ? group.map((f, i) => {
    if (f?.key && !used.has(f.key)) { used.add(f.key); return f; }
    return { ...f, key: unique(slugify(f?.fr || f?.en), `filtre-${i + 1}`) };
  }) : group)) : draft.artistFilters;
  return { ...draft, artists, artistFilters: filters };
};

// "[Campagne 02]" style placeholders left from the template.
// Also the template phone number "+212 522 00 00 00".
export const isPlaceholder = (v) => typeof v === "string" && (/^\s*\[[^\]]*\]\s*$/.test(v) || /^\s*\+212 522 00 00 00\s*$/.test(v));
