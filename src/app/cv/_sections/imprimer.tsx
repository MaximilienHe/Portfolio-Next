"use client";

import { useEffect } from "react";
import styles from "../cv.module.css";

/** Le navigateur fabrique le PDF. Le titre de la page donne son nom au fichier. */
export function Imprimer({ nomDuFichier }: { nomDuFichier: string }) {
  useEffect(() => {
    let titre = document.title;
    const avant = () => {
      titre = document.title;
      document.title = nomDuFichier;
    };
    const apres = () => {
      document.title = titre;
    };
    window.addEventListener("beforeprint", avant);
    window.addEventListener("afterprint", apres);
    return () => {
      window.removeEventListener("beforeprint", avant);
      window.removeEventListener("afterprint", apres);
    };
  }, [nomDuFichier]);

  return (
    <button type="button" className={`bt brun ${styles.imprimer}`} onClick={() => window.print()}>
      Enregistrer en PDF
    </button>
  );
}
