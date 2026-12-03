import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// V2 « clair » : activée quand l'adresse du site contient « v2 » (ex. le service Cloud Run outsiders-web-v2),
// ou avec ?v2 dans l'URL (mémorisé pour la visite). ?v1 revient au thème sombre.
const KEY = "op-theme";

const wantsLight = () => {
  const q = new URLSearchParams(window.location.search);
  try {
    if (q.has("v2")) sessionStorage.setItem(KEY, "light");
    if (q.has("v1")) sessionStorage.setItem(KEY, "dark");
  } catch { /* stockage indisponible */ }
  let saved = null;
  try { saved = sessionStorage.getItem(KEY); } catch { /* ignore */ }
  if (saved) return saved === "light";
  return /(^|[.-])v2([.-]|$)/i.test(window.location.hostname);
};

export const ThemeClass = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const light = wantsLight() && !pathname.startsWith("/admin");
    document.documentElement.classList.toggle("theme-light", light);
    document.documentElement.classList.toggle("is-home", pathname === "/");
  }, [pathname]);
  return null;
};
