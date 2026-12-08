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
    description: 'São 10 questões conceituais dos sete módulos, incluindo duas de leitura de gráficos. Cada nova prova sorteia questões diferentes das da tentativa anterior.',
    questions: finalQuestions,
    version: 1,
    rule: { pointsPerCorrect: 1, cancelOnWrongPair: true },
  },
} as const;

export type ExamMode = keyof typeof exams;
export type ExamConfig = (typeof exams)[ExamMode];
