import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useLang, asset } from "../lib/i18n";
import { scrollToId } from "../lib/smooth";
import { MaskLines, EASE } from "./motion";
import { getIntroDelay } from "../lib/intro";
import { useFirstSection } from "../lib/sections";

export const Hero = () => {
  const { t, lang, site } = useLang();
  const [D] = useState(getIntroDelay);
  const firstSection = useFirstSection();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const raw = Array.isArray(t.hero.title) ? t.hero.title.join(" ") : t.hero.title;
  const title = /\.$/.test(raw) ? <>{raw.slice(0, -1)}<span className="op-dot">.</span></> : raw;

  return (
    <section id="home" ref={ref} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-black" data-dark data-testid="hero-section">
      <motion.div style={{ y: imgY }} className="absolute inset-0">
        <motion.img
          src={asset(site.media?.hero)}
          alt="Lone figure in a desert"
          className="h-full w-full object-cover object-center"
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1.02, opacity: 0.75 }}
          transition={{ duration: 2, ease: EASE, delay: D * 0.75 }}
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-[#050505]" />
      <div className="op-grain" />

      <motion.div style={{ opacity: fade }} className="relative z-10 flex h-full flex-col items-center justify-center px-5 text-center" >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, ease: EASE, delay: D + 0.3 }}
          className="op-label mb-8 !text-zinc-300"
          data-testid="hero-eyebrow"
        >
          {t.hero.eyebrow}
        </motion.p>
        <MaskLines
          key={lang}
          as="h1"
          onLoad
          delay={D}
          lines={[title]}
          className="font-display uppercase leading-[1] tracking-[-0.01em] text-white text-[11vw] sm:text-[7.5vw] lg:text-[6vw]"
          lineClassName="op-hero-line"
        />
        <div className="mt-8 space-y-1" data-testid="hero-lines">
          {t.hero.lines.map((l, i) => (
            <span key={`${lang}-${l}`} className="block overflow-hidden">
              <motion.span
                className="block font-body text-base text-zinc-200 sm:text-lg"
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1, ease: EASE, delay: D + 0.9 + i * 0.14 }}
              >
                {l}
              </motion.span>
            </span>
          ))}
        </div>
      </motion.div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: D + 1.8, duration: 1 }}
        onClick={() => scrollToId(firstSection)}
        className="group absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3 text-zinc-300"
        data-testid="hero-scroll-btn"
      >
        <span className="op-label !text-[10px]">{t.hero.scroll}</span>
        <span className="relative block h-12 w-px overflow-hidden bg-white/20">
          <span className="op-scroll-dot absolute start-0 top-0 h-4 w-px bg-white" />
        </span>
        <ArrowDown className="h-3 w-3 transition-transform duration-500 group-hover:translate-y-1" />
      </motion.button>
    </section>
  );
};
