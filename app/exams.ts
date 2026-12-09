import { examQuestions } from './exam-questions';
import { finalPracticeBankSize, finalPracticeGroups } from './final-practice-bank';

export const review3VA = {
  href: './revisao-3va.html',
  title: 'Revisão 3ª V.A.',
  questionCount: 20,
} as const;

export const exams = {
  exam: {
    route: 'simulado-3va',
    title: 'Simulado da 3ª VA',
    description: 'São 20 questões conceituais dos sete módulos, incluindo três de leitura de gráficos.',
    questions: examQuestions,
    version: 4,
    rule: { pointsPerCorrect: 0.5, cancelOnWrongPair: false },
  },
  final: {
    route: 'simulado-final',
    title: 'Simulado Final',
    description: `São ${finalPracticeGroups.length} questões sorteadas de um banco de ${finalPracticeBankSize}, inspirado na 3ª V.A. corrigida. A prova inclui gráficos, tabelas, verdadeiro ou falso, múltipla escolha e múltipla marcação. As questões só voltam a aparecer após o primeiro ciclo pelo banco inteiro.`,
    questions: finalPracticeGroups.map(group => group.questions[0]),
    version: 3,
    rule: { pointsPerCorrect: 0.5, cancelOnWrongPair: true },
  },
} as const;

export type ExamMode = keyof typeof exams;
export type ExamConfig = (typeof exams)[ExamMode];
