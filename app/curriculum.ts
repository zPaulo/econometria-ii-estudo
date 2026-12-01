import lessons from '../data/aulas.json';
import selectedPractice from '../data/treino-selecionado.json';
import { revisedPractice } from './revised-practice';
import type { Question } from './question';

export type { Question } from './question';
export type Lesson = (typeof lessons)[number];
export { lessons };
export { examQuestions } from './exam-questions';
export const titles = new Map(lessons.map(lesson => [lesson.id, lesson.titulo]));

export const blocks = [
  { title: 'Tendência e variáveis binárias', ids: ['fund-tendencia', 'fund-dummies'] },
  { title: 'Decomposição e sazonalidade', ids: ['fund-decomposicao'] },
  { title: 'Suavização exponencial', ids: ['fund-simples-holt', 'fund-winters-ets'] },
  { title: 'Processos e raiz unitária', ids: ['processos-estocasticos', 'raiz-unitaria'] },
  { title: 'Identificação de modelos', ids: ['ar-ma', 'arma-arima', 'sarima'] },
  { title: 'Estimação e diagnóstico', ids: ['box-jenkins', 'diagnosticos-parametros', 'diagnosticos-residuos'] },
  { title: 'Previsão e modelos multivariados', ids: ['previsao-avaliacao', 'cointegracao', 'causalidade-granger'] },
];


const practiceOrder = {
  "fund-tendencia": [
    "treino-grafico-reta-conceitual",
    "prep-trend-calendar",
    "nova-a-003",
    "nova-a-004"
  ],
  "fund-dummies": [
    "prep-dummy-colinear",
    "nova-a-006",
    "nova-a-007",
    "comp-032"
  ],
  "fund-decomposicao": [
    "prep-decomp-window",
    "prep-decomp-levels",
    "prep-dec-centering-concept",
    "comp-021"
  ],
  "fund-simples-holt": [
    "prep-ses-origin",
    "prep-holt-state-concept",
    "prep-holt-recursion",
    "prep-damping-concept"
  ],
  "fund-winters-ets": [
    "prep-winters-amplitude",
    "nova-a-025",
    "nova-a-024",
    "nova-a-026"
  ],
  "processos-estocasticos": [
    "prep-wn-covariance",
    "prep-proc-var",
    "nova-a-029",
    "nova-a-040"
  ],
  "raiz-unitaria": [
    "prep-adf-critical",
    "extra-007",
    "comp-029",
    "nova-b-021"
  ],
  "ar-ma": [
    "prep-ar-correlogram-concept",
    "extra-009",
    "nova-b-001",
    "prep-ma-roots-interp"
  ],
  "arma-arima": [
    "prep-arma-mixed-concept",
    "prep-arima-scale-interpret",
    "prep-arma-common-factor-interpret",
    "extra-035"
  ],
  "sarima": [
    "treino-grafico-saz",
    "prep-sarima-seasonal-transform",
    "nova-b-014",
    "comp-024"
  ],
  "box-jenkins": [
    "prep-css-residual",
    "extra-016",
    "prep-est-method",
    "nova-b-033"
  ],
  "diagnosticos-parametros": [
    "prep-z-negative",
    "prep-criteria-diverge",
    "prep-comparable-criteria",
    "prep-stability-null"
  ],
  "diagnosticos-residuos": [
    "treino-grafico-res",
    "prep-residue-tests",
    "comp-016",
    "nova-c-005"
  ],
  "previsao-avaliacao": [
    "prep-forecast-origin",
    "prep-theil-comparison",
    "comp-019",
    "nova-c-011"
  ],
  "cointegracao": [
    "comp-002",
    "comp-004",
    "prep-johansen-rank-interpret",
    "nova-c-021"
  ],
  "causalidade-granger": [
    "va2-foto-011",
    "comp-010",
    "comp-011",
    "nova-c-029"
  ]
} satisfies Record<string, string[]>;
const practiceById = new Map<string, Question>(
  [...selectedPractice, ...revisedPractice].map(question => [question.id, question]),
);

export function practiceFor(lessonId: string) {
  return (practiceOrder[lessonId as keyof typeof practiceOrder] ?? []).map(id => {
    const question = practiceById.get(id);
    if (!question || question.lesson !== lessonId) throw new Error('Questão sem vínculo com a aula: ' + id);
    return question;
  });
}

// These items deepen the method with arithmetic or algebra. The main review uses the remaining items.
const calculationPractice = new Set([
  'prep-trend-calendar', 'nova-a-003', 'nova-a-006', 'nova-a-007',
  'prep-decomp-window', 'prep-decomp-levels', 'prep-ses-origin', 'prep-holt-recursion',
  'prep-winters-amplitude', 'nova-a-026', 'prep-proc-var', 'nova-a-040',
  'nova-b-021', 'extra-009', 'nova-b-001', 'extra-035',
  'nova-b-014', 'comp-024', 'prep-css-residual', 'prep-z-negative',
  'prep-criteria-diverge', 'comp-016', 'nova-c-005', 'prep-theil-comparison',
  'comp-019', 'comp-004', 'nova-c-021',
]);

export function isCalculationPractice(question: Question) {
  return calculationPractice.has(question.id);
}

export function shuffleOptions(question: Question): number[] {
  const order = question.alternativas.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
