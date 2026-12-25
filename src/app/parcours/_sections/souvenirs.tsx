import Image from "next/image";
import { insecables } from "@/lib/typo";
import styles from "./souvenirs.module.css";

export type Souvenir = { href: string; nom: string; image?: string };

/**
 * Quelques photos posées en vrac à côté d'un poste, et la liste des liens.
 * Survoler un lien fait passer sa photo devant : la liste suit donc le même ordre.
 */
export function Souvenirs({
  liste,
  articles,
  projets,
}: {
  liste: Souvenir[];
  articles: boolean;
  projets: boolean;
}) {
  if (!liste.length) return null;
  const photos = liste.filter((s) => s.image);
  const ordre = [...photos, ...liste.filter((s) => !s.image)];
  const titre = articles && projets ? "Derniers articles, et projets" : articles ? "Quelques articles" : "Projets";

  return (
    <div className={styles.souvenirs}>
      {photos.length ? (
        <div className={styles.vrac} aria-hidden="true">
          {photos.map(({ href, image }) => (
            <a key={href} href={href} tabIndex={-1}>
              <Image src={image!} alt="" width={800} height={500} sizes="260px" unoptimized />
            </a>
          ))}
        </div>
      ) : null}
      <h4>{titre}</h4>
      <ul>
        {ordre.map(({ href, nom }) => (
          <li key={href}>
            <a href={href}>{insecables(nom)}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
