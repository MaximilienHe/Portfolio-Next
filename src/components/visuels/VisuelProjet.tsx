import Image from "next/image";
import { BancTest } from "./BancTest";
import { Dictee } from "./Dictee";
import { Echiquier } from "./Echiquier";
import { MessageSlack } from "./MessageSlack";
import { PanneauLed } from "./PanneauLed";

/**
 * Le grand visuel d'un projet. Le champ `visuel` de la fiche vaut soit le nom
 * d'un dessin (led, echiquier, slack, banc, dictee), soit le chemin d'une image.
 */
export function VisuelProjet({
  visuel,
  nom,
  id,
  prioritaire = false,
  className,
}: {
  visuel: string;
  nom: string;
  id: string;
  prioritaire?: boolean;
  className?: string;
}) {
  if (visuel === "led") return <PanneauLed id={id} />;
  if (visuel === "echiquier") return <Echiquier taille={340} />;
  if (visuel === "slack") return <MessageSlack />;
  if (visuel === "banc") return <BancTest />;
  if (visuel === "dictee") return <Dictee />;
  return (
    <Image
      src={visuel}
      alt={`Aperçu de ${nom}`}
      width={1280}
      height={720}
      sizes="(max-width: 760px) 90vw, 760px"
      priority={prioritaire}
      className={className}
    />
  );
}
