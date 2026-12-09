import { examQuestions } from './exam-questions';
import { finalQuestions } from './final-questions';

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
    description: 'São 10 questões de um banco inédito de 40, inspirado na 3ª V.A. Cada prova combina 3 questões diretas, 4 aplicadas e 3 desafios. A rotação só repete questões após passar pelo banco inteiro.',
    questions: finalQuestions,
    version: 2,
    rule: { pointsPerCorrect: 1, cancelOnWrongPair: true },
  },
} as const;

export type ExamMode = keyof typeof exams;
export type ExamConfig = (typeof exams)[ExamMode];
