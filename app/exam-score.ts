import type { Question } from './question';

export type ScoringRule = { pointsPerCorrect: number; cancelOnWrongPair: boolean };
export type ExamAnswer = number | number[] | string;
type AnswerKey = Pick<Question, 'correta' | 'response'>;

export function isCorrect(question: AnswerKey, answer: ExamAnswer | undefined): boolean {
  const key = question.response;
  if (key?.kind === 'multiple') {
    return Array.isArray(answer) && new Set(answer).size === key.correct.length &&
      answer.length === key.correct.length && key.correct.every(index => answer.includes(index));
  }
  if (key?.kind === 'code') {
    return typeof answer === 'string' && answer.replace(/\s+/g, '').toLowerCase() === key.correct;
  }
  return answer === question.correta;
}

export function scoreAttempt(
  questions: readonly AnswerKey[],
  answers: Readonly<Partial<Record<number, ExamAnswer>>>,
  rule: ScoringRule,
) {
  let right = 0;
  const wrongQuestions: number[] = [];
  questions.forEach((question, index) => {
    const answer = answers[index];
    if (answer === undefined) return;
    if (isCorrect(question, answer)) right++;
    else wrongQuestions.push(index);
  });

  const wrong = wrongQuestions.length;
  const annulled = rule.cancelOnWrongPair ? Math.min(right, Math.floor(wrong / 2)) : 0;
  return {
    right,
    wrongQuestions,
    blank: questions.length - right - wrong,
    annulled,
    score: (right - annulled) * rule.pointsPerCorrect,
  };
}
