import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scoreAttempt} from './app/exam-score.ts';
const q=JSON.parse(readFileSync('data/questoes.json','utf8'));
const lessons=JSON.parse(readFileSync('data/aulas.json','utf8'));
test('banco tem questões completas e gabaritos válidos',()=>{assert.ok(q.length>=300);assert.equal(new Set(q.map(x=>x.id)).size,q.length);for(const x of q){assert.equal(x.alternativas.length,4);assert.equal(new Set(x.alternativas).size,4);assert.ok(Number.isInteger(x.correta)&&x.correta>=0&&x.correta<4);assert.ok(x.pergunta&&x.explicacao&&x.fonte)}});
test('aulas têm identificadores únicos e conteúdo',()=>{assert.ok(lessons.length>0);assert.equal(new Set(lessons.map(x=>x.id)).size,lessons.length);for(const l of lessons){assert.ok(l.titulo&&l.tempo>0&&l.secoes.length);for(const s of l.secoes)assert.ok(s.titulo&&s.texto)}});

test('a Final desconta apenas pares completos de erros, sem contar questões em branco', () => {
  const questions = Array.from({ length: 10 }, () => ({ correta: 0 }));
  const rule = { pointsPerCorrect: 1, cancelOnWrongPair: true };
  for (const [wrong, score, annulled] of [[1, 5, 0], [2, 4, 1], [3, 4, 1], [4, 3, 2]]) {
    const answers = Object.fromEntries(Array.from({ length: 5 + wrong }, (_, i) => [i, i < 5 ? 0 : 1]));
    assert.deepEqual(scoreAttempt(questions, answers, rule), {
      right: 5, wrongQuestions: Array.from({ length: wrong }, (_, i) => i + 5), blank: 5 - wrong, annulled, score,
    });
  }
  assert.equal(scoreAttempt(questions, { 0: 1, 1: 1 }, rule).score, 0);
  assert.equal(scoreAttempt(questions, Object.fromEntries(questions.map((_, i) => [i, 0])), rule).score, 10);
});

test('a correção da 3ª VA continua somando 0,5 por acerto', () => {
  const questions = Array.from({ length: 20 }, () => ({ correta: 0 }));
  assert.deepEqual(scoreAttempt(questions, { 0: 0, 1: 1, 2: 1 }, { pointsPerCorrect: 0.5, cancelOnWrongPair: false }), {
    right: 1, wrongQuestions: [1, 2], blank: 17, annulled: 0, score: 0.5,
  });
});
