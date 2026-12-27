import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import sharp from "sharp";
import base from "@/data/articles.json";
import { ecrireEtat, etatVide, fusionner, lireEtat } from "./magasin";
import { copierUnePhoto, nomPhoto, synchroniser } from "./synchro";
import { articleCorrespond, cleUrl, devinerType, enMots, nettoyerTitre } from "./texte";
import type { Article } from "./types";

const relus = base as Article[];
const cherche = (q: string) => relus.filter((a) => articleCorrespond(a, enMots(q))).length;

test("la recherche ignore accents, majuscules et pluriels, et combine les mots", () => {
  assert.equal(cherche("oppo"), 3);
  assert.equal(cherche("écran 4K"), cherche("ECRAN 4k"));
  assert.ok(cherche("écran 4K") >= 2);
  assert.equal(cherche("tablettes"), cherche("tablette"));
  assert.equal(cherche("zzz"), 0);
  assert.equal(cherche("hardware"), 1);
});

test("le type se devine d'après le titre ou l'adresse", () => {
  assert.equal(devinerType("TEST : Motorola Razr 2022", "https://x.fr/a/"), "test");
  assert.equal(devinerType("Honor 600 Pro, un air d’iPhone", "https://droidsoft.fr/2026/07/27/test-honor-600-pro/"), "test");
  assert.equal(devinerType("Black Friday Corsair : le SSD à 356 €", "https://x.fr/a/"), "bon-plan");
  assert.equal(devinerType("Guide d’achat Noël 2026", "https://x.fr/a/"), "guide");
  assert.equal(devinerType("Ugreen à l’IFA 2026", "https://x.fr/ugreen-ifa/"), "actu");
  // Sur la liste relue à la main, la règle doit tomber juste presque partout.
  const justes = relus.filter((a) => devinerType(a.titre, a.url) === a.type).length;
  assert.ok(justes / relus.length > 0.85, `${justes} sur ${relus.length}`);
});

test("les titres perdent leur préfixe sans perdre leur sens", () => {
  assert.equal(nettoyerTitre("TEST : Motorola Razr"), "Motorola Razr");
  assert.equal(nettoyerTitre("Test écran Philips"), "Écran Philips");
  assert.equal(nettoyerTitre("Test de la Galaxy Tab"), "Test de la Galaxy Tab");
  assert.equal(nettoyerTitre("Testeur de prises"), "Testeur de prises");
});

test("la liste relue l'emporte sur les ajouts, sans doublon", () => {
  const relu = relus[1];
  const liste = fusionner([
    { ...relu, titre: "Autre titre", url: relu.url.replace(/\/$/, "?utm=1") },
    { date: "2019-01-01", media: "DroidSoft", type: "actu", titre: "Ancien", url: "https://droidsoft.fr/ancien/" },
    { date: "2024-05-04", media: "DroidSoft", type: "actu", titre: "Fiche Technique – vivo Y31", url: "https://droidsoft.fr/fiche/" },
    { date: "2019-01-02", media: "DroidSoft", type: "actu", titre: "Galaxy Z Fold 4, les fiches techniques fuitent", url: "https://droidsoft.fr/fuite/" },
  ]);
  assert.equal(liste.length, relus.length + 2, "les fiches techniques n'entrent pas");
  assert.equal(liste.find((a) => cleUrl(a.url) === cleUrl(relu.url))?.titre, relu.titre);
  assert.equal(liste.at(-1)?.titre, "Ancien");
  assert.ok(liste.every((a) => !a.image || a.image.startsWith("/")));
});

const carte = (n: number) => `<div class="p-wrap"><h3 class="entry-title"><a href="/2021/01/01/ancien-${n}/">Ancien ${n}</a></h3>
  <abbr class="published" title="2021-01-01T10:00:00+01:00"></abbr></div>`;
const archive = (ns: number[]) => `<body class="author-micmac"><div class="archive-content"><div id="main">
  <div class="content-inner">${ns.map(carte).join("")}</div></div></div></body>`;

test("la synchronisation remonte une page à la fois, s'arrête à la fin et se met en pause au refus", async () => {
  const dossier = await mkdtemp(path.join(tmpdir(), "articles-"));
  const { fetch: vraiFetch } = globalThis;
  const { warn } = console;
  process.env.ARTICLES_DIR = dossier;
  console.warn = () => {};
  const vus: string[] = [];
  globalThis.fetch = (async (entree: RequestInfo | URL) => {
    const url = String(entree);
    vus.push(url);
    if (url.includes("lecafedugeek")) return new Response("", { status: 429 });
    if (url.includes("frandroid")) return new Response("<rss></rss>");
    if (url.includes("/wp-json/")) return new Response("", { status: 403 });
    const page = Number(url.match(/page\/(\d+)/)?.[1] ?? 1);
    return page > 3 ? new Response("", { status: 404 }) : new Response(archive(Array.from({ length: 10 }, (_, i) => page * 10 + i)));
  }) as typeof fetch;
  try {
    await ecrireEtat(etatVide());
    const debut = Date.parse("2026-12-24T10:00:00Z");
    const minute = 60_000;
    const anciennes = () => vus.filter((u) => /droidsoft\.fr\/author\/micmac\/page/.test(u)).length;

    await Promise.all([synchroniser(debut), synchroniser(debut)]);
    assert.equal(anciennes(), 1, "une seule page ancienne par passage");
    assert.equal((await lireEtat()).archives.DroidSoft, 3);
    assert.equal((await lireEtat()).articles.length, 20);

    const avant = vus.length;
    await synchroniser(debut + 5 * minute);
    assert.equal(vus.length, avant, "rien avant dix minutes");

    vus.length = 0;
    await synchroniser(debut + 11 * minute);
    assert.ok(!vus.some((u) => /lecafedugeek\.fr\/author\/maximilien\/page/.test(u)), "pause après un refus");
    await synchroniser(debut + 22 * minute);
    assert.equal((await lireEtat()).archives.DroidSoft, null);
    vus.length = 0;
    await synchroniser(debut + 33 * minute);
    assert.equal(anciennes(), 0, "archive terminée");

    const ecrit = JSON.parse(await readFile(path.join(dossier, "articles.json"), "utf8"));
    assert.equal(ecrit.articles.length, 30);
  } finally {
    globalThis.fetch = vraiFetch;
    console.warn = warn;
    delete process.env.ARTICLES_DIR;
    await rm(dossier, { recursive: true, force: true });
  }
});

test("les photos arrivent une par une, en grand, sans insister après un refus", async () => {
  const dossier = await mkdtemp(path.join(tmpdir(), "photos-"));
  const { fetch: vraiFetch } = globalThis;
  const { warn } = console;
  process.env.ARTICLES_DIR = dossier;
  console.warn = () => {};
  const image = await sharp({ create: { width: 1600, height: 900, channels: 3, background: "#a8865e" } }).jpeg().toBuffer();
  const vus: string[] = [];
  let refuse = true;
  globalThis.fetch = (async (entree: RequestInfo | URL) => {
    const url = String(entree);
    vus.push(url);
    if (url.includes("frandroid") && refuse) return new Response("", { status: 403 });
    if (url === "https://droidsoft.fr/wp-content/b.jpg") return new Response("", { status: 404 });
    return new Response(new Uint8Array(image));
  }) as typeof fetch;
  const article = (jour: number, url: string, photoDistante: string) =>
    ({ date: `2026-12-0${jour}`, media: "DroidSoft" as const, type: "test" as const, titre: url, url, photoDistante });
  try {
    const deja = "https://droidsoft.fr/deja/";
    await mkdir(path.join(dossier, "photos"));
    await writeFile(path.join(dossier, "photos", `${nomPhoto(deja)}.webp`), "");
    await ecrireEtat({
      ...etatVide(),
      articles: [
        article(1, deja, "https://droidsoft.fr/wp-content/d-390x220.jpg"),
        article(2, "https://lecafedugeek.fr/a/", "https://lecafedugeek.fr/wp-content/a-390x220.jpg"),
        article(3, "https://droidsoft.fr/b/", "https://droidsoft.fr/wp-content/b-390x220.jpg"),
        article(4, "https://www.frandroid.com/c/", "https://images.frandroid.com/c.jpg"),
        { ...article(5, "https://droidsoft.fr/fiche/", "https://droidsoft.fr/f.jpg"), titre: "Fiche Technique – vivo Y31" },
      ],
    });
    const debut = Date.parse("2026-12-24T10:00:00Z");
    const photos = async () => (await lireEtat()).articles.map((a) => Boolean(a.grande));

    await copierUnePhoto(debut);
    assert.deepEqual(vus.splice(0), ["https://images.frandroid.com/c.jpg"], "le plus récent d'abord");
    assert.deepEqual(await photos(), [true, false, false, false, false], "une photo déjà copiée sert sans rien demander");

    await copierUnePhoto(debut);
    assert.deepEqual(vus.splice(0), ["https://droidsoft.fr/wp-content/b.jpg", "https://droidsoft.fr/wp-content/b-390x220.jpg"]);
    await copierUnePhoto(debut);
    assert.deepEqual(vus.splice(0), ["https://lecafedugeek.fr/wp-content/a.jpg"], "l'original, pas la réduction");
    await copierUnePhoto(debut);
    assert.equal(vus.length, 0, "pause après un refus");

    refuse = false;
    await copierUnePhoto(debut + 7 * 3_600_000);
    assert.deepEqual(await photos(), [true, true, true, true, false], "aucune photo demandée pour une fiche");
    const copie = await readFile(path.join(dossier, "photos", `${nomPhoto("https://lecafedugeek.fr/a/")}.webp`));
    assert.equal((await sharp(copie).metadata()).width, 800);
    vus.length = 0;
    await copierUnePhoto(debut + 8 * 3_600_000);
    assert.equal(vus.length, 0, "plus rien à faire");
  } finally {
    globalThis.fetch = vraiFetch;
    console.warn = warn;
    delete process.env.ARTICLES_DIR;
    await rm(dossier, { recursive: true, force: true });
  }
});
