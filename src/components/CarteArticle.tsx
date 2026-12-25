import Image from "next/image";
import { A_LIRE_DABORD } from "@/data/alaune";
import { jourEnLettres } from "@/lib/articles/texte";
import { TYPES, type Article } from "@/lib/articles/types";
import { insecables } from "@/lib/typo";
import styles from "./CarteArticle.module.css";

/** Un article et sa photo. Sans photo, c'est un morceau de marbrure. */
function CarteArticle({ article, grande, annee }: { article: Article; grande: boolean; annee: boolean }) {
  return (
    <a className={grande ? `${styles.carte} ${styles.grande}` : styles.carte} href={article.url}>
      <div className={styles.photo}>
        {article.image ? (
          <Image
            src={article.image}
            alt=""
            width={800}
            height={450}
            sizes={grande ? "(max-width: 760px) 95vw, 590px" : "(max-width: 760px) 140px, 290px"}
            unoptimized={article.image.startsWith("/api/")}
          />
        ) : null}
      </div>
      <div className={styles.texte}>
        <h3>{insecables(article.titre)}</h3>
        <p className="src">
          {TYPES[article.type]}, {article.media}, {jourEnLettres(article.date, annee).replaceAll(" ", "\u00a0")}
        </p>
      </div>
    </a>
  );
}

const PAR_GROUPE = 9;

const estBeau = (a: Article) =>
  Boolean(a.image) &&
  ["test", "reportage", "dossier"].includes(a.type) &&
  !A_LIRE_DABORD.some(({ url }) => url === a.url);

/**
 * Remonte un test, un reportage ou un dossier avec photo en tête de chaque
 * groupe de neuf : une grande carte et huit petites remplissent la grille.
 * Ceux de « À lire d'abord » ont déjà leur grande photo en haut de la page.
 */
function rythmer(articles: Article[]): Article[] {
  const reste = [...articles];
  const ordre: Article[] = [];
  while (reste.length) {
    const beau = reste.slice(0, PAR_GROUPE).findIndex(estBeau);
    ordre.push(...reste.splice(Math.max(0, beau), 1), ...reste.splice(0, PAR_GROUPE - 1));
  }
  return ordre;
}

/** Les articles en mosaïque. `egales` garde l'ordre et la même taille, pour des résultats de recherche. */
export function Mosaique({
  articles,
  egales = false,
  annee = false,
}: {
  articles: Article[];
  egales?: boolean;
  annee?: boolean;
}) {
  return (
    <div className={styles.mosaique}>
      {(egales ? articles : rythmer(articles)).map((article, i) => (
        <CarteArticle
          key={article.url}
          article={article}
          grande={!egales && i % PAR_GROUPE === 0}
          annee={annee}
        />
      ))}
    </div>
  );
}
