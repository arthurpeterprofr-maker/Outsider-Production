import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Save, RotateCcw, Eye, History } from "lucide-react";
import { useLang, deepMerge } from "../../lib/i18n";
import { defaultContent } from "../../lib/content";
import { Versions } from "./Versions";
import { PREVIEW_KEY } from "../../lib/preview";
import { FieldEditor } from "./FieldEditor";
import { HomeOrderEditor } from "./HomeOrderEditor";
import { useAdminLang, useAT } from "../../lib/adminI18n";
import { TABS_EN } from "../../lib/adminLabels";
import { DraftContext, fillTechnicalIds, unsaved } from "../../lib/adminDraft";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SECTIONS = [
  { key: "fr", label: "Textes FR" },
  { key: "en", label: "Textes EN" },
  { key: "homeSections", label: "Ordre de l'accueil" },
  { key: "films", label: "Cinéma" },
  { key: "commercials", label: "Publicités" },
  { key: "artists", label: "Artistes" },
  { key: "artistFilters", label: "Filtres artistes" },
  { key: "aiStudioMedia", label: "AI Studio — vidéos" },
  { key: "voiceRoomMedia", label: "Voice Room — vidéos" },
  { key: "people", label: "Fondateurs" },
  { key: "laurels", label: "Lauriers" },
  { key: "contact", label: "Coordonnées" },
  { key: "media", label: "Images du site" },
];

export const ContentEditor = () => {
  const { site, setSite } = useLang();
  const [draft, setDraft] = useState(site);
  const [tab, setTab] = useState("fr");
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

  const openPreview = () => {
    localStorage.setItem(PREVIEW_KEY, JSON.stringify(fillTechnicalIds(draft)));
    window.open("/?preview=1", "op-preview");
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
        <div className="op-noscrollbar flex w-full gap-2 overflow-x-auto md:w-auto md:flex-wrap">
          {SECTIONS.map((s) => (
            <button key={s.key} onClick={() => setTab(s.key)} data-testid={`cms-tab-${s.key}`}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${tab === s.key ? "bg-white text-black" : "border border-white/15 text-zinc-300 hover:text-white"}`}>
              {lang === "en" ? TABS_EN[s.key] || s.label : s.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {dirty && <span className="font-body text-sm text-amber-300" data-testid="cms-unsaved">{a.unsavedChanges}</span>}
          {dirty && <button onClick={() => { if (window.confirm(a.confirmDiscard)) setDraft(site); }} className="op-admin-btn" data-testid="cms-reset-btn"><RotateCcw className="h-4 w-4" />{a.discard}</button>}
          <button onClick={() => setShowVersions((s) => !s)} className="op-admin-btn" data-testid="cms-history-btn"><History className="h-4 w-4" />{a.historyBtn}</button>
          <button onClick={openPreview} className="op-btn !py-3" data-testid="cms-preview-btn"><Eye className="h-4 w-4" /><span>{a.preview}</span></button>
          <button onClick={save} disabled={busy || !dirty} className="op-btn !py-3" data-testid="cms-save-btn"><Save className="h-4 w-4" /><span>{busy ? "…" : a.save}</span></button>
        </div>
      </div>
      <p className="mt-6 font-body text-sm text-zinc-400">{a.editorHelp}</p>
      {showVersions && (
        <Versions
          key={versionsKey}
          onClose={() => setShowVersions(false)}
          onRestored={(c) => { if (c && typeof c === "object") setSite(deepMerge(defaultContent, c)); }}
        />
      )}
      <div className="mt-8 space-y-4 pb-24">
        {tab === "homeSections"
          ? <HomeOrderEditor value={draft.homeSections} onChange={(nv) => setDraft({ ...draft, homeSections: nv })} />
          : <FieldEditor k={tab} value={draft[tab]} path={tab} depth={0} onChange={(nv) => setDraft({ ...draft, [tab]: nv })} />}
      </div>
    </div>
    </DraftContext.Provider>
  );
};
