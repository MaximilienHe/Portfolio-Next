"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode, type TouchEvent } from "react";
import styles from "./Vitrine.module.css";

type Vedette = { slug: string; nom: string; texte: string; fond: string; visuel: ReactNode };

/**
 * Le défilé des projets à la une. C'est la barre de progression, animée en CSS,
 * qui fait avancer : quand elle se met en pause (souris dessus, clavier, bouton),
 * le défilé s'arrête avec elle, et elle ne tourne pas si les animations sont coupées.
 */
export function Vitrine({ projets }: { projets: Vedette[] }) {
  const [i, setI] = useState(0);
  const [pause, setPause] = useState(false);
  const depart = useRef(0);
  const aller = (n: number) => setI((n + projets.length) % projets.length);

  const lacher = (e: TouchEvent) => {
    const ecart = e.changedTouches[0].clientX - depart.current;
    if (Math.abs(ecart) > 50) aller(i + (ecart < 0 ? 1 : -1));
  };

  return (
    <section
      className={styles.vitrine}
      aria-label="Projets à la une"
      onTouchStart={(e) => (depart.current = e.touches[0].clientX)}
      onTouchEnd={lacher}
    >
      <div className={styles.piste} style={{ transform: `translateX(${-100 * i}%)` }}>
        {projets.map((p, n) => (
          <div key={p.slug} className={styles.projet} style={{ visibility: n === i ? "visible" : "hidden" }}>
            <div className={styles.visuel} style={{ backgroundImage: `url(${p.fond})` }}>
              {p.visuel}
            </div>
            <div className={styles.texte}>
              <h2>{p.nom}</h2>
              <p>{p.texte}</p>
              <Link className="bt" href={`/projets/${p.slug}`}>
                Voir le projet
              </Link>
            </div>
          </div>
        ))}
      </div>
      <div className={styles.regie}>
        <div className={`w ${styles.boutons}`}>
          {projets.map((p, n) => (
            <button
              key={p.slug}
              type="button"
              className={styles.onglet}
              aria-pressed={n === i}
              onClick={() => aller(n)}
            >
              <span className={styles.rail}>
                {n === i ? (
                  <i
                    className={styles.jauge}
                    style={{ animationPlayState: pause ? "paused" : undefined }}
                    onAnimationEnd={() => aller(i + 1)}
                  />
                ) : null}
              </span>
              {p.nom}
            </button>
          ))}
          <button type="button" className={styles.pause} onClick={() => setPause(!pause)}>
            {pause ? "Lecture" : "Pause"}
          </button>
        </div>
      </div>
    </section>
  );
}
