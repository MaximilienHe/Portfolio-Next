import type { Poste } from "@/data/parcours";
import type { Article } from "@/lib/articles/types";
import type { EntryMeta } from "@/lib/content";
import { parDate, periode } from "@/lib/dates";
import { insecables } from "@/lib/typo";
import styles from "../parcours.module.css";
import { Souvenirs, type Souvenir } from "./souvenirs";

const ARTICLES_PAR_MEDIA = 3;

/** Une partie du parcours : son titre reste à gauche pendant qu'on lit les postes. */
export function Postes({
  titre,
  ton,
  postes,
  projets,
  articles,
}: {
  titre: string;
  ton: "creme" | "sable" | "ivoire";
  postes: Poste[];
  projets: EntryMeta[];
  articles: Article[];
}) {
  const souvenirs = ({ media, projets: slugs = [] }: Poste): Souvenir[] => [
    ...articles
      .filter((a) => a.media === media && a.type !== "bon-plan" && a.type !== "guide")
      .slice(0, slugs.length ? ARTICLES_PAR_MEDIA - 1 : ARTICLES_PAR_MEDIA)
      .map((a) => ({ href: a.url, nom: a.titre, image: a.image })),
    ...projets
      .filter((p) => slugs.includes(p.slug))
      .sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug))
      .map((p) => ({ href: `/projets/${p.slug}`, nom: p.nom ?? p.title, image: p.vignette })),
  ];

  return (
    <section className={`w ${styles.partie}`}>
      <h2>{titre}</h2>
      <div>
        {parDate(postes).map((poste) => {
          const dates = periode(poste);
          return (
            <article key={poste.id} id={poste.id} className={styles.poste} tabIndex={-1}>
              <div className={styles.recit}>
                {dates ? (
                  <a
                    id={`date-${poste.id}`}
                    className={`${styles.date} ${styles[ton]}`}
                    href={`#barre-${poste.id}`}
                    data-passage={`barre-${poste.id}`}
                    aria-label={`${dates}, revoir sur la frise`}
                  >
                    {dates}
                  </a>
                ) : null}
                <h3>{poste.nom}</h3>
                <p className="muet">{poste.role}</p>
                {poste.recit.map((paragraphe) => (
                  <p key={paragraphe}>{insecables(paragraphe)}</p>
                ))}
              </div>
              {poste.id === "these" ? <div className={`arche ${styles.arche}`} /> : null}
              <Souvenirs liste={souvenirs(poste)} articles={Boolean(poste.media)} projets={Boolean(poste.projets)} />
            </article>
          );
        })}
      </div>
    </section>
  );
}
