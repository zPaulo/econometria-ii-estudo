import { StudyText } from './study-math';

export type Review = {
  ideia: string;
  conceitos: { titulo: string; texto: string }[];
  caso: { pergunta: string; resposta: string };
  alerta: string;
};

export function ConceptReview({ review }: { review: Review }) {
  return <section className="concept-review" aria-labelledby="lesson-review">
    <h2 id="lesson-review" tabIndex={-1}>Revisão conceitual</h2>
    <p className="review-lead"><StudyText text={review.ideia} /></p>
    <div className="concept-points">
      {review.conceitos.map(concept => <article key={concept.titulo}>
        <h3>{concept.titulo}</h3>
        <p><StudyText text={concept.texto} /></p>
      </article>)}
    </div>
    <div className="review-case">
      <h3>Caso aplicado</h3>
      <p><StudyText text={review.caso.pergunta} /></p>
      <details>
        <summary>Ver a interpretação</summary>
        <p><StudyText text={review.caso.resposta} /></p>
      </details>
    </div>
    <aside className="reading-check"><strong>Erro comum na prova</strong><p><StudyText text={review.alerta} /></p></aside>
  </section>;
}
