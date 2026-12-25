"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Mosaique } from "@/components/CarteArticle";
import { articleCorrespond, enMots, moisEnLettres } from "@/lib/articles/texte";
import { FILTRES, type Article } from "@/lib/articles/types";
import styles from "../articles.module.css";

const PAR_PAGE = 12;
const MOIS_PAR_CLIC = 3;

/**
 * La page arrive avec les derniers mois seulement. La liste complète se charge
 * dès qu'on touche à la recherche, à un filtre ou aux mois précédents.
 */
export function ListeArticles({
  premiers,
  total,
  children,
}: {
  premiers: Article[];
  total: number;
  children: ReactNode;
}) {
  const [articles, setArticles] = useState(premiers);
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState(0);
  const [vus, setVus] = useState(PAR_PAGE);
  const [moisVus, setMoisVus] = useState(MOIS_PAR_CLIC);
  const [etat, setEtat] = useState<"debut" | "charge" | "complet" | "panne">("debut");
  const demande = useRef(false);

  const chargerTout = () => {
    if (demande.current) return;
    demande.current = true;
    setEtat("charge");
    fetch("/api/articles")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((tous: Article[]) => {
        setArticles(tous);
        setEtat("complet");
      })
      .catch(() => {
        demande.current = false;
        setEtat("panne");
      });
  };

  // Une recherche déjà tapée avant que la page ne réagisse n'est pas perdue.
  const champ = useRef(null as HTMLInputElement | null);
  useEffect(() => {
    if (champ.current?.value) {
      setRecherche(champ.current.value);
      chargerTout();
    }
  }, []);

  const mots = enMots(recherche);
  const enListe = mots.length > 0 || filtre > 0;
  const types = FILTRES[filtre].types;
  const trouves = enListe
    ? articles.filter((a) => (!types.length || types.includes(a.type)) && articleCorrespond(a, mots))
    : [];
  const mois = [...new Set(articles.map((a) => a.date.slice(0, 7)))];
  const attente = etat === "charge" || etat === "debut";

  let compte = "Recherche en cours…";
  if (!attente || total === articles.length) {
    const nombre = trouves.length
      ? `${trouves.length} article${trouves.length > 1 ? "s" : ""}`
      : "Aucun article";
    compte = nombre + (mots.length ? ` pour « ${recherche.trim()} »` : "");
  }

  return (
    <>
      <div className={`w ${styles.tete}`}>
        <div>
          <h1 className="h1">Articles</h1>
          <p>
            J’écris sur la tech depuis 2020. Surtout des tests de produits, mais aussi des actus, des
            reportages de salon et quelques dossiers, avec un faible assumé pour les jeux de mots
            dans les titres.
          </p>
        </div>
        {/* Sans JavaScript, le formulaire mène à la page de recherche. */}
        <form className={styles.recherche} action="/recherche" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="q">Chercher un produit ou une marque</label>
          <input
            ref={champ}
            id="q"
            name="q"
            type="search"
            autoComplete="off"
            placeholder="Seagate, Oppo, écran 4K"
            value={recherche}
            onFocus={chargerTout}
            onChange={(e) => {
              setRecherche(e.target.value);
              setVus(PAR_PAGE);
              chargerTout();
            }}
          />
          <p>
            Dans {total} articles du Café du Geek, de DroidSoft, de Frandroid et de Clubic.
          </p>
        </form>
      </div>

      {mots.length ? null : children}

      <div className={`w ${styles.barre}`} role="group" aria-label="Filtrer les articles">
        {FILTRES.map(({ nom }, i) => (
          <button
            key={nom}
            type="button"
            className="filtre"
            aria-pressed={filtre === i}
            onClick={() => {
              setFiltre(i);
              setVus(PAR_PAGE);
              chargerTout();
            }}
          >
            {nom}
          </button>
        ))}
      </div>

      {enListe ? (
        <section className={`w ${styles.trouves}`}>
          <h2 role="status">{compte}</h2>
          {etat === "panne" ? (
            <p>
              La liste complète n’a pas pu être chargée, la recherche ne porte que sur les derniers
              articles.{" "}
              <button type="button" className={styles.reessayer} onClick={chargerTout}>
                Réessayer
              </button>
            </p>
          ) : null}
          {!trouves.length && !attente ? (
            <p>Essayez une marque ou un type de produit, comme Samsung, tablette ou NAS.</p>
          ) : null}
          {trouves.length ? <Mosaique articles={trouves.slice(0, vus)} egales annee /> : null}
          {trouves.length > vus ? (
            <button type="button" className={`bt brun ${styles.plus}`} onClick={() => setVus(vus + PAR_PAGE)}>
              Voir plus d’articles
            </button>
          ) : null}
        </section>
      ) : (
        <>
          {mois.slice(0, moisVus).map((cle) => (
            <Mois key={cle} cle={cle} articles={articles.filter((a) => a.date.startsWith(cle))} />
          ))}
          <div className="w">
            {etat === "panne" ? (
              <p className={styles.panne} role="status">
                Les mois précédents n’ont pas pu être chargés. Réessayez dans un instant.
              </p>
            ) : null}
            {total > articles.length || mois.length > moisVus ? (
              <button
                type="button"
                className={`bt brun ${styles.plus}`}
                onClick={() => {
                  chargerTout();
                  if (etat !== "panne") setMoisVus(moisVus + MOIS_PAR_CLIC);
                }}
              >
                Voir les mois précédents
              </button>
            ) : null}
          </div>
        </>
      )}
    </>
  );
}

/** Un mois d'articles. Les bons plans, nombreux et vite périmés, sont repliés. */
function Mois({ cle, articles }: { cle: string; articles: Article[] }) {
  const bonsPlans = articles.filter((a) => a.type === "bon-plan");
  const replies = bonsPlans.length > 2 ? bonsPlans : [];
  const affiches = articles.filter((a) => !replies.includes(a));
  return (
    <section className={`w ${styles.mois}`} aria-labelledby={`mois-${cle}`}>
      <h2 id={`mois-${cle}`}>{moisEnLettres(cle)}</h2>
      <Mosaique articles={affiches} />
      {replies.length ? (
        <details className={styles.replies}>
          <summary>{replies.length} bons plans publiés ce mois-là</summary>
          <Mosaique articles={replies} egales />
        </details>
      ) : null}
    </section>
  );
}
