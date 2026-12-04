import { blocks, lessons, titles } from './curriculum';
import type { Lesson } from './curriculum';
import { exams } from './exams';

export function HomePlan({ completed, next, ready, notice, showReferenceMaterials }: {
  completed: string[];
  next: Lesson;
  ready: boolean;
  notice: string;
  showReferenceMaterials: boolean;
}) {
  const progress = Math.round(completed.length / lessons.length * 100);
  const resume = completed.length ? 'Continuar estudando' : 'Começar a estudar';
  const lessonLink = '#aula-' + next.id;
  function showSchedule() {
    const heading = document.getElementById('home-schedule');
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start' });
  }
  return <>
    <header className="home-top">
      <div className="home-top-inner">
        <a className="home-brand" href="#" aria-label="Econometria II, início">
          <span aria-hidden>E<span>.</span></span>
          <span aria-hidden>Caderno<br/><strong>de econometria</strong></span>
        </a>
        <nav aria-label="Navegação principal">
          <button onClick={showSchedule}>Meu plano</button>
          {showReferenceMaterials && <a href="#materiais">Materiais</a>}
          <a href={'#' + exams.exam.route}>{exams.exam.title}</a>
          <a className="exam-link" href={'#' + exams.final.route}>{exams.final.title}</a>
        </nav>
      </div>
    </header>
    <div className="plan-app econ-home">
      <header className="plan-header">
        <div className="plan-header-inner">
          <div className="plan-topline"><span>UFRPE <i>·</i> Ciências Econômicas</span>{showReferenceMaterials && <a href="#materiais">Materiais da disciplina</a>}</div>
          <div className="plan-hero-grid">
            <div>
              <span className="plan-eyebrow">Preparação para as avaliações</span>
              <h1>Econometria II.<br/><em>Domine séries temporais.</em></h1>
              <p>Uma trilha de revisão conceitual com casos aplicados, leitura de gráficos e questões no estilo da prova.</p>
              <div className="plan-hero-actions">
                <a className="plan-primary" href={lessonLink}>{resume}</a>
                <button className="plan-hero-link" onClick={showSchedule}>Ver cronograma</button>
              </div>
            </div>
            <div className="plan-hero-mark" aria-hidden>
              <div className="plan-orbit"><div className="plan-orbit-inner">E<span>.</span></div></div>
            </div>
          </div>
          <div className="plan-meta"><span><b>14 h</b> de estudo</span><span><b>{lessons.length}</b> aulas</span><span><b>3ª VA</b> {exams.exam.questions.length} questões</span><span><b>Final</b> {exams.final.questions.length} questões</span></div>
        </div>
      </header>
      <main className="plan-main">
        <section className="plan-dashboard" aria-label="Seu plano em números">
          <div className="plan-stat plan-stat-wide">
            <div><span className="plan-kicker">Seu progresso</span><strong>{ready ? completed.length + ' de ' + lessons.length : '—'}</strong><small>aulas concluídas</small></div>
            <div className="plan-progress-side">
              <span>{ready ? progress + '%' : '—'}</span>
              <div className="plan-progress" role="progressbar" aria-label="Aulas concluídas" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><i style={{ width: progress + '%' }} /></div>
            </div>
          </div>
          <div className="plan-stat"><span className="plan-kicker">Cronograma</span><strong>14 h</strong><small>sete blocos de duas horas</small></div>
          <div className="plan-stat"><span className="plan-kicker">{exams.final.title}</span><strong>{exams.final.questions.length} questões</strong><small>com gabarito comentado</small></div>
        </section>
        {notice && <p className="plan-notice" role="status">{notice}</p>}
        <nav className="plan-nav home-shortcuts" aria-label="Atalhos do plano">
          <a href={lessonLink}>{resume}</a>
          <button onClick={showSchedule}>Cronograma</button>
          <a href={'#' + exams.exam.route}>{exams.exam.title}</a>
          <a href={'#' + exams.final.route}>{exams.final.title}</a>
        </nav>
        <section className="plan-first">
          <div className="plan-first-icon" aria-hidden>{String(lessons.indexOf(next) + 1).padStart(2, '0')}</div>
          <div className="plan-first-content">
            <span className="plan-eyebrow">{progress === 100 ? 'Revisão' : completed.length ? 'Próxima aula' : 'Primeira aula'}</span>
            <h2>{next.titulo}</h2>
            <p>{next.tempo} minutos de revisão, com caso aplicado, gráfico e questões conceituais.</p>
          </div>
          <a className="plan-read-link" href={lessonLink}>Abrir aula</a>
        </section>
        {showReferenceMaterials && <section className="plan-library">
          <div><h2>Materiais da disciplina</h2><p>Slides, roteiros e provas para consultar durante o estudo.</p></div>
          <a className="plan-primary" href="#materiais">Consultar materiais</a>
        </section>}
        <section className="plan-agenda" aria-labelledby="home-schedule">
          <div className="plan-section-head"><div><h2 id="home-schedule" tabIndex={-1}>Plano de 14 horas</h2><p>Sete blocos de duas horas para rever conceitos, interpretar exemplos e praticar.</p></div></div>
          <div className="plan-days">{blocks.map((block, index) => {
            const done = block.ids.filter(id => completed.includes(id)).length;
            return <details className="plan-day" key={block.title} open={block.ids.includes(next.id) || undefined}>
              <summary>
                <span className="plan-date"><small>Bloco</small><b>{index + 1}</b></span>
                <span className="plan-day-title"><strong>{block.title}</strong><small>{done} de {block.ids.length} aulas concluídas</small></span>
                <span className="plan-day-hours">2 horas</span>
                <span className="plan-expand" aria-hidden>⌄</span>
              </summary>
              <div className="plan-day-body">{block.ids.map(id => <a key={id} className="home-lesson-row" href={'#aula-' + id}>
                <span>{titles.get(id)}</span><strong>{completed.includes(id) ? 'Revisar' : 'Estudar'}</strong>
              </a>)}</div>
            </details>;
          })}</div>
        </section>
      </main>
    </div>
  </>;
}
