import type { Question } from './question';

type RotationGroup = { questions: readonly Question[] };

export function drawFinal(groups: readonly RotationGroup[], usedIds: readonly string[], previousIds: readonly string[]) {
  const used = new Set(usedIds);
  const previous = new Set(previousIds);
  const newCycle = groups.some(group => group.questions.every(question => used.has(question.id)));
  const questions = groups.map(group => {
    const available = group.questions.filter(question =>
      newCycle ? !previous.has(question.id) : !used.has(question.id));
    return available[Math.floor(Math.random() * available.length)];
  });
  for (let i = questions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [questions[i], questions[j]] = [questions[j], questions[i]];
  }
  return { questions, usedIds: [...(newCycle ? [] : used), ...questions.map(question => question.id)] };
}

export function restoreRotation(groups: readonly RotationGroup[], ids: readonly string[]): Question[] | undefined {
  if (!Array.isArray(ids) || ids.length !== groups.length) return;
  const byId = new Map(groups.flatMap((group, index) =>
    group.questions.map(question => [question.id, { question, index }] as const)));
  const usedGroups = new Set<number>();
  const questions: Question[] = [];
  for (const id of ids) {
    const match = byId.get(id);
    if (!match || usedGroups.has(match.index)) return;
    usedGroups.add(match.index);
    questions.push(match.question);
  }
  return questions;
}

export function restoreFinal(
  bank: readonly Question[], ids: readonly string[], original: readonly Question[],
): Question[] | undefined {
  if (!Array.isArray(ids) || ids.length !== original.length) return;
  const byId = new Map(bank.map(question => [question.id, question]));
  const requiredLessons = new Set(original.map(question => question.lesson));
  const questions: Question[] = [];
  for (const id of ids) {
    const question = byId.get(id);
    if (!question || !requiredLessons.delete(question.lesson)) return;
    questions.push(question);
  }
  return questions;
}
