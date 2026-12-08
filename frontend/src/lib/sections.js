import { useMemo } from "react";
import { useLang } from "./i18n";

// Home sections hidden from the admin (show: false). Contact can never be hidden.
export const hiddenSections = (site) =>
  new Set((Array.isArray(site?.homeSections) ? site.homeSections : []).filter((s) => s?.show === false && s.id !== "contact").map((s) => s.id));

export const useHiddenSections = () => {
  const { site } = useLang();
  return useMemo(() => hiddenSections(site), [site]);
};

// Menu and footer links: a link that only scrolls to a hidden home section is removed.
// Links to a page of their own (route, e.g. /cinema) stay.
export const useVisibleLinks = () => {
  const hidden = useHiddenSections();
  return (items) => (items || []).filter((n) => n.route || !hidden.has(n.id));
};

// First visible section after the opening (target of the "Scroll" button).
export const useFirstSection = () => {
  const { site } = useLang();
  const list = Array.isArray(site.homeSections) ? site.homeSections : [];
  return list.find((s) => s.show !== false)?.id || "contact";
};
