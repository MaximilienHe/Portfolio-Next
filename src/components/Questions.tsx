import { insecables } from "@/lib/typo";
import prose from "./prose.module.css";

type Faq = { question: string; answer: string }[];

/** Questions et réponses, affichées et décrites aux moteurs de recherche. */
export function Questions({ faq }: { faq?: Faq }) {
  if (!faq?.length) return null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
  return (
    <section className={prose.prose} aria-labelledby="questions">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h2 id="questions">Questions fréquentes</h2>
      {faq.map(({ question, answer }) => (
        <div key={question}>
          <h3>{insecables(question)}</h3>
          <p>{insecables(answer)}</p>
        </div>
      ))}
    </section>
  );
}
