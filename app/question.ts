export type Question = {
  id: string;
  lesson: string;
  tema: string;
  pergunta: string;
  alternativas: string[];
  correta: number;
  explicacao: string;
  fonte: string;
  figure?: string;
  output?: { title: string; headers: string[]; rows: string[][] };
  response?: { kind: 'multiple'; correct: number[] } | { kind: 'code'; correct: string };
};

export function question(
  id: string, lesson: string, tema: string, pergunta: string,
  answer: string, distractors: readonly string[], explicacao: string,
  fonte: string, figure?: string,
): Question {
  const correta = Array.from(id).reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % (distractors.length + 1);
  const alternativas = [...distractors];
  alternativas.splice(correta, 0, answer);
  return { id, lesson, tema, pergunta, alternativas, correta, explicacao, fonte, figure };
}
