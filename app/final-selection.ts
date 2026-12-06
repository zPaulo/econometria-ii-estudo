import type { Question } from './question';

export function drawFinal(bank: readonly Question[], previousIds: readonly string[]): Question[] {
  const previous = new Set(previousIds);
  const byLesson = new Map<string, Question[]>();
  for (const question of bank) {
    if (previous.has(question.id)) continue;
    const pool = byLesson.get(question.lesson) ?? [];
    pool.push(question);
    byLesson.set(question.lesson, pool);
  }
  const questions = Array.from(byLesson.values(), pool => pool[Math.floor(Math.random() * pool.length)]);
  for (let i = questions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [questions[i], questions[j]] = [questions[j], questions[i]];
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
