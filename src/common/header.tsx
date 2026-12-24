import Link from "next/link";
import { Monogramme } from "@/components/Monogramme";
import { Navigation } from "./navigation";
import styles from "./header.module.css";

export default function Header() {
  return (
    <header>
      <div className={styles.barre}>
        <Link href="/" className={styles.marque} aria-label="Maximilien Herr, accueil">
          <Monogramme />
          Maximilien Herr
        </Link>
        <Navigation />
      </div>
    </header>
  );
}
