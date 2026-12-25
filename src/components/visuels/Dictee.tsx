import styles from "./Dictee.module.css";

const ONDE = [10, 18, 30, 22, 38, 26, 14, 28, 40, 24, 16, 32, 20, 12, 26, 18];

/** Une phrase dictée, et le rappel que JARVIS en tire. L'exemple est inventé. */
export function Dictee() {
  return (
    <div className={styles.scene}>
      <div className={styles.dicte}>
        <span className={styles.onde} aria-hidden="true">
          {ONDE.map((hauteur, i) => (
            <i key={i} style={{ height: hauteur, animationDelay: `${(i % 5) * -0.23}s` }} />
          ))}
        </span>
        <p>« Rappelle-moi de renvoyer la montre lundi matin »</p>
      </div>
      <div className={styles.rappel}>
        <b>Rappel</b>
        <p>Renvoyer la montre</p>
        <span>Lundi, 9&nbsp;h</span>
      </div>
    </div>
  );
}
