// Échiquier de Chess Obscur, avec la case attaquée et la case défendue cerclées.
const NOIRS = [[0, 1], [1, 1], [3, 3], [5, 1], [6, 2], [7, 1]];
const BLANCS = [[0, 6], [2, 5], [4, 4], [5, 6], [6, 6], [7, 5]];
const CASE = 30;

let cases = "";
for (let y = 0; y < 8; y += 1) {
  for (let x = 0; x < 8; x += 1) {
    if ((x + y) % 2) cases += `M${x * CASE} ${y * CASE}h${CASE}v${CASE}h-${CASE}z`;
  }
}

function Pion({ x, y, couleur }: { x: number; y: number; couleur: string }) {
  const cx = x * CASE + 15;
  const haut = y * CASE;
  return (
    <g fill={couleur}>
      <path d={`M${cx - 9} ${haut + 27}h18v-4c-5-2-6-6-6-9h-6c0 3-1 7-6 9z`} />
      <circle cx={cx} cy={haut + 10} r="6" />
    </g>
  );
}

export function Echiquier({ taille = 196 }: { taille?: number }) {
  return (
    <svg viewBox="0 0 240 240" width={taille} height={taille} role="img" aria-label="Échiquier de Chess Obscur">
      <rect width="240" height="240" fill="#F5EBDC" />
      <path d={cases} fill="#A8865E" />
      {NOIRS.map(([x, y]) => <Pion key={`n${x}${y}`} x={x} y={y} couleur="#2D1F14" />)}
      {BLANCS.map(([x, y]) => <Pion key={`b${x}${y}`} x={x} y={y} couleur="#FFFDF9" />)}
      <path
        d="M91.5 91.5h27v27h-27zM121.5 121.5h27v27h-27z"
        fill="none"
        stroke="#2D1F14"
        strokeWidth="3"
      />
    </svg>
  );
}
