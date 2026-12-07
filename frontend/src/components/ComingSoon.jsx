import { useEffect, useState } from "react";
import { useLang } from "../lib/i18n";
import { MaskLines, Reveal, Label } from "./motion";

// Sample films shipped with the site (« Titre du film 01 »…) or titles still between brackets are not real films:
// they never show on the site. As long as no real film is entered, the Cinema section shows « coming soon ».
const SAMPLE_TITLE = /^\s*(titre du film\s*\d*|\[.*\])\s*$/i;
export const isRealFilm = (f) => !!f && typeof f === "object" && typeof f.title === "string" && !!f.title.trim() && !SAMPLE_TITLE.test(f.title);
export const realFilms = (list) => (Array.isArray(list) ? list.filter(isRealFilm) : []);

// Film leader countdown (5, 4, 3, 2, 1…) as at the start of a reel.
const Leader = ({ size }) => {
  const [n, setN] = useState(5);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = setInterval(() => setN((x) => (x <= 1 ? 5 : x - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className={`op-leader ${size}`} aria-hidden="true">
      <span className="op-leader-sweep" key={n} />
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
        <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="74" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <line x1="0" y1="100" x2="200" y2="100" stroke="currentColor" strokeWidth="1" />
        <line x1="100" y1="0" x2="100" y2="200" stroke="currentColor" strokeWidth="1" />
      </svg>
      <span className="op-leader-num font-display" key={`n${n}`}>{n}</span>
    </div>
  );
};

// « Coming soon » screen of the Cinema section: a dark film frame (even on the light version, like a screen in the room).
export const ComingSoon = ({ page = false }) => {
  const { t, lang } = useLang();
  const f = t.films || {};
  const cs = f.comingSoon || {};
  const Title = page ? "h1" : "h2";
  return (
    <div data-dark className={`op-screen relative overflow-hidden bg-black text-white ${page ? "min-h-[70vh]" : ""}`} data-testid="films-coming-soon">
      <div className="op-perfs" />
      <div className="op-beam" />
      <div className={`relative mx-auto grid max-w-[1500px] items-center gap-12 px-6 sm:px-12 lg:grid-cols-12 ${page ? "py-28 sm:py-36" : "py-20 sm:py-28"}`}>
        <div className="lg:col-span-7">
          <Reveal><Label>{[f.label, cs.label].filter(Boolean).join(" — ")}</Label></Reveal>
          <MaskLines key={lang} as={Title} onLoad={page} lines={[cs.title || ""]}
            className={`mt-6 font-display italic leading-[0.95] text-white ${page ? "text-6xl sm:text-8xl" : "text-5xl sm:text-7xl"}`} />
          {cs.text && <Reveal delay={0.25}><p className="mt-8 max-w-lg font-body text-base leading-relaxed text-zinc-300 sm:text-lg">{cs.text}</p></Reveal>}
        </div>
        <Reveal delay={0.15} className="flex justify-center lg:col-span-5 lg:justify-end">
          <Leader size={page ? "h-52 w-52 sm:h-80 sm:w-80" : "h-48 w-48 sm:h-72 sm:w-72"} />
        </Reveal>
      </div>
      <div className="op-perfs op-perfs-bottom" />
    </div>
  );
};
