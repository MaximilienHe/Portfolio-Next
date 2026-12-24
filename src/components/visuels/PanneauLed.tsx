// Panneau d'arrêt T2C : « A 3 MIN » et « A 8 MIN » dessinés point par point.
const LETTRES: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  I: ["111", "010", "010", "010", "010", "010", "111"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  " ": ["00", "00", "00", "00", "00", "00", "00"],
};

const PAS = 6;

/** Un seul tracé SVG par ligne de texte, pour garder un HTML léger. */
function tracer(texte: string, x: number, y: number): string {
  let d = "";
  let curseur = x;
  for (const lettre of texte) {
    const motif = LETTRES[lettre];
    motif.forEach((rangee, j) => {
      [...rangee].forEach((point, i) => {
        if (point === "1") d += `M${curseur + i * PAS} ${y + j * PAS}h${PAS}v${PAS}h-${PAS}z`;
      });
    });
    curseur += (motif[0].length + 1) * PAS;
  }
  return d;
}

const LIGNES = tracer("A  3 MIN", 24, 18) + tracer("A  8 MIN", 24, 96);

export function PanneauLed({ id = "led", largeur = "84%" }: { id?: string; largeur?: string }) {
  return (
    <svg
      viewBox="0 0 306 168"
      style={{ width: largeur, height: "auto" }}
      role="img"
      aria-label="Panneau LED : ligne A dans 3 minutes, puis dans 8 minutes"
    >
      <defs>
        <pattern id={`${id}-points`} width={PAS} height={PAS} patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="2.35" fill="#fff" />
        </pattern>
        <mask id={`${id}-masque`}>
          <rect width="306" height="168" fill={`url(#${id}-points)`} />
        </mask>
      </defs>
      <rect width="306" height="168" rx="8" fill="#17100A" />
      <g mask={`url(#${id}-masque)`}>
        <rect width="306" height="168" fill="#2D1F14" />
        <path d={LIGNES} fill="#F0B354" />
      </g>
    </svg>
  );
}
