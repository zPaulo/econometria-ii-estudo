import type { Lesson } from './curriculum';
import { Equation, Formula, StudyText } from './study-math';
import { notes, referenceFormulas } from './theory-notes-data';

export type FormulaNote = {
  section: string;
  replace?: boolean;
  intro: string;
  formulas: { label: string; tex: string; note?: string }[];
  terms?: [tex: string, description: string][];
  example: string;
  exampleTex: string;
  check: string;
};

type TheorySection = Lesson['secoes'][number];

export function isReferenceSection(title: string) {
  return /^(fontes|material|materiais)\b/i.test(title);
}

function noteKind(title: string) {
  if (/^(exemplo resolvido|exemplo com|exemplo da)/i.test(title)) return 'worked';
  if (/^(pegadinhas|armadilha)/i.test(title)) return 'caution';
  if (/^(prática|estrutura para|como montar)/i.test(title)) return 'practice';
  if (isReferenceSection(title)) return 'sources';
  return 'standard';
}

export function TheoryChapter({ lessonId, section, index }: { lessonId: string; section: TheorySection; index: number }) {
  const configured = notes[lessonId];
  const note = configured?.section === section.titulo ? configured : undefined;
  const supportingFormula = referenceFormulas[lessonId]?.[section.titulo];
  return <section className={'theory-chapter chapter-' + noteKind(section.titulo)}>
    <h3 id={'theory-' + index} tabIndex={-1}>{section.titulo}</h3>
    {note && <>
      <p className="theory-lead"><StudyText text={note.intro} /></p>
      <div className="formula-stack">
        {note.formulas.map(formula => <Formula key={formula.label} {...formula} />)}
      </div>
      {note.terms && <dl className="formula-key">
        {note.terms.map(([symbol, description]) => <div key={symbol}>
          <dt><Equation tex={symbol} /></dt><dd><StudyText text={description} /></dd>
        </div>)}
      </dl>}
      <div className="calculation">
        <h4>Aplicação passo a passo</h4>
        <p><StudyText text={note.example} /></p>
        <div className="formula-scroll" tabIndex={0} aria-label="Cálculo do exemplo"><Equation tex={note.exampleTex} display /></div>
      </div>
      <aside className="reading-check">
        <strong>Na hora de resolver</strong>
        <p><StudyText text={note.check} /></p>
      </aside>
    </>}
    {supportingFormula && <div className="formula-stack"><Formula {...supportingFormula} /></div>}
    {!note?.replace && <div className="chapter-copy">
      {section.texto.split(/\n\s*\n/).map((part, i) => <p key={i}><StudyText text={part} /></p>)}
    </div>}
  </section>;
}
