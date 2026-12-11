import { useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Bold, ChevronDown, ChevronUp, GripVertical, ImageUp, Italic, Plus, Trash2 } from "lucide-react";
import { asset } from "../../lib/i18n";
import { useAdminLang, useAT } from "../../lib/adminI18n";
import { LABELS_EN } from "../../lib/adminLabels";
import { VideoField } from "./VideoField";
import { useDraft, isPlaceholder } from "../../lib/adminDraft";
import { filmItems, commercialItems } from "../../lib/content";

// Shape of one artist video: the template used when the list is empty (new artist, or every video deleted).
const ARTIST_VIDEO = { title: "", image: "", link: "" };
// Same for one commercial of an artist (« Pub » tab).
const ARTIST_AD = { title: "", client: "", image: "", link: "" };

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const LABELS = {
  title: "Titre", label: "Sur-titre", lines: "Lignes", paragraphs: "Paragraphes", closing: "Phrases de fin",
  bio: "Biographie", role: "Rôle", name: "Nom", items: "Éléments", columns: "Colonnes", quote: "Citation",
  tail: "Phrases finales", note: "Texte", values: "Valeurs", intro: "Introduction", synopsis: "Synopsis",
  festivals: "Festivals", year: "Année", director: "Réalisation", poster: "Affiche", netflix: "Lien Netflix",
  type: "Type", fr: "Français", en: "Anglais", ar: "Arabe", img: "Photo", image: "Image", email: "Email", phone: "Téléphone",
  whatsapp: "Numéro WhatsApp (avec l'indicatif, ex. +212 6 12 34 56 78 ; laisser vide pour masquer le bouton WhatsApp)",
  whatsappButton: "Texte du bouton WhatsApp", whatsappMessage: "Message pré-rempli dans WhatsApp",
  instagram: "Lien Instagram", linkedin: "Lien LinkedIn", client: "Client", nav: "Menu", hero: "Accueil",
  about: "À propos", founders: "Fondateurs", films: "Cinéma", commercials: "Publicités", press: "Sélections & presse",
  manifesto: "Manifeste (Wild & Free)", vision: "Vision", expertise: "Ce que nous faisons", contact: "Contact",
  footer: "Pied de page", marquee: "Bandeau défilant", people: "Personnes", quotes: "Citations", source: "Source",
  detail: "Détail", links: "Liens", form: "Formulaire", labels: "Libellés", location: "Adresse", eyebrow: "Sur-titre",
  scroll: "Texte défiler", text: "Texte", id: "Ancre (ne pas modifier)", projectTypes: "Types de projet", blurb: "Description",
  artists: "Artistes résidents", artistFilters: "Filtres", tags: "Catégories (cliquez pour cocher)",
  logoMark: "Logo miniature — menu, admin (PNG blanc sur fond transparent)", logoFull: "Logo entier — ouverture animée et pied de page (PNG blanc sur fond transparent)",
  laurels: "Lauriers (festivals)", laurelTag: "Mention sous les lauriers",
  aiStudio: "AI Studio", voiceRoom: "The Voice Room", aiStudioMedia: "AI Studio — vidéos", voiceRoomMedia: "Voice Room — vidéos",
  lead: "Accroche", servicesLabel: "Titre « Ce que nous créons »", services: "Prestations", worksLabel: "Titre de la sélection", watch: "Bouton vidéo", cta: "Appel à l'action (vers le contact)",
  featured: "Collaboration à la une", creditsLabel: "Intitulé des crédits", credits: "Crédits", capsules: "Capsules",
  cover: "Vidéo d'ouverture (plein écran)", works: "Projets", category: "Catégorie",
  comingSoon: "Message « Bientôt » (affiché tant qu'aucun film n'est en ligne ; disparaît tout seul dès le premier film)",
  adVideo: "Vidéo de la publicité (choisir un fichier sur l'ordinateur, ou coller un lien YouTube, Vimeo ou .mp4)",
  trailer: "Bande-annonce (lien YouTube, Vimeo ou .mp4 — lue dans la fiche du film)",
  partners: "Partenaires", url: "Site web (optionnel)", partnersLabel: "Titre des partenaires", logo: "Logo (PNG transparent, idéalement blanc ; sans logo, le nom s'affiche)",
  discover: "Bandeaux « À découvrir » (accueil)",
  showFilms: "Afficher l'onglet Film", showPhotos: "Afficher l'onglet Photo", videos: "Vidéos de l'onglet Film (films, clips…)",
  showAds: "Afficher l'onglet Pub", ads: "Publicités de l'artiste (onglet Pub)", ad: "Onglet Pub",
  presentation: "Vidéo de présentation (sous le texte d'intro)", presentationLabel: "Titre de la vidéo de présentation",
  video: "Vidéo (lien YouTube, Vimeo ou .mp4 — aperçu muet en boucle, plein écran au clic)", photos: "Photos", film: "Film", link: "Vidéo (choisir un fichier sur l'ordinateur, ou coller un lien YouTube, Vimeo ou .mp4 ; un lien Netflix s'ouvre dans un nouvel onglet)",
  videoThumb: "Vignette (facultative : sans vignette, l'image de la vidéo est utilisée)", key: "Clé", route: "Page (ne pas modifier)",
};
// Wording of the « add » button of each list.
const ADD_LABELS = {
  fr: { films: "Ajouter un film", commercials: "Ajouter une publicité", artists: "Ajouter un artiste", people: "Ajouter une personne", laurels: "Ajouter un laurier",
    works: "Ajouter un projet", capsules: "Ajouter une capsule", partners: "Ajouter un partenaire", photos: "Ajouter une photo", videos: "Ajouter une vidéo", ads: "Ajouter une publicité",
    festivals: "Ajouter une sélection", quotes: "Ajouter une citation", items: "Ajouter une ligne", columns: "Ajouter une colonne" },
  en: { films: "Add a film", commercials: "Add a commercial", artists: "Add an artist", people: "Add a person", laurels: "Add a laurel",
    works: "Add a project", capsules: "Add a capsule", partners: "Add a partner", photos: "Add a photo", videos: "Add a video", ads: "Add a commercial",
    festivals: "Add a selection", quotes: "Add a quote", items: "Add a line", columns: "Add a column" },
};
const thumbOf = (v) => (v && typeof v === "object" ? v.poster || v.image || v.img || v.logo || (Array.isArray(v.photos) ? v.photos[0] : "") || "" : "");
// A text given in each language, e.g. { fr, en } or { fr, en, ar } (the Arabic one is added when missing).
const isBiPair = (v) => v && typeof v === "object" && !Array.isArray(v) && typeof v.fr === "string" && typeof v.en === "string"
  && Object.keys(v).every((k) => ["fr", "en", "ar"].includes(k)) && (v.ar === undefined || typeof v.ar === "string");

const IMAGE_KEYS = ["img", "image", "poster", "hero", "about", "manifesto", "logoMark", "logoFull", "logo"];
const VIDEO_KEYS = ["video", "trailer"];
// Video fields found by their place rather than their name: an artist's film link and a commercial's video
// (stored under « netflix » for history; it plays on the site, so it gets the same upload button as a trailer).
const VIDEO_PATHS = [/^artists\.\d+\.(videos|ads)\.\d+(\.link)?$/, /^commercials\.\d+\.netflix$/];
const isAdVideo = (path) => /^commercials\.\d+\.netflix$/.test(path);
const isArtistVideoThumb = (path) => /^artists\.\d+\.(videos|ads)\.\d+\.image$/.test(path);
const isArtistAds = (path) => /^artists\.\d+\.ads$/.test(path);
const isArtistBio = (path) => /^artists\.\d+\.bio$/.test(path);
// Technical fields filled automatically: hidden from the client.
const HIDDEN_KEYS = ["id", "route", "slug", "key"];
// Lists whose items must stay as they are (the site menu is tied to the pages).
const LOCKED_PATHS = [/^(fr|en)\.nav$/];
const LONG_KEYS = ["bio", "synopsis", "quote", "intro", "note", "blurb", "text", "paragraphs", "success"];

export const labelOf = (k, lang = "fr") => (typeof k === "number" ? `${lang === "en" ? "Item" : "Élément"} ${k + 1}` : (lang === "en" ? LABELS_EN[k] : LABELS[k]) || LABELS[k] || k);

// Name shown for a list item (its title or name), used in headers and in the delete confirmation.
const itemName = (item, lang) => {
  if (typeof item === "string") return item;
  const raw = item?.title || item?.name || item?.label || item?.fr;
  const v = raw && typeof raw === "object" ? raw[lang] || raw.fr || raw.en : raw;
  return Array.isArray(v) ? v.join(" ") : v || "";
};

export const Label = ({ children, value }) => {
  const a = useAT();
  return (
    <span className="op-admin-label">
      {children}
      {isPlaceholder(value) && <span className="op-admin-todo" data-testid="cms-todo-badge">{a.toFill}</span>}
    </span>
  );
};

// Category picker for an artist: ticks the filters defined in « Filtres artistes ».
const TagsField = ({ value, onChange, path }) => {
  const draft = useDraft();
  const lang = useAdminLang();
  const groups = Array.isArray(draft?.artistFilters) ? draft.artistFilters : [];
  const toggle = (key) => onChange(value.includes(key) ? value.filter((x) => x !== key) : [...value, key]);
  return (
    <div className="space-y-3" data-testid={`cms-tags-${path}`}>
      {groups.map((g, gi) => (
        <div key={gi} className="flex flex-wrap gap-2">
          {(Array.isArray(g) ? g : []).filter((f) => f?.key).map((f) => {
            const on = value.includes(f.key);
            return (
              <button key={f.key} type="button" onClick={() => toggle(f.key)} aria-pressed={on} data-testid={`cms-tag-${path}-${f.key}`}
                className={`rounded-full px-4 py-2 font-body text-sm ${on ? "bg-white text-black" : "border border-white/20 text-zinc-300 hover:text-white"}`}>
                {(lang === "en" ? f.en : f.fr) || f.fr || f.key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const EMPTY_MODELS = { films: filmItems, commercials: commercialItems, videos: [ARTIST_VIDEO], ads: [ARTIST_AD] };
const blank = (v) => {
  if (typeof v === "string") return "";
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)]));
  return v;
};

// Phone photos are often heavier than the 6 MB limit: large JPEG/WebP files are resized in the browser first.
const shrink = (file) => new Promise((resolve) => {
  if (!/image\/(jpeg|webp)/.test(file.type) || file.size < 2 * 1024 * 1024) { resolve(file); return; }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    const scale = Math.min(1, 2400 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    c.toBlob((b) => resolve(b ? new File([b], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" }) : file), "image/jpeg", 0.85);
  };
  img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
  img.src = url;
});

const ImageField = ({ value, onChange, path }) => {
  const ref = useRef(null);
  const a = useAT();
  const [busy, setBusy] = useState(false);
  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", await shrink(file));
      const { data } = await axios.post(`${API}/admin/media`, fd, { withCredentials: true });
      onChange(data.url);
      toast.success(a.imgUploaded);
    } catch (err) {
      toast.error(err?.response?.data?.detail || a.uploadFailed);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };
  const isLogo = path.includes("logo");
  return (
    <div className="flex flex-wrap items-center gap-4">
      {value
        ? <img src={asset(value)} alt="" className={`h-24 w-24 shrink-0 border border-white/10 ${isLogo ? "bg-zinc-900 object-contain p-2" : "object-cover"}`} data-testid={`cms-img-${path}`} />
        : <span className="flex h-24 w-24 shrink-0 items-center justify-center border border-dashed border-white/20 text-center font-body text-xs text-zinc-500">{a.noImage}</span>}
      <input ref={ref} type="file" accept="image/*" hidden onChange={upload} />
      <button type="button" onClick={() => ref.current?.click()} className="op-admin-btn" disabled={busy} data-testid={`cms-upload-${path}`}>
        <ImageUp className="h-4 w-4" />{busy ? a.uploading : value ? a.changeImage : a.chooseImage}
      </button>
    </div>
  );
};

// French, English and Arabic versions of one text, side by side. An empty Arabic text shows the French one on the site.
const LANG_NAMES = { fr: "Français", en: "English", ar: "العربية" };
// Long text with « Bold » / « Italic » buttons: they wrap the selected words in ** or *, shown as such on the site.
const RichArea = ({ value, onChange, rtl, ...props }) => {
  const ref = useRef(null);
  const a = useAT();
  const wrap = (mark) => {
    const el = ref.current;
    if (!el) return;
    const v = value ?? "";
    let { selectionStart: s, selectionEnd: e } = el;
    // Spaces caught at the edges of the selection stay outside the marks (« **mot** », not « **mot ** »).
    while (s < e && /\s/.test(v[s])) s += 1;
    while (e > s && /\s/.test(v[e - 1])) e -= 1;
    onChange(v.slice(0, s) + mark + v.slice(s, e) + mark + v.slice(e));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + mark.length, e + mark.length); });
  };
  const btn = "flex items-center gap-1.5 border border-white/15 px-2.5 py-1 font-body text-xs text-zinc-300 hover:border-white/40 hover:text-white";
  return (
    <div>
      <div className={`mb-1.5 flex gap-2 ${rtl ? "justify-end" : ""}`}>
        <button type="button" className={btn} onMouseDown={(ev) => ev.preventDefault()} onClick={() => wrap("**")} title={a.boldHint} data-testid={`${props["data-testid"]}-bold`}><Bold className="h-3.5 w-3.5" />{a.bold}</button>
        <button type="button" className={btn} onMouseDown={(ev) => ev.preventDefault()} onClick={() => wrap("*")} title={a.boldHint} data-testid={`${props["data-testid"]}-italic`}><Italic className="h-3.5 w-3.5" />{a.italic}</button>
      </div>
      <textarea ref={ref} rows={9} value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </div>
  );
};

export const BiPair = ({ label, fr, en, ar, onFr, onEn, onAr, path, long, arStale, rich }) => {
  const a = useAT();
  const box = (lng, v, set) => {
    const rtl = lng === "ar";
    const props = { className: "op-admin-input", value: v ?? "", onChange: (e) => set(e.target.value), "data-testid": `cms-${path}.${lng}`,
      ...(rtl ? { dir: "rtl", lang: "ar", placeholder: a.arEmpty } : {}) };
    return (
      <div className="min-w-0">
        <span className="mb-1 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
          <span className={rtl ? "op-lang-ar text-[13px] normal-case" : ""}>{LANG_NAMES[lng]}</span>
          {rtl && arStale && <span className="op-admin-todo font-body normal-case tracking-normal" data-testid={`cms-${path}.ar-stale`}>{a.arStale}</span>}
        </span>
        {rich ? <RichArea {...props} rtl={rtl} onChange={set} /> : long ? <textarea rows={3} {...props} /> : <input {...props} />}
      </div>
    );
  };
  return (
    <div className="block">
      {label && <Label value={isPlaceholder(fr) ? fr : en}>{label}</Label>}
      <div className={`mt-2 grid gap-3 md:grid-cols-2 ${onAr ? "xl:grid-cols-3" : ""}`}>
        {box("fr", fr, onFr)}{box("en", en, onEn)}{onAr && box("ar", ar, onAr)}
      </div>
      {rich && <p className="mt-2 font-body text-xs leading-relaxed text-zinc-500" data-testid={`cms-${path}-hint`}>{a.richHint}</p>}
    </div>
  );
};

export const FieldEditor = ({ k, value, onChange, path, depth = 0, defaultOpen = false, label }) => {
  const lang = useAdminLang();
  const a = useAT();
  const key = typeof k === "number" ? "" : k;
  if (HIDDEN_KEYS.includes(key)) return null;
  if (key === "tags" && Array.isArray(value)) {
    return (
      <div className="block">
        <Label>{labelOf(k, lang)}</Label>
        <div className="mt-2"><TagsField value={value} onChange={onChange} path={path} /></div>
      </div>
    );
  }
  if (typeof value === "boolean") {
    return (
      <button type="button" role="switch" aria-checked={value} onClick={() => onChange(!value)} data-testid={`cms-${path}`}
        className="flex items-center gap-3 text-left">
        <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${value ? "bg-white" : "bg-white/15"}`}>
          <span className={`absolute top-1 h-4 w-4 rounded-full transition-transform duration-300 ${value ? "translate-x-6 bg-black" : "translate-x-1 bg-zinc-400"}`} />
        </span>
        <span className="op-admin-label">{labelOf(k, lang)}</span>
      </button>
    );
  }
  if (typeof value === "string") {
    const long = LONG_KEYS.includes(key) || value.length > 90 || LONG_KEYS.some((l) => path.includes(`${l}.`));
    return (
      <label className="block">
        <Label value={value}>{label || (isAdVideo(path) ? labelOf("adVideo", lang) : isArtistVideoThumb(path) ? labelOf("videoThumb", lang) : labelOf(k, lang))}</Label>
        <div className="mt-2">
          {IMAGE_KEYS.includes(key) || /\.photos\.\d+$/.test(path) ? <ImageField value={value} onChange={onChange} path={path} />
            : VIDEO_KEYS.includes(key) || VIDEO_PATHS.some((re) => re.test(path)) ? <VideoField value={value} onChange={onChange} path={path} />
            : long ? <textarea rows={3} className="op-admin-input" value={value} onChange={(e) => onChange(e.target.value)} data-testid={`cms-${path}`} />
            : <input className="op-admin-input" value={value} onChange={(e) => onChange(e.target.value)} data-testid={`cms-${path}`} />}
        </div>
      </label>
    );
  }
  if (isBiPair(value)) {
    const long = LONG_KEYS.includes(key) || value.fr.length > 90;
    return <BiPair label={labelOf(k, lang)} fr={value.fr} en={value.en} ar={value.ar ?? ""} long={long} path={path} rich={isArtistBio(path)}
      onFr={(v) => onChange({ ...value, fr: v })} onEn={(v) => onChange({ ...value, en: v })} onAr={(v) => onChange({ ...value, ar: v })} />;
  }
  if (Array.isArray(value)) return <ArrayEditor k={k} value={value} onChange={onChange} path={path} depth={depth} />;
  if (value && typeof value === "object") {
    const body = (
      <div className="space-y-5">
        {Object.entries(value).map(([ck, cv]) => (
          <FieldEditor key={ck} k={ck} value={cv} path={`${path}.${ck}`} depth={depth + 1} onChange={(nv) => onChange({ ...value, [ck]: nv })} />
        ))}
      </div>
    );
    if (depth === 0) return body;
    const name = itemName(value, lang);
    const thumb = typeof k === "number" ? thumbOf(value) : "";
    return (
      <details className="group/item border border-white/10 bg-white/[0.02]" open={depth > 1 || defaultOpen}>
        <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-3 font-display text-lg text-white">
          {thumb && <img src={asset(thumb)} alt="" className="h-12 w-12 shrink-0 bg-zinc-900 object-cover" />}
          <span className="flex-1">{typeof k === "number" ? name || <span className="text-zinc-500">{a.untitled}</span> : labelOf(k, lang)}</span>
          {isPlaceholder(name) && <span className="op-admin-todo font-body">{a.toFill}</span>}
          <ChevronDown className="h-4 w-4 text-zinc-400 transition-transform group-open/item:rotate-180" />
        </summary>
        <div className="border-t border-white/10 p-4">{body}</div>
      </details>
    );
  }
  return null;
};

// For an artist's commercials: copy one that is already on the Publicités page instead of uploading it again.
const AdPicker = ({ onPick, path }) => {
  const draft = useDraft();
  const lang = useAdminLang();
  const a = useAT();
  const ads = (Array.isArray(draft?.commercials) ? draft.commercials : []).filter((c) => c && (c.netflix || c.image));
  if (!ads.length) return null;
  const name = (c) => [itemName(c, lang), c.client].filter(Boolean).join(" — ");
  return (
    <select className="op-admin-input !w-auto max-w-full" value="" data-testid={`cms-pick-${path}`}
      onChange={(e) => { const c = ads[Number(e.target.value)]; if (c) onPick({ title: itemName(c, "fr"), client: c.client || "", image: c.image || "", link: c.netflix || "" }); }}>
      <option value="">{a.pickAd}</option>
      {ads.map((c, i) => <option key={i} value={i}>{name(c) || `${i + 1}`}</option>)}
    </select>
  );
};

const ArrayEditor = ({ k, value, onChange, path, depth }) => {
  // An emptied list still adds a full card (title, poster…), modelled on the built-in example.
  const model = value.length ? value[value.length - 1] : EMPTY_MODELS[k]?.[0];
  const template = model !== undefined ? blank(model) : "";
  const set = (i, nv) => onChange(value.map((x, j) => (j === i ? nv : x)));
  const [armed, setArmed] = useState(null);
  const [dragFrom, setDragFrom] = useState(null);
  const [over, setOver] = useState(null);
  const move = (from, to) => {
    if (from === to || to < 0 || to >= value.length) return;
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };
  const lang = useAdminLang();
  const a = useAT();
  const locked = LOCKED_PATHS.some((re) => re.test(path));
  const [fresh, setFresh] = useState(null);
  const addLabel = ADD_LABELS[lang]?.[k] || a.add;
  const addItem = () => { setFresh(value.length); onChange([...value, template]); };
  const canReorder = !locked && value.length > 1;
  const remove = (i) => {
    const name = itemName(value[i], lang);
    if (!window.confirm(a.confirmRemoveItem(name))) return;
    onChange(value.filter((_, j) => j !== i));
  };
  return (
    <div className={depth > 0 ? "border border-white/10 p-4" : ""}>
      <div className="mb-4 flex items-center justify-between">
        {depth > 0 ? <span className="font-display text-lg text-white">{labelOf(k, lang)}</span> : <span />}
        {!locked && (
          <div className="flex flex-wrap items-center justify-end gap-3">
            {isArtistAds(path) && <AdPicker path={path} onPick={(ad) => { setFresh(value.length); onChange([...value, ad]); }} />}
            <button type="button" onClick={addItem} className="op-admin-btn" data-testid={`cms-add-${path}`}>
              <Plus className="h-3.5 w-3.5" />{addLabel}
            </button>
          </div>
        )}
      </div>
      <div className="space-y-4">
        {value.map((item, i) => (
          <div
            key={i}
            draggable={armed === i}
            onDragStart={(e) => { setDragFrom(i); e.dataTransfer.effectAllowed = "move"; }}
            onDragOver={(e) => { if (dragFrom !== null) { e.preventDefault(); setOver(i); } }}
            onDrop={(e) => { e.preventDefault(); if (dragFrom !== null) move(dragFrom, i); setDragFrom(null); setOver(null); setArmed(null); }}
            onDragEnd={() => { setDragFrom(null); setOver(null); setArmed(null); }}
            className={`flex items-start gap-3 transition-opacity ${dragFrom === i ? "opacity-40" : ""} ${over === i && dragFrom !== i ? "outline outline-1 outline-white/60" : ""}`}
            data-testid={`cms-item-${path}.${i}`}
          >
            {canReorder && (
              <div className="mt-5 flex flex-col items-center text-zinc-500">
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="hover:text-white disabled:opacity-20" aria-label="monter" data-testid={`cms-up-${path}.${i}`}><ChevronUp className="h-3.5 w-3.5" /></button>
                <span onMouseDown={() => setArmed(i)} onMouseUp={() => setArmed(null)} onTouchStart={() => setArmed(i)} className="cursor-grab py-1 hover:text-white active:cursor-grabbing" title={a.dragHint} data-testid={`cms-drag-${path}.${i}`}><GripVertical className="h-4 w-4" /></span>
                <button type="button" onClick={() => move(i, i + 1)} disabled={i === value.length - 1} className="hover:text-white disabled:opacity-20" aria-label="descendre" data-testid={`cms-down-${path}.${i}`}><ChevronDown className="h-3.5 w-3.5" /></button>
              </div>
            )}
            <div className="flex-1">
              <FieldEditor k={i} value={item} path={`${path}.${i}`} depth={depth + 1} defaultOpen={fresh === i} onChange={(nv) => set(i, nv)} />
            </div>
            {!locked && (
              <button type="button" onClick={() => remove(i)} className="mt-6 text-zinc-500 hover:text-red-400" aria-label={a.remove} title={a.remove} data-testid={`cms-remove-${path}.${i}`}>
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
