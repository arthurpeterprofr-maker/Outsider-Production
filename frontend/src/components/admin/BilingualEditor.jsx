import { useState } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { useAdminLang, useAT } from "../../lib/adminI18n";
import { BiPair, labelOf } from "./FieldEditor";
import { defaultContent } from "../../lib/content";

// Edits the French, English and Arabic texts of one section together (fr.<key>, en.<key> and ar.<key> share the same shape).
const HIDDEN = ["id", "route", "slug", "key"];
const LONG = ["bio", "synopsis", "quote", "intro", "note", "blurb", "text", "paragraphs", "success", "lead", "role"];
// Small interface words (buttons, sort labels…), grouped apart so the main texts stay readable.
export const MINOR = ["view", "watch", "soon", "close", "directed", "all", "viewAll", "search", "noResult", "sortDefault", "sortNew", "sortOld",
  "trailer", "previous", "next", "film", "photo", "back", "none", "scroll", "form", "labels", "explore", "connect", "rights", "links",
  "festivals", "more", "moreCta", "caption", "projectTypes"];
// Lists whose length is tied to the site structure (menu entries, founders, discover banners).
const FIXED = [/^nav$/, /^founders\.people$/, /^discover\.items$/, /^footer\.links$/];

const blankLike = (v) => {
  if (typeof v === "string") return "";
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankLike(x)]));
  return v;
};
const nameOf = (v) => (typeof v === "string" ? v : v?.title || v?.name || v?.label || v?.source || "");

// Built-in text at a path such as "fr.about.paragraphs.0", to spot an Arabic translation whose French source changed.
const defAt = (lng, path) => path.split(".").slice(1).reduce((o, k) => (o == null ? undefined : o[k]), defaultContent[lng]);

const BiNode = ({ k, fr, en, ar, onFr, onEn, onAr, path }) => {
  const lang = useAdminLang();
  const key = typeof k === "number" ? "" : k;
  if (HIDDEN.includes(key)) return null;
  const label = typeof k === "number" ? "" : labelOf(k, lang);
  if (typeof fr === "string" || (fr == null && typeof en === "string")) {
    const long = LONG.includes(key) || LONG.some((l) => path.split(".").includes(l)) || (fr || "").length > 90;
    const defFr = defAt("fr", path);
    const arStale = typeof defFr === "string" && typeof ar === "string" && ar !== "" && ar === defAt("ar", path) && fr !== defFr;
    return <BiPair label={label} fr={fr ?? ""} en={en ?? ""} ar={ar ?? ""} onFr={onFr} onEn={onEn} onAr={onAr} path={path} long={long} arStale={arStale} />;
  }
  if (Array.isArray(fr)) return <BiList k={k} fr={fr} en={Array.isArray(en) ? en : []} ar={Array.isArray(ar) ? ar : []} onFr={onFr} onEn={onEn} onAr={onAr} path={path} />;
  if (fr && typeof fr === "object") {
    const enObj = en && typeof en === "object" ? en : {};
    const arObj = ar && typeof ar === "object" ? ar : {};
    return (
      <div className="space-y-5">
        {label && typeof k !== "number" && <p className="font-display text-lg text-white">{label}</p>}
        {Object.keys(fr).map((ck) => (
          <BiNode key={ck} k={ck} fr={fr[ck]} en={enObj[ck]} ar={arObj[ck]} path={`${path}.${ck}`}
            onFr={(v) => onFr({ ...fr, [ck]: v })} onEn={(v) => onEn({ ...enObj, [ck]: v })} onAr={(v) => onAr({ ...arObj, [ck]: v })} />
        ))}
      </div>
    );
  }
  return null;
};

const BiList = ({ k, fr, en, ar, onFr, onEn, onAr, path }) => {
  const lang = useAdminLang();
  const a = useAT();
  const rel = path.split(".").slice(1).join(".");
  const fixed = FIXED.some((re) => re.test(rel));
  const n = Math.max(fr.length, en.length);
  const pad = (list) => Array.from({ length: n }, (_, i) => (list[i] !== undefined ? list[i] : blankLike(fr[i] ?? en[i])));
  const F = pad(fr);
  const E = pad(en);
  // Arabic follows the French list; items not translated yet stay empty (the site then shows the French text).
  const A = pad(ar);
  const move = (i, j) => {
    if (j < 0 || j >= n) return;
    const sw = (l) => { const c = [...l]; [c[i], c[j]] = [c[j], c[i]]; return c; };
    onFr(sw(F)); onEn(sw(E)); onAr(sw(A));
  };
  const remove = (i) => {
    if (!window.confirm(a.confirmRemoveItem(nameOf(F[i]) || nameOf(E[i])))) return;
    onFr(F.filter((_, j) => j !== i)); onEn(E.filter((_, j) => j !== i)); onAr(A.filter((_, j) => j !== i));
  };
  const add = () => { const t = blankLike(F[n - 1] ?? ""); onFr([...F, t]); onEn([...E, blankLike(t)]); onAr([...A, blankLike(t)]); };
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-white/10 p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button type="button" onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 font-display text-lg text-white">
          {labelOf(k, lang)}<ChevronDown className={`h-4 w-4 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {!fixed && <button type="button" onClick={add} className="op-admin-btn" data-testid={`cms-add-${path}`}><Plus className="h-3.5 w-3.5" />{a.add}</button>}
      </div>
      {open && (
        <div className="space-y-4">
          {F.map((item, i) => (
            <div key={i} className="flex items-start gap-3" data-testid={`cms-item-${path}.${i}`}>
              {!fixed && n > 1 && (
                <div className="mt-7 flex flex-col text-zinc-500">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="hover:text-white disabled:opacity-20" aria-label="monter"><ChevronUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === n - 1} className="hover:text-white disabled:opacity-20" aria-label="descendre"><ChevronDown className="h-4 w-4" /></button>
                </div>
              )}
              <div className={`min-w-0 flex-1 ${typeof item === "object" ? "border border-white/10 bg-white/[0.02] p-4" : ""}`}>
                <BiNode k={i} fr={item} en={E[i]} ar={A[i]} path={`${path}.${i}`}
                  onFr={(v) => onFr(F.map((x, j) => (j === i ? v : x)))} onEn={(v) => onEn(E.map((x, j) => (j === i ? v : x)))}
                  onAr={(v) => onAr(A.map((x, j) => (j === i ? v : x)))} />
              </div>
              {!fixed && (
                <button type="button" onClick={() => remove(i)} className="mt-7 text-zinc-500 hover:text-red-400" aria-label={a.remove} title={a.remove} data-testid={`cms-remove-${path}.${i}`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// One section of texts (e.g. "films"): main texts first, interface words folded below.
export const BilingualSection = ({ sectionKey, draft, setDraft }) => {
  const a = useAT();
  const fr = draft.fr?.[sectionKey];
  const en = draft.en?.[sectionKey];
  const setFr = (v) => setDraft((d) => ({ ...d, fr: { ...d.fr, [sectionKey]: v } }));
  const setEn = (v) => setDraft((d) => ({ ...d, en: { ...d.en, [sectionKey]: v } }));
  const ar = draft.ar?.[sectionKey];
  const setAr = (v) => setDraft((d) => ({ ...d, ar: { ...d.ar, [sectionKey]: v } }));
  if (fr === undefined) return null;
  if (typeof fr !== "object" || Array.isArray(fr)) {
    return <BiNode k={sectionKey} fr={fr} en={en} ar={ar} onFr={setFr} onEn={setEn} onAr={setAr} path={`fr.${sectionKey}`} />;
  }
  const enObj = en && typeof en === "object" ? en : {};
  const arObj = ar && typeof ar === "object" ? ar : {};
  const keys = Object.keys(fr).filter((k) => !HIDDEN.includes(k));
  const main = keys.filter((k) => !MINOR.includes(k));
  const minor = keys.filter((k) => MINOR.includes(k));
  const node = (ck) => (
    <BiNode key={ck} k={ck} fr={fr[ck]} en={enObj[ck]} ar={arObj[ck]} path={`fr.${sectionKey}.${ck}`}
      onFr={(v) => setFr({ ...fr, [ck]: v })} onEn={(v) => setEn({ ...enObj, [ck]: v })} onAr={(v) => setAr({ ...arObj, [ck]: v })} />
  );
  return (
    <div className="space-y-6">
      {main.map(node)}
      {minor.length > 0 && (
        <details className="group/minor border border-white/10">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-body text-sm text-zinc-300">
            {a.minorTexts}<ChevronDown className="h-4 w-4 transition-transform group-open/minor:rotate-180" />
          </summary>
          <div className="space-y-6 border-t border-white/10 p-4">{minor.map(node)}</div>
        </details>
      )}
    </div>
  );
};
