'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { blocks, isCalculationPractice, lessons, practiceFor, shuffleOptions, titles } from './curriculum';
import type { Lesson, Question } from './curriculum';
import { Figure, WorkedExample } from './study-figures';
import { HomePlan } from './home-plan';
import { StudyText } from './study-math';
import { isReferenceSection, TheoryChapter } from './theory-notes';
import { ConceptReview } from './concept-review';
import { exams, review3VA } from './exams';
import type { ExamConfig, ExamMode } from './exams';
import { isCorrect, scoreAttempt } from './exam-score';
import type { ExamAnswer } from './exam-score';
import { finalQuestionBank, finalQuestions } from './final-questions';
import { finalPracticeGroups } from './final-practice-bank';
import { drawFinal, restoreFinal, restoreRotation } from './final-selection';
import { rotationGroups } from './final-rotation-bank';

type Attempt = { order: number[][]; answers: Partial<Record<number, ExamAnswer>>; submitted: boolean; questionIds?: string[] };
type Progress = {
  completed: string[];
  notes: string;
  history: { date: string; score: number; exam?: boolean; scoring?: 'acertos' | 'pares-de-erros'; mode?: ExamMode }[];
  practice: Record<string, { choice: number; checked: boolean }>;
  exam?: Attempt;
  final?: Attempt;
  finalUsedIds?: string[];
};
const empty: Progress = { completed: [], notes: '', history: [], practice: {} };
const storageKey = 'econometria-site-v1';
const format = (value: number) => value.toFixed(2).replace('.', ',');
const showReferenceMaterials = process.env.NEXT_PUBLIC_SHOW_REFERENCE_MATERIALS === 'true';

function validChoice(value: unknown, count: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < count;
}

function readAttempt(attempt: Attempt | undefined, questions: readonly Question[]): Attempt | undefined {
  if (!attempt || !Array.isArray(attempt.order) || attempt.order.length !== questions.length ||
    !attempt.order.every((row, i) => Array.isArray(row) && row.length === questions[i].alternativas.length &&
      new Set(row).size === row.length && row.every(choice => validChoice(choice, row.length))) ||
    !attempt.answers || typeof attempt.answers !== 'object' || typeof attempt.submitted !== 'boolean') return;

  const answers = Object.fromEntries(Object.entries(attempt.answers).filter(([i, answer]) => {
    if (!validChoice(Number(i), questions.length)) return false;
    const question = questions[Number(i)];
    const count = question.alternativas.length;
    if (question.response?.kind === 'multiple') {
      return Array.isArray(answer) && answer.length > 0 && new Set(answer).size === answer.length &&
        answer.every(choice => validChoice(choice, count));
    }
    if (question.response?.kind === 'code') return typeof answer === 'string' && answer.trim().length > 0 && answer.length <= 24;
    return validChoice(answer, count);
  }));
  return { ...attempt, answers };
}

function savedFinalQuestions(ids?: string[]) {
  return ids === undefined ? finalQuestions :
    restoreRotation(finalPracticeGroups, ids) ??
    restoreRotation(rotationGroups, ids) ??
    restoreFinal(finalQuestionBank, ids, finalQuestions);
}

function questionsFor(mode: ExamMode, attempt?: Attempt): readonly Question[] {
  if (mode === 'final' && attempt) return savedFinalQuestions(attempt.questionIds) ?? exams.final.questions;
  return exams[mode].questions;
}

function examRule(config: ExamConfig, questions: readonly Question[]) {
  // Earlier Final attempts used ten questions and one point per correct answer.
  if (config.route === exams.final.route && questions.length === finalQuestions.length) {
    return { ...config.rule, pointsPerCorrect: 1 };
  }
  return config.rule;
}

function readProgress(raw: unknown): Progress {
  if (!raw || typeof raw !== 'object') throw new Error('Backup inválido');
  const value = raw as Partial<Progress> & { examVersion?: number; finalVersion?: number };
  if (!Array.isArray(value.completed) || typeof value.notes !== 'string' || !Array.isArray(value.history)) throw new Error('Backup inválido');
  const history = value.history.filter(item => typeof item?.date === 'string' && Number.isFinite(item.score)).slice(0, 30);
  const savedQuestions = savedFinalQuestions(value.final?.questionIds);
  const final = savedQuestions && (value.finalVersion === 1 || value.finalVersion === 2 || value.finalVersion === exams.final.version)
    ? readAttempt(value.final, savedQuestions) : undefined;
  const rotationIds = new Set(finalPracticeGroups.flatMap(group => group.questions.map(question => question.id)));
  const finalUsedIds = [...new Set([
    ...(Array.isArray(value.finalUsedIds) ? value.finalUsedIds : []), ...(final?.questionIds ?? []),
  ].filter(id => rotationIds.has(id)))];
  return {
    completed: [...new Set(value.completed.filter(id => titles.has(id)))],
    notes: value.notes,
    history,
    practice: value.practice && typeof value.practice === 'object' && !Array.isArray(value.practice) ? value.practice : {},
    exam: value.examVersion === exams.exam.version ? readAttempt(value.exam, exams.exam.questions) : undefined,
    final,
    finalUsedIds,
  };
}

function Options({ question, choice, onChoose, checked, order = question.alternativas.map((_, i) => i), name }: {
  question: Question; choice?: ExamAnswer; onChoose: (index: number) => void; checked: boolean; order?: number[]; name: string;
}) {
  const multiple = question.response?.kind === 'multiple' ? question.response : undefined;
  return <fieldset className="answer-options" aria-label="Alternativas">
    {multiple && <legend>Marque todas as alternativas corretas. A questão vale pelo conjunto completo.</legend>}
    {order.map((index, position) => {
      const picked = Array.isArray(choice) ? choice.includes(index) : index === choice;
      const correct = multiple ? multiple.correct.includes(index) : index === question.correta;
      const status = checked && correct ? 'correct' : checked && picked ? 'incorrect' : picked ? 'selected' : '';
      return <label key={index} className={status}>
        <input type={multiple ? 'checkbox' : 'radio'} name={name} checked={picked} disabled={checked} onChange={() => onChoose(index)} />
        <span className="choice-letter" aria-hidden>{String.fromCharCode(65 + position)}</span>
        <span><StudyText text={question.alternativas[index]} /></span>
        {status === 'correct' && <strong className="option-status">Correta</strong>}
        {status === 'incorrect' && <strong className="option-status">Sua resposta</strong>}
      </label>;
    })}
  </fieldset>;
}

function ExamOutput({ output }: { output: NonNullable<Question['output']> }) {
  return <div className="table-scroll exam-output"><table>
    <caption>{output.title}</caption>
    <thead><tr>{output.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
    <tbody>{output.rows.map(row => <tr key={row[0]}>
      <th scope="row">{row[0]}</th>{row.slice(1).map((value, i) => <td key={i}>{value}</td>)}
    </tr>)}</tbody>
  </table></div>;
}

type SavePractice = (id: string, answer?: Progress['practice'][string]) => void;

function PracticeQuestion({ question: q, index, total, state, save }: {
  question: Question; index: number; total: number; state?: Progress['practice'][string]; save: SavePractice;
}) {
  return <article className="question-card">
    <p className="question-meta">Questão {index + 1} de {total} <span>{q.tema}</span></p>
    <h3><StudyText text={q.pergunta} /></h3>
    {q.figure && <Figure id={q.figure} />}
    <Options question={q} choice={state?.choice} checked={!!state?.checked} name={'practice-' + q.id} onChoose={choice => save(q.id, { choice, checked: false })} />
    {state?.checked ? <>
      <div className={'answer-feedback ' + (state.choice === q.correta ? 'positive' : 'negative')} role="status">
        <strong>{state.choice === q.correta ? 'Você acertou' : 'Revise este ponto'}</strong>
        <p><StudyText text={q.explicacao} /></p><small>{q.fonte}</small>
      </div>
      <button className="button secondary" onClick={() => save(q.id)}>Refazer questão</button>
    </> : <button className="button small" disabled={state?.choice === undefined} onClick={() => state && save(q.id, { ...state, checked: true })}>Conferir resposta</button>}
  </article>;
}

function jumpTo(id: string) {
  const element = document.getElementById(id);
  element?.focus({ preventScroll: true });
  element?.scrollIntoView({ block: 'start' });
}

function ExamReview({ questions, wrongQuestions }: { questions: readonly Question[]; wrongQuestions: number[] }) {
  const byLesson = new Map<string, number[]>();
  for (const index of wrongQuestions) {
    const { lesson } = questions[index];
    const indexes = byLesson.get(lesson) ?? [];
    indexes.push(index);
    byLesson.set(lesson, indexes);
  }

  return <section className="exam-review" aria-labelledby="exam-review-title">
    <h2 id="exam-review-title">O que revisar</h2>
    <p>Abra uma aula para estudar os temas das questões que você errou.</p>
    <ul className="exam-review-list">
      {[...byLesson].map(([lesson, indexes]) => <li className="exam-review-card" key={lesson}>
        <h3><a href={'#aula-' + lesson}>{titles.get(lesson)}</a></h3>
        <ul>
          {indexes.map(index => <li key={index}>
            <span>Questão {index + 1}</span>{' '}
            {questions[index].tema}
          </li>)}
        </ul>
      </li>)}
    </ul>
  </section>;
}

function Exam({ config, questions: savedQuestions, attempt: savedAttempt, ready, start, update, submit, openLesson }: {
  config: ExamConfig; questions: readonly Question[]; attempt?: Attempt; ready: boolean; start: () => void; update: (index: number, choice?: ExamAnswer) => void;
  submit: () => void; openLesson: (id: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [filter, setFilter] = useState(false);
  const [showPreviousFinal, setShowPreviousFinal] = useState(false);
  const focusResult = useRef(false);
  const { title } = config;
  const legacyFinal = config.route === exams.final.route && savedQuestions.length !== config.questions.length;
  const showNewFinal = legacyFinal && !showPreviousFinal;
  const questions = showNewFinal ? config.questions : savedQuestions;
  const attempt = showNewFinal ? undefined : savedAttempt;
  const rule = examRule(config, questions);
  const maxScore = questions.length * rule.pointsPerCorrect;
  const submitted = attempt?.submitted === true;
  const result = scoreAttempt(questions, attempt?.answers ?? {}, rule);

  useEffect(() => {
    if (!submitted || !focusResult.current) return;
    focusResult.current = false;
    jumpTo('exam-result-title');
  }, [submitted]);

  const select = (position: number) => {
    setIndex(position);
    requestAnimationFrame(() => document.querySelector<HTMLElement>('#exam-question')?.focus());
  };
  const restart = () => {
    if (legacyFinal && !savedAttempt?.submitted &&
      !window.confirm('Começar a prova de 20 questões e substituir a tentativa anterior em andamento?')) return;
    setIndex(0);
    setConfirming(false);
    setFilter(false);
    setShowPreviousFinal(false);
    start();
  };
  const confirmSubmission = () => {
    focusResult.current = true;
    setConfirming(false);
    setIndex(0);
    submit();
  };
  if (!attempt) return <section className="exam-intro">
    <span className="status-pill dark">Econometria II · Avaliação</span>
    <h1>{title}</h1>
    <p>{config.description} As resoluções ficam disponíveis após a entrega.</p>
    <div className="exam-rules">
      <div><strong>{format(rule.pointsPerCorrect)}</strong><span>por acerto</span></div>
      {rule.cancelOnWrongPair
        ? <div><strong>2 erros</strong><span>anulam 1 acerto</span></div>
        : <div><strong>0,00</strong><span>por erro</span></div>}
      <div><strong>0,00</strong><span>em branco</span></div>
    </div>
    {rule.cancelOnWrongPair && <p>Cada par de erros desconta {format(rule.pointsPerCorrect)} ponto. Um erro sem par e as questões em branco valem zero. A nota mínima é zero.</p>}
    <p>A nota máxima é {maxScore}. Você pode deixar questões em branco. Seu cartão é salvo neste navegador.</p>
    <button className="button" disabled={!ready} onClick={restart}>Iniciar prova</button>
    {showNewFinal && <p>
      <button className="text-action" onClick={() => setShowPreviousFinal(true)}>
        {savedAttempt?.submitted ? 'Ver' : 'Retomar'} tentativa anterior de {savedQuestions.length} questões
      </button>
    </p>}
  </section>;
  const q = questions[index];
  const choice = attempt.answers[index];
  const multipleChoice = Array.isArray(choice) ? choice : [];
  return <div className="exam-room">
    <header className="exam-header">
      <div><p>Econometria II · Avaliação</p><h1>{title}</h1></div>
      <span className="status-pill">{attempt.submitted ? 'Prova corrigida' : 'Prova em andamento'}</span>
    </header>
    {legacyFinal && <p className="exam-legacy">
      Esta tentativa anterior tem {questions.length} questões e vale {format(rule.pointsPerCorrect)} por acerto.{' '}
      {!submitted && <button className="text-action" onClick={restart}>Iniciar prova de 20 questões</button>}
    </p>}
    {submitted && <>
      <section className="exam-result" aria-labelledby="exam-result-title">
        <div className="exam-result-heading">
          <h2 id="exam-result-title" tabIndex={-1}>
            Nota do simulado{' '}
            <span className="exam-score">{format(result.score)} <small>de {maxScore}</small></span>
          </h2>
          <div className="exam-result-actions">
            <button className="button" onClick={() => jumpTo('exam-question')}>Ver gabarito</button>
            <button className="button secondary" onClick={restart}>{rule.cancelOnWrongPair ? 'Gerar nova prova' : 'Refazer prova'}</button>
          </div>
        </div>
        <dl className="exam-result-metrics">
          <div><dt>Acertos</dt><dd>{result.right}</dd></div>
          <div><dt>Erros</dt><dd>{result.wrongQuestions.length}</dd></div>
          <div><dt>Em branco</dt><dd>{result.blank}</dd></div>
        </dl>
        {rule.cancelOnWrongPair && <p>
          {format(result.right * rule.pointsPerCorrect)} em acertos − {format(result.annulled * rule.pointsPerCorrect)} de desconto = {format(result.score)}.
          {result.wrongQuestions.length % 2 === 1 && ' O erro sem par não descontou ponto.'}
        </p>}
      </section>
      {result.wrongQuestions.length > 0 && <ExamReview questions={questions} wrongQuestions={result.wrongQuestions} />}
    </>}
    <div className="exam-layout">
      <article className="question-card exam-question" id="exam-question" tabIndex={-1}>
        <p className="question-meta">Questão {index + 1} de {questions.length}<span>{format(rule.pointsPerCorrect)} ponto</span></p>
        <h2><StudyText text={q.pergunta} /></h2>
        {q.figure && <Figure id={q.figure} exam />}
        {q.output && <ExamOutput output={q.output} />}
        {q.response?.kind === 'code' ? <label className="exam-code-answer">
          Código do modelo
          <input type="text" autoComplete="off" maxLength={24} disabled={submitted}
            value={typeof choice === 'string' ? choice : ''} onChange={event => {
              update(index, event.target.value.trim() ? event.target.value : undefined);
            }} />
        </label> : <Options question={q} choice={choice} checked={submitted} order={attempt.order[index]} name="exam-choice" onChoose={option => {
          if (q.response?.kind !== 'multiple') return update(index, option);
          const next = multipleChoice.includes(option) ? multipleChoice.filter(value => value !== option) : [...multipleChoice, option];
          update(index, next.length ? next : undefined);
        }} />}
        {!attempt.submitted && (rule.cancelOnWrongPair || attempt.answers[index] !== undefined) && <button className="text-action" onClick={() => {
          update(index);
          if (!rule.cancelOnWrongPair) return;
          if (index < questions.length - 1) select(index + 1);
          else setConfirming(true);
        }}>Deixar em branco</button>}
        {attempt.submitted && <div className="answer-feedback" role="status">
          <strong>{choice === undefined ? 'Em branco' : isCorrect(q, choice) ? 'Você acertou' : 'Resposta incorreta'}</strong>
          {q.response?.kind === 'code' && <p>Resposta esperada: <strong>{q.response.correct}</strong></p>}
          <p><StudyText text={q.explicacao} /></p><small>{q.fonte}</small>
          <p><button className="text-action" onClick={() => openLesson(q.lesson)}>Revisar {titles.get(q.lesson)}</button></p>
        </div>}
        <div className="question-nav">
          <button className="button secondary" disabled={index === 0} onClick={() => select(index - 1)}>Anterior</button>
          {index < questions.length - 1 ? <button className="button" onClick={() => select(index + 1)}>Próxima questão</button> :
            !attempt.submitted && <button className="button" onClick={() => setConfirming(true)}>Entregar prova</button>}
        </div>
      </article>
      <aside className="answer-sheet" aria-label="Cartão de respostas">
        <h2>Cartão de respostas</h2>
        <p>{questions.length - result.blank} de {questions.length} respondidas</p>
        {attempt.submitted && <label className="review-filter"><input type="checkbox" checked={filter} onChange={e => setFilter(e.target.checked)} /> Apenas erros e brancas</label>}
        <div className="answer-grid">{questions.map((question, i) => {
          const choice = attempt.answers[i];
          const correct = isCorrect(question, choice);
          const status = choice === undefined ? 'Em branco' : !attempt.submitted ? 'Respondida' : correct ? 'Correta' : 'Incorreta';
          if (filter && attempt.submitted && correct) return null;
          return <button key={question.id} type="button" aria-label={`Questão ${i + 1}. ${status}`} aria-current={i === index ? 'step' : undefined} className={choice === undefined ? '' : !attempt.submitted ? 'filled' : correct ? 'correct' : 'incorrect'} onClick={() => select(i)}>{i + 1}</button>;
        })}</div>
        {!attempt.submitted && <button className="button wide" onClick={() => setConfirming(true)}>Entregar prova</button>}
      </aside>
    </div>
    {!attempt.submitted && confirming && <div className="exam-confirm" role="region" aria-label="Confirmar entrega">
      <strong>Entregar o simulado?</strong><p>{result.blank ? `${result.blank} questão(ões) em branco. Elas valem zero.` : 'Todas as questões estão respondidas.'} O cartão será fechado e o gabarito ficará disponível.</p>
      <button className="button secondary" onClick={() => setConfirming(false)}>Voltar às questões</button>
      <button className="button" onClick={confirmSubmission}>Confirmar entrega</button>
    </div>}
  </div>;
}

function LessonPage({ lesson, progress, complete, save, openLesson }: {
  lesson: Lesson; progress: Progress; complete: () => void; save: SavePractice; openLesson: (id: string) => void;
}) {
  const next = lessons[lessons.findIndex(item => item.id === lesson.id) + 1];
  const currentBlock = blocks.find(block => block.ids.includes(lesson.id));
  const practice = practiceFor(lesson.id);
  const items = practice.filter(question => !isCalculationPractice(question));
  const optional = practice.filter(isCalculationPractice);
  const theorySections = showReferenceMaterials
    ? lesson.secoes
    : lesson.secoes.filter(section => !isReferenceSection(section.titulo));
  const corrected = items.filter(q => progress.practice[q.id]?.checked).length;
  const correct = items.filter(q => progress.practice[q.id]?.checked && progress.practice[q.id]?.choice === q.correta).length;
  return <div className="lesson-layout">
    <aside className="lesson-sidebar">
      <h2>Trilha de estudo</h2>
      {blocks.map((block, i) => <details key={block.title} open={block === currentBlock}>
        <summary>{i + 1}. {block.title}</summary>
        {block.ids.map(id => <a key={id} href={'#aula-' + id} aria-current={id === lesson.id ? 'page' : undefined}>{titles.get(id)}{progress.completed.includes(id) && <span aria-label="Concluída">✓</span>}</a>)}
      </details>)}
    </aside>
    <article className="lesson-view">
      <header className="lesson-header">
        <p>{currentBlock?.title} · {lesson.tempo} min</p><h1>{lesson.titulo}</h1>
        <label className="lesson-picker">Trocar de aula
          <select value={lesson.id} onChange={event => openLesson(event.target.value)}>
            {blocks.map(block => <optgroup key={block.title} label={block.title}>
              {block.ids.map(id => <option value={id} key={id}>{titles.get(id)}</option>)}
            </optgroup>)}
          </select>
        </label>
      </header>
      <nav className="lesson-links" aria-label="Navegar nesta aula">
        <button onClick={() => jumpTo('lesson-review')}>Conceitos e caso</button>
        <button onClick={() => jumpTo('lesson-example')}>Gráfico</button>
        <button onClick={() => jumpTo('lesson-practice')}>Questões</button>
        <button onClick={() => jumpTo('lesson-theory')}>Consulta técnica</button>
      </nav>
      <div className="lesson-body lesson-flow">
        <ConceptReview review={lesson.revisao} />
        <section className="lesson-part" aria-labelledby="lesson-example">
          <h2 id="lesson-example" tabIndex={-1}>Leia o gráfico</h2>
          <Figure id={lesson.id} />
        </section>
        <section className="lesson-part inline-practice" aria-labelledby="lesson-practice">
          <div className="section-heading">
            <div><h2 id="lesson-practice" tabIndex={-1}>Questões conceituais</h2><p>Use o caso, o gráfico e as ideias da aula para escolher a melhor alternativa.</p></div>
            <span className="status-pill">{corrected}/{items.length} corrigidas · {correct} {correct === 1 ? 'acerto' : 'acertos'}</span>
          </div>
          {items.map((q, i) => <PracticeQuestion key={q.id} question={q} index={i} total={items.length} state={progress.practice[q.id]} save={save} />)}
        </section>
        <section className="lesson-part" aria-labelledby="lesson-theory">
          <h2 id="lesson-theory" tabIndex={-1}>Consulta técnica</h2>
          <details className="technical-details">
            <summary>Teoria detalhada, fórmulas e exemplos resolvidos</summary>
            <div className="technical-content theory-body">
              <WorkedExample id={lesson.id} />
              <nav className="theory-index" aria-label="Índice da teoria">
                <ol>{theorySections.map((section, i) => <li key={i}><button className="text-action" onClick={() => jumpTo('theory-' + i)}>{section.titulo}</button></li>)}</ol>
              </nav>
              {theorySections.map((section, i) =>
                <TheoryChapter key={section.titulo} lessonId={lesson.id} section={section} index={i} />)}
              {showReferenceMaterials && lesson.id === 'sarima' && <details className="real-exam"><summary>Ver correlogramas na prova antiga</summary>
                <p>Compare as barras em 12, 24 e 36 e procure evidência sazonal antes de fixar as ordens do modelo.</p>
                <img src="/materiais/3va-correlogramas.jpg" alt="Trecho da 3ª VA com série mensal de exportações, FAC e FACP" />
              </details>}
            </div>
          </details>
          {optional.length > 0 && <details className="technical-details">
            <summary>Exercícios opcionais de cálculo e álgebra ({optional.length})</summary>
            <div className="technical-content">
              {optional.map((q, i) => <PracticeQuestion key={q.id} question={q} index={i} total={optional.length} state={progress.practice[q.id]} save={save} />)}
            </div>
          </details>}
        </section>
        <div className="lesson-next"><label><input type="checkbox" checked={progress.completed.includes(lesson.id)} onChange={complete} /> Marcar aula como concluída</label>
          {next && <button className="button secondary" onClick={() => openLesson(next.id)}>Próxima aula</button>}
        </div>
      </div>
    </article>
  </div>;
}

const resources = [
  ['Extrapolação', 'Int_extsimples.pdf'], ['Variáveis binárias', 'binarias_2026.pdf'],
  ['Alisamento e decomposição', 'alis_dec_2026.pdf'], ['Ajuste sazonal do IBGE', 'ajuste_saz_ibge.pdf'],
  ['Suavização exponencial', 'sel_2026.pdf'], ['Processos estocásticos', 'Proc_estoc_2026.pdf'],
  ['Raiz unitária', 'T_RU_2026_2.pdf'], ['Box–Jenkins', 'BJR_2026.pdf'],
  ['Estimação', 'Estimativa_2025.pdf'], ['Diagnósticos', 'PE_Diag_2026.pdf'],
  ['Extrapolação no R', 'Ext_simples_2026_R.pdf'], ['Alisamento no R', 'alis_dec_2026_R.pdf'],
  ['Roteiro de decomposição', 'script_Decomp_1_25.pdf'], ['Suavização no R', 'SEL_2026_R.pdf'],
  ['Processos no R', 'PE_int_R.pdf'], ['Apresentação de diagnósticos', 'Diagnosticos_2026.pptx'],
  ['1ª VA resolvida', '1VA_27_04_2026_resp.pdf'], ['2ª VA, frente', '2v.a.jpeg'],
  ['2ª VA, verso', '2v.a (2).jpeg'], ['3ª VA antiga', '3 v.a.jpeg'],
];
const routeFromHash = () => window.location.hash.slice(1) === 'final' ? exams.final.route : window.location.hash.slice(1);
const go = (page: string) => { window.location.hash = page; };

export default function StudyApp() {
  const [progress, setProgress] = useState<Progress>(empty);
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setProgress(readProgress(JSON.parse(saved)));
    } catch { setNotice('Não foi possível ler o progresso salvo.'); }
    function sync() {
      const active = routeFromHash();
      if (active === exams.exam.route) {
        window.location.replace(review3VA.href);
        return;
      }
      setRoute(active);
    }
    sync();
    window.addEventListener('hashchange', sync);
    setReady(true);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        ...progress, examVersion: exams.exam.version, finalVersion: exams.final.version,
      }));
    }
    catch { setNotice('Não foi possível salvar o progresso neste navegador.'); }
  }, [progress, ready]);
  useEffect(() => { if (ready) window.scrollTo(0, 0); }, [route, ready]);

  const lesson = lessons.find(item => route === 'aula-' + item.id);
  const mode = (Object.keys(exams) as ExamMode[]).find(mode => exams[mode].route === route);
  const next = lessons.find(item => !progress.completed.includes(item.id)) ?? lessons[0];
  const openLesson = (id: string) => go('aula-' + id);
  function start(mode: ExamMode) {
    const previous = progress[mode] ? questionsFor(mode, progress[mode]).map(question => question.id) : [];
    const draw = mode === 'final' ? drawFinal(finalPracticeGroups, progress.finalUsedIds ?? [], previous) : undefined;
    const questions = draw?.questions ?? exams.exam.questions;
    const order = questions.map(shuffleOptions);
    const questionIds = mode === 'final' ? questions.map(question => question.id) : undefined;
    setProgress(state => ({ ...state, [mode]: { order, answers: {}, submitted: false, questionIds },
      finalUsedIds: draw?.usedIds ?? state.finalUsedIds }));
  }
  function update(mode: ExamMode, index: number, choice?: ExamAnswer) {
    setProgress(state => {
      const attempt = state[mode];
      if (!attempt || attempt.submitted) return state;
      const answers = { ...attempt.answers };
      if (choice === undefined) delete answers[index]; else answers[index] = choice;
      return { ...state, [mode]: { ...attempt, answers } };
    });
  }
  function submit(mode: ExamMode) {
    const date = new Date().toLocaleString('pt-BR');
    setProgress(state => {
      const attempt = state[mode];
      if (!attempt || attempt.submitted) return state;
      const questions = questionsFor(mode, attempt);
      const rule = examRule(exams[mode], questions);
      const { score } = scoreAttempt(questions, attempt.answers, rule);
      const scoring = rule.cancelOnWrongPair ? 'pares-de-erros' : 'acertos';
      const entry: Progress['history'][number] = { date, score, exam: true, scoring, mode };
      return { ...state, [mode]: { ...attempt, submitted: true }, history: [entry, ...state.history].slice(0, 30) };
    });
  }
  function save(id: string, answer?: Progress['practice'][string]) {
    setProgress(state => {
      const practice = { ...state.practice };
      if (answer) practice[id] = answer; else delete practice[id];
      return { ...state, practice };
    });
  }
  function toggle() {
    if (!lesson) return;
    setProgress(state => ({ ...state, completed: state.completed.includes(lesson.id) ? state.completed.filter(id => id !== lesson.id) : [...state.completed, lesson.id] }));
  }
  let content: ReactNode;
  if (mode) content = <Exam key={mode} config={exams[mode]} questions={questionsFor(mode, progress[mode])} attempt={progress[mode]} ready={ready}
    start={() => start(mode)} update={(index, choice) => update(mode, index, choice)}
    submit={() => submit(mode)} openLesson={openLesson} />;
  else if (lesson) content = <LessonPage key={lesson.id} lesson={lesson} progress={progress} complete={toggle} save={save} openLesson={openLesson} />;
  else if (showReferenceMaterials && route === 'materiais') content = <section className="directory">
    <h1>Materiais da disciplina</h1><p>Slides, roteiros e avaliações para consultar junto das aulas.</p>
    <div className="resources">{resources.map(([label, path]) => <a key={path} href={'/materiais/' + encodeURIComponent(path)} target="_blank" rel="noreferrer">{label}<span>{path.split('.').at(-1)?.toUpperCase()}</span></a>)}</div>
  </section>;
  else return <HomePlan completed={progress.completed} next={next} ready={ready} notice={notice} showReferenceMaterials={showReferenceMaterials} />;

  return <div className={mode ? 'study-app exam-mode' : 'study-app'}>
    <header className="site-top"><div className="site-top-inner">
      <a className="brand" href="#">Econometria <span>II</span></a>
      <nav aria-label="Navegação principal">
        <a href="#" aria-current={!route || lesson ? 'page' : undefined}>Trilha</a>
        {showReferenceMaterials && <a href="#materiais" aria-current={route === 'materiais' ? 'page' : undefined}>Materiais</a>}
        <a href={review3VA.href} className="exam-link">{review3VA.title}</a>
        <a href={'#' + exams.final.route} className="exam-link" aria-current={mode === 'final' ? 'page' : undefined}>{exams.final.title}</a>
      </nav>
    </div></header>
    <main className="study-main">{notice && <p role="status">{notice}</p>}{content}</main>
  </div>;
}
