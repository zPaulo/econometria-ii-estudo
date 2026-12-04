export type ScoringRule = { pointsPerCorrect: number; cancelOnWrongPair: boolean };

export function scoreAttempt(
  questions: readonly { correta: number }[],
  answers: Readonly<Partial<Record<number, number>>>,
  rule: ScoringRule,
) {
  let right = 0;
  const wrongQuestions: number[] = [];
  questions.forEach((question, index) => {
    const answer = answers[index];
    if (answer === undefined) return;
    if (answer === question.correta) right++;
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
