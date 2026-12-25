import assert from "node:assert/strict";
import { test } from "node:test";
import { FRISE } from "../data/parcours";
import { enLignes, parDate, periode } from "./dates";

test("une période s'écrit en français", () => {
  assert.equal(periode({}), "");
  assert.equal(periode({ debut: "2023-09" }), "depuis septembre 2023");
  assert.equal(periode({ debut: "2025-06", fin: "2025-08" }), "juin à août 2025");
  assert.equal(periode({ debut: "2025-06", fin: "2025-06" }), "juin 2025");
  assert.equal(periode({ debut: "2023-09", fin: "2026-08" }), "septembre 2023 à août 2026");
});

test("ce qui est en cours passe devant, puis le plus récent", () => {
  const postes = [
    { nom: "fini", debut: "2023-02", fin: "2024-07" },
    { nom: "en cours", debut: "2020-08" },
    { nom: "commencé hier", debut: "2026-10" },
    { nom: "sans date" },
  ];
  assert.deepEqual(
    parDate(postes).map((p) => p.nom),
    ["sans date", "commencé hier", "en cours", "fini"],
  );
});

test("la frise ne superpose jamais deux barres, ni un nom sur une barre", () => {
  const lignes = enLignes(
    [
      { nom: "long", debut: "2023-09" },
      { nom: "avant", debut: "2023-04", fin: "2023-06" },
      { nom: "court", debut: "2025-06", fin: "2025-08" },
      { nom: "court, trop près", debut: "2026-10" },
      { nom: "sans date" },
    ],
    (p) => (p.nom.startsWith("court") ? 2.6 : 0),
  );
  assert.deepEqual(
    lignes.map((ligne) => ligne.map((p) => p.nom)),
    [["avant", "long"], ["court"], ["court, trop près"]],
  );
});

test("les dates du parcours sont lisibles et dans le bon ordre", () => {
  for (const { postes } of FRISE) {
    for (const { nom, debut, fin } of postes) {
      for (const date of [debut, fin]) {
        if (date) assert.match(date, /^20\d\d-(0[1-9]|1[0-2])$/, nom);
      }
      if (fin) assert.ok(debut && debut <= fin, nom);
    }
  }
});
