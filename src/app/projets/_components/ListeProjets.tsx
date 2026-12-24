"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CATEGORIES } from "@/data/categories";
import styles from "./ListeProjets.module.css";

type Projet = {
  slug: string;
  annee: string;
  nom: string;
  resume: string;
  techno: string;
  categorie: string;
  vignette: string;
};

export function ListeProjets({ projets }: { projets: Projet[] }) {
  const [choix, setChoix] = useState("");
  const vus = projets.filter((p) => !choix || p.categorie === choix);
  const annees = [...new Set(vus.map((p) => p.annee))];

  return (
    <>
      <div className={`w ${styles.filtres}`} role="group" aria-label="Filtrer les projets">
        {[{ id: "", nom: "Tous" }, ...CATEGORIES].map(({ id, nom }) => (
          <button
            key={id}
            type="button"
            className="filtre"
            aria-pressed={choix === id}
            onClick={() => setChoix(id)}
          >
            {nom}, {projets.filter((p) => !id || p.categorie === id).length}
          </button>
        ))}
      </div>
      <section className={`w ${styles.annees}`} aria-label="Tous les projets par année">
        {annees.map((annee) => (
          <div key={annee} className={styles.annee}>
            <h2>{annee}</h2>
            <div>
              {vus
                .filter((p) => p.annee === annee)
                .map((p) => (
                  <Link key={p.slug} href={`/projets/${p.slug}`}>
                    <Image src={p.vignette} alt="" width={132} height={88} unoptimized />
                    <h3>{p.nom}</h3>
                    <p>{p.resume}</p>
                    <span>{p.techno}</span>
                  </Link>
                ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
