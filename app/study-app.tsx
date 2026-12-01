'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { blocks, examQuestions, isCalculationPractice, lessons, practiceFor, shuffleOptions, titles } from './curriculum';
import type { Lesson, Question } from './curriculum';
import { Figure, WorkedExample } from './study-figures';
import { HomePlan } from './home-plan';
import { StudyText } from './study-math';
import { isReferenceSection, TheoryChapter } from './theory-notes';
import { ConceptReview } from './concept-review';

type Attempt = { order: number[][]; answers: Record<number, number>; submitted: boolean };
type Result = { right: number; wrongQuestions: number[]; blank: number; score: number };
type Progress = {
  completed: string[];
  notes: string;
  history: { date: string; score: number; exam?: boolean; scoring?: 'acertos' }[];
  practice: Record<string, { choice: number; checked: boolean }>;
  exam?: Attempt;
};
const empty: Progress = { completed: [], notes: '', history: [], practice: {} };
const storageKey = 'econometria-site-v1';
const format = (value: number) => value.toFixed(2).replace('.', ',');
// A revised question set requires a new answer sheet.
const examVersion = 4;
const pointsPerCorrect = 0.5;
const maxScore = examQuestions.length * pointsPerCorrect;
const showReferenceMaterials = process.env.NEXT_PUBLIC_SHOW_REFERENCE_MATERIALS === 'true';

function readProgress(raw: unknown): Progress {
  if (!raw || typeof raw !== 'object') throw new Error('Backup inválido');
  const value = raw as Partial<Progress> & { examVersion?: number };
  if (!Array.isArray(value.completed) || typeof value.notes !== 'string' || !Array.isArray(value.history)) throw new Error('Backup inválido');
  const attempt = value.exam;
  const validExam = value.examVersion === examVersion && attempt &&
    Array.isArray(attempt.order) && attempt.order.length === examQuestions.length &&
    attempt.order.every(row => Array.isArray(row) && row.length === 4 && new Set(row).size === 4 && row.every(i => Number.isInteger(i) && i >= 0 && i < 4)) &&
    attempt.answers && typeof attempt.answers === 'object' && typeof attempt.submitted === 'boolean';
  const answers = validExam ? Object.fromEntries(Object.entries(attempt.answers).filter(([i, j]) =>
    Number.isInteger(+i) && +i >= 0 && +i < examQuestions.length && Number.isInteger(j) && j >= 0 && j < 4)) : {};
  const history = value.history.filter(item => typeof item?.date === 'string' && Number.isFinite(item.score)).slice(0, 30);
  return {
    completed: [...new Set(value.completed.filter(id => titles.has(id)))],
    notes: value.notes,
    history,
    practice: value.practice && typeof value.practice === 'object' && !Array.isArray(value.practice) ? value.practice : {},
    exam: validExam ? { ...attempt, answers } : undefined,
  };
}

function scoreAttempt(answers: Attempt['answers']): Result {
  let right = 0;
  const wrongQuestions: number[] = [];
  examQuestions.forEach((q, index) => {
    if (answers[index] === q.correta) right++;
    else if (answers[index] !== undefined) wrongQuestions.push(index);
  });
  return {
    right,
    wrongQuestions,
    blank: examQuestions.length - right - wrongQuestions.length,
    score: right * pointsPerCorrect,
  };
}

function Options({ question, choice, onChoose, checked, order = [0, 1, 2, 3], name }: {
  question: Question; choice?: number; onChoose: (index: number) => void; checked: boolean; order?: number[]; name: string;
}) {
  return <fieldset className="answer-options" aria-label="Alternativas">
    {order.map((index, position) => {
      const picked = index === choice;
      const status = checked && index === question.correta ? 'correct' : checked && picked ? 'incorrect' : picked ? 'selected' : '';
      return <label key={index} className={status}>
        <input type="radio" name={name} checked={picked} disabled={checked} onChange={() => onChoose(index)} />
        <span className="choice-letter" aria-hidden>{String.fromCharCode(65 + position)}</span>
        <span><StudyText text={question.alternativas[index]} /></span>
        {status === 'correct' && <strong className="option-status">Correta</strong>}
        {status === 'incorrect' && <strong className="option-status">Sua resposta</strong>}
      </label>;
    })}
  </fieldset>;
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

function ExamReview({ wrongQuestions }: { wrongQuestions: number[] }) {
  const byLesson = new Map<string, number[]>();
  for (const index of wrongQuestions) {
    const { lesson } = examQuestions[index];
    const questions = byLesson.get(lesson) ?? [];
    questions.push(index);
    byLesson.set(lesson, questions);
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
            {examQuestions[index].tema}
          </li>)}
        </ul>
      </li>)}
    </ul>
  </section>;
}

function Exam({ attempt, ready, start, update, submit, openLesson }: {
  attempt?: Attempt; ready: boolean; start: () => void; update: (index: number, choice?: number) => void;
  submit: () => void; openLesson: (id: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [filter, setFilter] = useState(false);
  const focusResult = useRef(false);
  const submitted = attempt?.submitted === true;
  const result = scoreAttempt(attempt?.answers ?? {});

  useEffect(() => {
    if (!submitted || !focusResult.current) return;
    focusResult.current = false;
    jumpTo('exam-result-title');
  }, [submitted]);

  const select = (position: number) => {
    setIndex(position);
    requestAnimationFrame(() => document.querySelector<HTMLElement>('#exam-question')?.focus());
  };
  const restart = () => { setIndex(0); setConfirming(false); setFilter(false); start(); };
  const confirmSubmission = () => {
    focusResult.current = true;
    setConfirming(false);
    setIndex(0);
    submit();
  };
  if (!attempt) return <section className="exam-intro">
    <span className="status-pill dark">Econometria II · Avaliação</span>
    <h1>Simulado da 3ª VA</h1>
    <p>São 20 questões conceituais dos sete módulos, incluindo três de leitura de gráficos. O foco é interpretar modelos e testes e escolher procedimentos. As resoluções ficam disponíveis após a entrega.</p>
    <div className="exam-rules">
      <div><strong>{format(pointsPerCorrect)}</strong><span>por acerto</span></div><div><strong>0,00</strong><span>por erro</span></div><div><strong>0,00</strong><span>em branco</span></div>
    </div>
    <p>A nota é a soma dos acertos e pode chegar a {maxScore} pontos. Seu cartão é salvo neste navegador e o gabarito é liberado ao entregar.</p>
    <button className="button" disabled={!ready} onClick={restart}>Iniciar prova</button>
  </section>;
  const q = examQuestions[index];
  return <div className="exam-room">
    <header className="exam-header">
      <div><p>Econometria II · Avaliação</p><h1>Simulado da 3ª VA</h1></div>
      <span className="status-pill">{attempt.submitted ? 'Prova corrigida' : 'Prova em andamento'}</span>
    </header>
    {submitted && <>
      <section className="exam-result" aria-labelledby="exam-result-title">
        <div className="exam-result-heading">
          <h2 id="exam-result-title" tabIndex={-1}>
            Nota do simulado{' '}
            <span className="exam-score">{format(result.score)} <small>de {maxScore}</small></span>
          </h2>
          <div className="exam-result-actions">
            <button className="button" onClick={() => jumpTo('exam-question')}>Ver gabarito</button>
            <button className="button secondary" onClick={restart}>Refazer prova</button>
          </div>
        </div>
        <dl className="exam-result-metrics">
          <div><dt>Acertos</dt><dd>{result.right}</dd></div>
          <div><dt>Erros</dt><dd>{result.wrongQuestions.length}</dd></div>
          <div><dt>Em branco</dt><dd>{result.blank}</dd></div>
        </dl>
      </section>
      {result.wrongQuestions.length > 0 && <ExamReview wrongQuestions={result.wrongQuestions} />}
    </>}
    <div className="exam-layout">
      <article className="question-card exam-question" id="exam-question" tabIndex={-1}>
        <p className="question-meta">Questão {index + 1} de {examQuestions.length}<span>{format(pointsPerCorrect)} ponto</span></p>
        <h2><StudyText text={q.pergunta} /></h2>
        {q.figure && <Figure id={q.figure} exam />}
        <Options question={q} choice={attempt.answers[index]} checked={attempt.submitted} order={attempt.order[index]} name="exam-choice" onChoose={choice => update(index, choice)} />
        {!attempt.submitted && attempt.answers[index] !== undefined && <button className="text-action" onClick={() => update(index)}>Deixar em branco</button>}
        {attempt.submitted && <div className="answer-feedback" role="status">
          <strong>{attempt.answers[index] === undefined ? 'Em branco' : attempt.answers[index] === q.correta ? 'Você acertou' : 'Resposta incorreta'}</strong>
          <p><StudyText text={q.explicacao} /></p><small>{q.fonte}</small>
          <p><button className="text-action" onClick={() => openLesson(q.lesson)}>Revisar {titles.get(q.lesson)}</button></p>
        </div>}
        <div className="question-nav">
          <button className="button secondary" disabled={index === 0} onClick={() => select(index - 1)}>Anterior</button>
          {index < examQuestions.length - 1 ? <button className="button" onClick={() => select(index + 1)}>Próxima questão</button> :
            !attempt.submitted && <button className="button" onClick={() => setConfirming(true)}>Entregar prova</button>}
        </div>
      </article>
      <aside className="answer-sheet" aria-label="Cartão de respostas">
        <h2>Cartão de respostas</h2>
        <p>{examQuestions.length - result.blank} de {examQuestions.length} respondidas</p>
        {attempt.submitted && <label className="review-filter"><input type="checkbox" checked={filter} onChange={e => setFilter(e.target.checked)} /> Apenas erros e brancas</label>}
        <div className="answer-grid">{examQuestions.map((question, i) => {
          const choice = attempt.answers[i];
          const status = choice === undefined ? 'Em branco' : !attempt.submitted ? 'Respondida' : choice === question.correta ? 'Correta' : 'Incorreta';
          if (filter && attempt.submitted && choice === question.correta) return null;
          return <button key={question.id} type="button" aria-label={`Questão ${i + 1}. ${status}`} aria-current={i === index ? 'step' : undefined} className={choice === undefined ? '' : !attempt.submitted ? 'filled' : choice === question.correta ? 'correct' : 'incorrect'} onClick={() => select(i)}>{i + 1}</button>;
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
const routeFromHash = () => window.location.hash.slice(1) === 'final' ? 'simulado-3va' : window.location.hash.slice(1);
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
    function sync() { setRoute(routeFromHash()); }
    sync();
    window.addEventListener('hashchange', sync);
    setReady(true);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, JSON.stringify({ ...progress, examVersion })); }
    catch { setNotice('Não foi possível salvar o progresso neste navegador.'); }
  }, [progress, ready]);
  useEffect(() => { if (ready) window.scrollTo(0, 0); }, [route, ready]);

  const lesson = lessons.find(item => route === 'aula-' + item.id);
  const exam = route === 'simulado-3va';
  const next = lessons.find(item => !progress.completed.includes(item.id)) ?? lessons[0];
  const openLesson = (id: string) => go('aula-' + id);
  function start() {
    const order = examQuestions.map(shuffleOptions);
    setProgress(state => ({ ...state, exam: { order, answers: {}, submitted: false } }));
  }
  function update(index: number, choice?: number) {
    setProgress(state => {
      if (!state.exam || state.exam.submitted) return state;
      const answers = { ...state.exam.answers };
      if (choice === undefined) delete answers[index]; else answers[index] = choice;
      return { ...state, exam: { ...state.exam, answers } };
    });
  }
  function submit() {
    const date = new Date().toLocaleString('pt-BR');
    setProgress(state => {
      if (!state.exam || state.exam.submitted) return state;
      const { score } = scoreAttempt(state.exam.answers);
      const entry: Progress['history'][number] = { date, score, exam: true, scoring: 'acertos' };
      return { ...state, exam: { ...state.exam, submitted: true }, history: [entry, ...state.history].slice(0, 30) };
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
  if (exam) content = <Exam attempt={progress.exam} ready={ready} start={start} update={update} submit={submit} openLesson={openLesson} />;
  else if (lesson) content = <LessonPage key={lesson.id} lesson={lesson} progress={progress} complete={toggle} save={save} openLesson={openLesson} />;
  else if (showReferenceMaterials && route === 'materiais') content = <section className="directory">
    <h1>Materiais da disciplina</h1><p>Slides, roteiros e avaliações para consultar junto das aulas.</p>
    <div className="resources">{resources.map(([label, path]) => <a key={path} href={'/materiais/' + encodeURIComponent(path)} target="_blank" rel="noreferrer">{label}<span>{path.split('.').at(-1)?.toUpperCase()}</span></a>)}</div>
  </section>;
  else return <HomePlan completed={progress.completed} next={next} ready={ready} notice={notice} showReferenceMaterials={showReferenceMaterials} />;

  return <div className={exam ? 'study-app exam-mode' : 'study-app'}>
    <header className="site-top"><div className="site-top-inner">
      <a className="brand" href="#">Econometria <span>II</span></a>
      <nav aria-label="Navegação principal">
        <a href="#" aria-current={!route || lesson ? 'page' : undefined}>Trilha</a>
        {showReferenceMaterials && <a href="#materiais" aria-current={route === 'materiais' ? 'page' : undefined}>Materiais</a>}
        <a href="#simulado-3va" className="exam-link" aria-current={exam ? 'page' : undefined}>Simulado da 3ª VA</a>
      </nav>
    </div></header>
    <main className="study-main">{notice && <p role="status">{notice}</p>}{content}</main>
  </div>;
}
