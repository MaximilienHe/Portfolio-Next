import Image from "next/image";
import { jourEnLettres } from "@/lib/articles/texte";
import { TYPES, type Article } from "@/lib/articles/types";
import { insecables } from "@/lib/typo";
import styles from "./LigneArticle.module.css";

export function LigneArticle({ article, annee = false }: { article: Article; annee?: boolean }) {
  return (
    <a className={styles.ligne} href={article.url}>
      <div>
        <p className="src">
          {TYPES[article.type]}, {article.media}, {jourEnLettres(article.date, annee)}
        </p>
        <h3>{insecables(article.titre)}</h3>
      </div>
      {article.image ? (
        <Image
          src={article.image}
          alt=""
          width={168}
          height={104}
          unoptimized={article.image.startsWith("/api/")}
        />
      ) : null}
    </a>
  );
}
