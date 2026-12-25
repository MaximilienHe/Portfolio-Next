"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { Monogramme } from "@/components/Monogramme";
import { MENU } from "@/data/site";
import styles from "./header.module.css";

export function Navigation() {
  const chemin = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const fermer = () => menu.current?.close();
  const ici = (href: string) =>
    chemin === href ? "page" : chemin?.startsWith(`${href}/`) ? "true" : undefined;

  return (
    <>
      <nav className={styles.nav} aria-label="Navigation principale">
        {MENU.map(({ href, nom }) => (
          <Link key={href} href={href} aria-current={ici(href)}>
            {nom}
          </Link>
        ))}
      </nav>

      <button
        type="button"
        className={styles.burger}
        aria-label="Ouvrir le menu"
        aria-haspopup="dialog"
        onClick={() => menu.current?.showModal()}
      >
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
          <path d="M3 8h16M3 14h16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>

      {/* <dialog> gère seul la touche Échap et garde le clavier dans le menu. */}
      <dialog ref={menu} className={styles.plein} aria-label="Menu">
        <div className={styles.haut}>
          <Link href="/" className={styles.marque} onClick={fermer}>
            <Monogramme />
            Maximilien Herr
          </Link>
          <button type="button" className={styles.fermer} aria-label="Fermer le menu" onClick={fermer}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <nav className={styles.liste} aria-label="Menu">
          {MENU.map(({ href, nom, detail }) => (
            <Link key={href} href={href} aria-current={ici(href)} onClick={fermer}>
              {nom}
              <span>{detail}</span>
            </Link>
          ))}
        </nav>
        <div className={styles.bande} />
      </dialog>
    </>
  );
}
