import styles from "./BancTest.module.css";

/** Un téléphone piloté sans fil, et la courbe de sa batterie sur le PC. Aucune vraie mesure. */
export function BancTest() {
  return (
    <svg
      className={styles.scene}
      viewBox="0 0 520 300"
      role="img"
      aria-label="Un téléphone relié sans fil à un PC, qui trace la décharge de sa batterie"
    >
      {/* Le téléphone */}
      <rect x="8" y="14" width="138" height="272" rx="22" fill="#2D1F14" />
      <rect x="16" y="22" width="122" height="256" rx="15" fill="#F8F0E8" />
      <circle cx="77" cy="34" r="4" fill="#2D1F14" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          className={styles.appli}
          style={{ animationDelay: `${i * 1.2}s` }}
          x={30 + (i % 3) * 34}
          y={56 + Math.floor(i / 3) * 34}
          width="26"
          height="26"
          rx="7"
          fill="#C4A687"
        />
      ))}
      <rect x="66" y="142" width="22" height="8" rx="3" fill="#6B4F35" />
      <rect x="48" y="150" width="58" height="104" rx="9" fill="none" stroke="#6B4F35" strokeWidth="5" />
      <rect className={styles.charge} x="55" y="157" width="44" height="90" rx="4" fill="#A8865E" />

      {/* Le Wi-Fi */}
      <g fill="none" stroke="#F5EBDC" strokeWidth="5" strokeLinecap="round">
        <path className={styles.wifi} d="M164 138a18 18 0 0 1 0 24" />
        <path className={styles.wifi} style={{ animationDelay: ".25s" }} d="M175 127a34 34 0 0 1 0 46" />
        <path className={styles.wifi} style={{ animationDelay: ".5s" }} d="M186 116a50 50 0 0 1 0 68" />
      </g>

      {/* Le PC */}
      <rect x="216" y="36" width="296" height="198" rx="12" fill="#2D1F14" />
      <rect x="226" y="46" width="276" height="178" rx="5" fill="#F8F0E8" />
      <path d="M340 234h48l8 34h-64z" fill="#2D1F14" />
      <rect x="306" y="266" width="116" height="9" rx="4.5" fill="#2D1F14" />
      <path d="M250 66v134h232" fill="none" stroke="#6B4F35" strokeWidth="3" strokeLinecap="round" />
      <path d="M250 100h232M250 134h232M250 167h232" stroke="#C4A687" strokeWidth="1.5" strokeDasharray="2 7" />
      <path
        className={styles.courbe}
        pathLength="1"
        d="M252 72c22 4 30 16 52 20s28 2 46 14 26 24 48 28 30 6 46 22 18 26 36 32"
        fill="none"
        stroke="#6B4F35"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}
