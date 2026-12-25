"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";

type AvecTransitions = Document & {
  startViewTransition?: (changer: () => void) => { finished: Promise<void> };
};

/**
 * Relie la frise aux textes. Une barre et la date du poste sont deux liens
 * ordinaires qui se répondent ; quand le navigateur sait le faire, la barre
 * s'envole et devient la date. Sinon, la page défile, comme avec n'importe quelle ancre.
 */
export function Passages({ children }: { children: ReactNode }) {
  const zone = useRef<HTMLDivElement>(null);

  // Sur un téléphone, la frise est plus bas : elle attend d'être vue pour se dessiner.
  useEffect(() => {
    const frise = zone.current?.querySelector<HTMLElement>("[data-frise]");
    if (!frise || frise.getBoundingClientRect().top < window.innerHeight * 0.7) return;
    frise.dataset.attend = "";
    const vue = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return;
        delete frise.dataset.attend;
        vue.disconnect();
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    vue.observe(frise);
    return () => vue.disconnect();
  }, []);

  const passer = (e: MouseEvent) => {
    const depart = (e.target as Element).closest<HTMLAnchorElement>("a[data-passage]");
    const page = document as AvecTransitions;
    if (!depart || !page.startViewTransition || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const arrivee = document.getElementById(depart.dataset.passage!);
    const cible = document.getElementById(depart.hash.slice(1));
    if (!arrivee || !cible) return;

    e.preventDefault();
    const versLaFrise = cible === arrivee;
    // Une barre est un lien sans boîte : ce qu'on voit d'elle est son premier enfant.
    const forme = (lien: HTMLElement) =>
      lien.id.startsWith("barre-") ? (lien.firstElementChild as HTMLElement) : lien;
    const [avant, apres] = [forme(depart), forme(arrivee)];
    avant.style.setProperty("view-transition-name", "passage");
    const transition = page.startViewTransition(() => {
      avant.style.removeProperty("view-transition-name");
      apres.style.setProperty("view-transition-name", "passage");
      (versLaFrise ? forme(cible) : cible).scrollIntoView({
        behavior: "instant",
        block: versLaFrise ? "center" : "start",
      });
      window.history.pushState(null, "", depart.hash);
      cible.focus({ preventScroll: true });
    });
    void transition.finished.finally(() => apres.style.removeProperty("view-transition-name"));
  };

  return (
    <div ref={zone} onClick={passer}>
      {children}
    </div>
  );
}
