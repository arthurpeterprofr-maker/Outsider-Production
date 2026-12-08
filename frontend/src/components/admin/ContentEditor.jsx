import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Save, RotateCcw, Eye, History, ChevronDown, ExternalLink } from "lucide-react";
import { useLang, deepMerge } from "../../lib/i18n";
import { defaultContent } from "../../lib/content";
import { Versions } from "./Versions";
import { PREVIEW_KEY } from "../../lib/preview";
import { FieldEditor } from "./FieldEditor";
import { HomeOrderEditor, SectionSwitch, BLOCK_SECTION, toggleSection } from "./HomeOrderEditor";
import { useAdminLang, useAT } from "../../lib/adminI18n";
import { BilingualSection } from "./BilingualEditor";
import { labelOf } from "./FieldEditor";
import { DraftContext, fillTechnicalIds, unsaved } from "../../lib/adminDraft";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// The admin follows the pages of the site: each page groups its texts (French and English side by side) and its media.
// t: "text" = fr/en texts of a section, "data" = a shared list or object, "media" = some site images, "order" = home order.
const PAGES = [
  { key: "home", route: "/", blocks: [
    { t: "order" },
    { t: "text", k: "hero", media: ["hero"], name: "opening" },
    { t: "text", k: "marquee" },
    { t: "text", k: "about", media: ["about"] },
    { t: "text", k: "founders", data: "people" },
    { t: "text", k: "manifesto", media: ["manifesto"] },
    { t: "text", k: "vision" },
    { t: "text", k: "expertise" },
    { t: "text", k: "discover" },
    { t: "text", k: "press", data: "laurels" },
  ] },
  { key: "films", route: "/cinema", blocks: [{ t: "data", k: "films" }, { t: "text", k: "films", name: "pageTexts" }] },
  { key: "commercials", route: "/publicites", blocks: [{ t: "data", k: "commercials" }, { t: "text", k: "commercials", name: "pageTexts" }] },
  { key: "artists", route: "/artistes", blocks: [{ t: "data", k: "artists" }, { t: "data", k: "artistFilters" }, { t: "text", k: "artists", name: "pageTexts" }] },
  { key: "aiStudio", route: "/ai-studio", blocks: [{ t: "data", k: "aiStudioMedia", name: "videos" }, { t: "text", k: "aiStudio", name: "pageTexts" }] },
  { key: "voiceRoom", route: "/voice-room", blocks: [{ t: "data", k: "voiceRoomMedia", name: "videos" }, { t: "text", k: "voiceRoom", name: "pageTexts" }] },
  { key: "contact", route: "/#contact", blocks: [{ t: "data", k: "contact" }, { t: "text", k: "contact", name: "contactTexts" }, { t: "text", k: "footer" }] },
  { key: "brand", route: "/", blocks: [{ t: "media", media: ["logoMark", "logoFull"], name: "logos" }, { t: "text", k: "nav" }] },
];

const Block = ({ title, hint, open, children, testid, badge }) => (
  <details className="group/block border border-white/15 bg-white/[0.02]" open={open} data-testid={testid}>
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4">
      <span>
        <span className="flex flex-wrap items-center gap-3 font-display text-2xl text-white">{title}{badge}</span>
        {hint && <span className="mt-1 block font-body text-sm text-zinc-400">{hint}</span>}
      </span>
      <ChevronDown className="h-5 w-5 shrink-0 text-zinc-400 transition-transform group-open/block:rotate-180" />
    </summary>
    <div className="space-y-6 border-t border-white/10 p-5">{children}</div>
  </details>
);

export const ContentEditor = () => {
  const { site, setSite } = useLang();
  const [draft, setDraft] = useState(site);
  const [tab, setTab] = useState("home");
  const [busy, setBusy] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [versionsKey, setVersionsKey] = useState(0);
  const lang = useAdminLang();
  const a = useAT();
  const dirty = draft !== site;

  useEffect(() => { setDraft(site); }, [site]);
  // Warn before closing the tab or leaving the admin with unsaved changes.
  useEffect(() => {
    unsaved.current = dirty;
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => () => { unsaved.current = false; }, []);
  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(PREVIEW_KEY, JSON.stringify(fillTechnicalIds(draft))), 300);
    return () => clearTimeout(t);
  }, [draft]);

  const page = PAGES.find((p) => p.key === tab) || PAGES[0];
  const openPreview = (route = page.route) => {
    localStorage.setItem(PREVIEW_KEY, JSON.stringify(fillTechnicalIds(draft)));
    const [path, hash] = route.split("#");
    window.open(`${path}?preview=1${hash ? `#${hash}` : ""}`, "op-preview");
  };
  const setKey = (k) => (nv) => setDraft((d) => ({ ...d, [k]: nv }));
  const setMedia = (k) => (nv) => setDraft((d) => ({ ...d, media: { ...d.media, [k]: nv } }));
  const blockTitle = (b) => (b.t === "order" ? a.pageNames.order : a.blockNames[b.name] || labelOf(b.k, lang));
  const renderBlock = (b, i) => {
    const title = blockTitle(b);
    const hint = a.blockHints[b.name || b.k];
    const sectionId = tab === "home" && b.t === "text" ? BLOCK_SECTION[b.k] : null;
    const shown = !sectionId || (draft.homeSections || []).find((s) => s.id === sectionId)?.show !== false;
    const badge = shown ? null : <span className="rounded-full border border-amber-300/40 px-3 py-0.5 font-body text-xs text-amber-300" data-testid={`cms-hidden-badge-${sectionId}`}>{a.sectionHiddenBadge}</span>;
    return (
      <Block key={`${tab}-${i}`} title={title} hint={hint} open={i === 0} badge={badge} testid={`cms-block-${b.t}-${b.k || b.name || "order"}`}>
        {sectionId && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <p className="font-body text-sm text-zinc-400">{shown ? a.sectionShownHelp : a.sectionHiddenHelp}</p>
            <SectionSwitch shown={shown} onToggle={() => setDraft((d) => ({ ...d, homeSections: toggleSection(d.homeSections, sectionId) }))} testid={`cms-section-switch-${sectionId}`} />
          </div>
        )}
        {b.t === "order" && <HomeOrderEditor value={draft.homeSections} onChange={setKey("homeSections")} />}
        {(b.t === "media" || b.media) && (b.media || []).map((m) => (
          <FieldEditor key={m} k={m} value={draft.media?.[m] ?? ""} path={`media.${m}`} depth={1} label={a.mediaNames[m]} onChange={setMedia(m)} />
        ))}
        {b.t === "text" && <BilingualSection sectionKey={b.k} draft={draft} setDraft={setDraft} />}
        {(b.t === "data" || b.data) && (
          <FieldEditor k={b.data || b.k} value={draft[b.data || b.k]} path={b.data || b.k} depth={0} onChange={setKey(b.data || b.k)} />
        )}
      </Block>
    );
  };

  const save = async () => {
    setBusy(true);
    try {
      const content = fillTechnicalIds(draft);
      await axios.put(`${API}/admin/content`, { content }, { withCredentials: true });
      setSite(content);
      setVersionsKey((k) => k + 1);
      toast.success(a.saved);
    } catch (e) {
      toast.error(e?.response?.data?.detail || a.saveFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DraftContext.Provider value={draft}>
    <div data-testid="content-editor">
      <div className="sticky top-0 z-10 -mx-5 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#050505]/95 px-5 py-4 backdrop-blur sm:-mx-10 sm:px-10">
        <p className="hidden font-display text-2xl text-white sm:block">{a.pageNames[tab]}</p>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {dirty && <span className="w-full font-body text-sm text-amber-300 sm:w-auto" data-testid="cms-unsaved">{a.unsavedChanges}</span>}
          {dirty && <button onClick={() => { if (window.confirm(a.confirmDiscard)) setDraft(site); }} className="op-admin-btn" title={a.discard} aria-label={a.discard} data-testid="cms-reset-btn"><RotateCcw className="h-4 w-4" /><span className="hidden sm:inline">{a.discard}</span></button>}
          <button onClick={() => setShowVersions((s) => !s)} className="op-admin-btn" title={a.historyBtn} aria-label={a.historyBtn} data-testid="cms-history-btn"><History className="h-4 w-4" /><span className="hidden sm:inline">{a.historyBtn}</span></button>
          <button onClick={() => openPreview()} className="op-btn !py-3" data-testid="cms-preview-btn"><Eye className="h-4 w-4" /><span>{a.preview}</span></button>
          <button onClick={save} disabled={busy || !dirty} className="op-btn !py-3" data-testid="cms-save-btn"><Save className="h-4 w-4" /><span>{busy ? "…" : a.save}</span></button>
        </div>
      </div>
      <p className="mt-6 font-body text-sm text-zinc-400">{a.editorHelp}</p>
      <nav className="mt-6 flex flex-wrap gap-2" data-testid="cms-pages">
        {PAGES.map((p) => (
          <button key={p.key} onClick={() => setTab(p.key)} data-testid={`cms-tab-${p.key}`}
            className={`rounded-full px-4 py-2 font-body text-sm transition-colors ${tab === p.key ? "bg-white text-black" : "border border-white/20 text-zinc-200 hover:text-white"}`}>
            {a.pageNames[p.key]}
          </button>
        ))}
      </nav>
      {showVersions && (
        <Versions
          key={versionsKey}
          onClose={() => setShowVersions(false)}
          onRestored={(c) => { if (c && typeof c === "object") setSite(deepMerge(defaultContent, c)); }}
        />
      )}
      <div className="mt-8 space-y-4 pb-24">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-body text-sm text-zinc-400">{a.pageIntro[tab]}</p>
          <button onClick={() => openPreview()} className="op-admin-btn" data-testid="cms-view-page"><ExternalLink className="h-4 w-4" />{a.viewPage}</button>
        </div>
        {page.blocks.map(renderBlock)}
      </div>
    </div>
    </DraftContext.Provider>
  );
};
