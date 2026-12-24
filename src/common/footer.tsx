"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CV_PDF, GITHUB, LINKEDIN, MAIL, MENU_BAS, X } from "@/data/site";
import { APP_VERSION } from "@/generated/app-version";
import styles from "./footer.module.css";

export default function Footer({ annee }: { annee: number }) {
  const accueil = usePathname() === "/";

  return (
    <footer className={styles.pied}>
      <div className={styles.bande} />
      <div className={`w ${styles.corps}`}>
        {accueil ? (
          <div>
            <h2 className={styles.titre}>On en parle&nbsp;?</h2>
            <p className={styles.texte}>
              J’aime échanger, rencontrer du monde et découvrir d’autres points de vue. Le plus
              simple, c’est LinkedIn.
            </p>
            <a className="bt" href={LINKEDIN}>
              M’écrire sur LinkedIn
            </a>
          </div>
        ) : (
          <div>
            <h2 className={styles.titre}>Une question technique, un produit à tester&nbsp;?</h2>
            <p className={styles.mail}>
              <a href={`mailto:${MAIL}`}>{MAIL}</a>
            </p>
          </div>
        )}
        <nav className={styles.liens} aria-label="Pied de page">
          {accueil ? <a href={`mailto:${MAIL}`}>{MAIL}</a> : <a href={LINKEDIN}>LinkedIn</a>}
          <a href={GITHUB}>GitHub</a>
          <a href={X}>X</a>
          <a href={CV_PDF} download="HERR_Maximilien_-_CV.pdf">
            Télécharger mon CV
          </a>
        </nav>
      </div>
      <div className={`w ${styles.bas}`}>
        <nav aria-label="Autres pages">
          {MENU_BAS.map(({ href, nom }) => (
            <Link key={href} href={href}>
              {nom}
            </Link>
          ))}
        </nav>
        <p>
          © {annee} Maximilien Herr, {APP_VERSION}
        </p>
      </div>
    </footer>
  );
}
