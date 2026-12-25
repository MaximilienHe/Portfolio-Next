import styles from "./MessageSlack.module.css";

/** Une commande et la réponse du bot, telles qu'on les lit dans Slack. */
export function MessageSlack() {
  return (
    <div className={styles.message}>
      <b>/produit</b> Seagate IronWolf Pro 30&nbsp;To
      <div className={styles.reponse}>
        <b>Bot LCDG</b>
        <br />
        Reçu par la rédaction. Test publié le 23&nbsp;décembre.
      </div>
    </div>
  );
}
