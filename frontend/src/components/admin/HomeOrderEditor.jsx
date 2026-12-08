import { useState } from "react";
import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { useAdminLang, useAT } from "../../lib/adminI18n";
import { HOME_SECTIONS_EN } from "../../lib/adminLabels";

export const HOME_SECTION_LABELS = {
  about: "À propos", founders: "Fondateurs", films: "Cinéma", commercials: "Publicités", dna: "ADN (manifeste)",
  vision: "Vision", expertise: "Savoir-faire", discover: "À découvrir (AI Studio, Voice Room)", press: "Sélections & presse", contact: "Contact",
};

// Admin block (text key) -> home section it edits, for the show/hide switch at the top of each block.
export const BLOCK_SECTION = { about: "about", founders: "founders", manifesto: "dna", vision: "vision", expertise: "expertise", discover: "discover", press: "press" };

// Plain on/off switch: "Shown on the home page" / "Hidden". Large enough to tap on a phone.
export const SectionSwitch = ({ shown, onToggle, testid, compact = false }) => {
  const a = useAT();
  return (
    <button type="button" role="switch" aria-checked={shown} onClick={onToggle} data-testid={testid}
      title={shown ? a.sectionHideTip : a.sectionShowTip}
      className={`flex shrink-0 items-center gap-3 rounded-full border px-2 py-1.5 font-body text-sm transition-colors ${shown ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200" : "border-white/20 bg-white/[0.03] text-zinc-400"}`}>
      <span className={`relative h-6 w-11 rounded-full transition-colors ${shown ? "bg-emerald-500" : "bg-zinc-600"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] ${shown ? "left-[22px]" : "left-0.5"}`} />
      </span>
      <span className={`pe-2 ${compact ? "hidden sm:inline" : ""}`}>{shown ? a.sectionShown : a.sectionHidden}</span>
    </button>
  );
};

export const toggleSection = (list, id) => (Array.isArray(list) ? list : []).map((s) => (s.id === id ? { ...s, show: s.show === false } : s));

// Drag-and-drop order of home sections, with a show/hide toggle (contact always visible).
export const HomeOrderEditor = ({ value, onChange }) => {
  const list = Array.isArray(value) ? value : [];
  const lang = useAdminLang();
  const a = useAT();
  const names = lang === "en" ? HOME_SECTIONS_EN : HOME_SECTION_LABELS;
  const [from, setFrom] = useState(null);
  const [over, setOver] = useState(null);
  const move = (a, b) => {
    if (a === b || b < 0 || b >= list.length) return;
    const next = [...list];
    const [it] = next.splice(a, 1);
    next.splice(b, 0, it);
    onChange(next);
  };
  return (
    <div data-testid="home-order-editor">
      <p className="mb-6 font-body text-sm text-zinc-400">{a.homeOrderHelp}</p>
      <ol className="space-y-2">
        {list.map((s, i) => (
          <li key={s.id} draggable onDragStart={(e) => { setFrom(i); e.dataTransfer.effectAllowed = "move"; }}
            onDragOver={(e) => { if (from !== null) { e.preventDefault(); setOver(i); } }}
            onDrop={(e) => { e.preventDefault(); if (from !== null) move(from, i); setFrom(null); setOver(null); }}
            onDragEnd={() => { setFrom(null); setOver(null); }}
            className={`flex cursor-grab items-center gap-3 border sm:gap-4 border-white/10 bg-white/[0.02] px-3 py-4 transition-[opacity,border-color] active:cursor-grabbing ${from === i ? "opacity-40" : ""} ${over === i && from !== i ? "border-white/70" : ""} ${s.show === false ? "text-zinc-500" : "text-white"}`}
            data-testid={`home-order-item-${s.id}`}>
            <GripVertical className="h-4 w-4 shrink-0 text-zinc-500" />
            <span className="hidden w-6 font-mono text-[11px] text-zinc-500 sm:inline">{String(i + 1).padStart(2, "0")}</span>
            <span className={`flex-1 font-display text-lg ${s.show === false ? "line-through" : ""}`}>{names[s.id] || s.id}</span>
            <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="text-zinc-400 hover:text-white disabled:opacity-20" aria-label="monter" data-testid={`home-order-up-${s.id}`}><ChevronUp className="h-4 w-4" /></button>
            <button type="button" onClick={() => move(i, i + 1)} disabled={i === list.length - 1} className="text-zinc-400 hover:text-white disabled:opacity-20" aria-label="descendre" data-testid={`home-order-down-${s.id}`}><ChevronDown className="h-4 w-4" /></button>
            {s.id !== "contact" ? (
              <SectionSwitch shown={s.show !== false} onToggle={() => onChange(toggleSection(list, s.id))} testid={`home-order-toggle-${s.id}`} compact />
            ) : (
              <span className="w-[4.5rem] text-center font-body text-xs text-zinc-500 sm:w-[9.5rem]">{a.sectionAlways}</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
};
