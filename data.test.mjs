import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scoreAttempt} from './app/exam-score.ts';
import {drawFinal, restoreRotation} from './app/final-selection.ts';
import {finalPracticeGroups} from './app/final-practice-bank.ts';
const q=JSON.parse(readFileSync('data/questoes.json','utf8'));
const lessons=JSON.parse(readFileSync('data/aulas.json','utf8'));
test('banco tem questões completas e gabaritos válidos',()=>{assert.ok(q.length>=300);assert.equal(new Set(q.map(x=>x.id)).size,q.length);for(const x of q){assert.equal(x.alternativas.length,4);assert.equal(new Set(x.alternativas).size,4);assert.ok(Number.isInteger(x.correta)&&x.correta>=0&&x.correta<4);assert.ok(x.pergunta&&x.explicacao&&x.fonte)}});
test('aulas têm identificadores únicos e conteúdo',()=>{assert.ok(lessons.length>0);assert.equal(new Set(lessons.map(x=>x.id)).size,lessons.length);for(const l of lessons){assert.ok(l.titulo&&l.tempo>0&&l.secoes.length);for(const s of l.secoes)assert.ok(s.titulo&&s.texto)}});

test('a Final desconta apenas pares completos de erros, sem contar questões em branco', () => {
  const questions = Array.from({ length: 20 }, () => ({ correta: 0 }));
  const rule = { pointsPerCorrect: 0.5, cancelOnWrongPair: true };
  for (const [wrong, score, annulled] of [[1, 2.5, 0], [2, 2, 1], [3, 2, 1], [4, 1.5, 2]]) {
    const answers = Object.fromEntries(Array.from({ length: 5 + wrong }, (_, i) => [i, i < 5 ? 0 : 1]));
    assert.deepEqual(scoreAttempt(questions, answers, rule), {
      right: 5, wrongQuestions: Array.from({ length: wrong }, (_, i) => i + 5), blank: 15 - wrong, annulled, score,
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

test('quatro tentativas cobrem o banco e o ciclo seguinte evita repetir a última prova', () => {
  const groups = finalPracticeGroups;
  let usedIds = [];
  let previousIds = [];
  for (let round = 0; round < 8; round++) {
    const draw = drawFinal(groups, usedIds, previousIds);
    const ids = draw.questions.map(question => question.id);
    assert.equal(ids.length, 20);
    assert.ok(ids.every(id => !previousIds.includes(id)));
    assert.equal(new Set(draw.usedIds).size, 20 * (round % 4 + 1));
    assert.deepEqual(restoreRotation(groups, ids), draw.questions);
    assert.equal(restoreRotation(groups, ids.map(() => ids[0])), undefined);
    usedIds = draw.usedIds;
    previousIds = ids;
  }
});

test('o banco da Final tem 80 questões distintas e gabaritos coerentes com as opções', () => {
  const bank = finalPracticeGroups.flatMap(group => group.questions);
  const lessonIds = new Set(lessons.map(lesson => lesson.id));
  assert.equal(bank.length, 80);
  assert.equal(new Set(bank.map(question => question.id)).size, 80);
  assert.equal(new Set(bank.map(question => question.pergunta)).size, 80);
  assert.deepEqual(new Set(bank.map(question => question.lesson)), lessonIds);
  assert.ok(finalPracticeGroups.every(group => group.questions.length === 4));
  for (const question of bank) {
    const { alternativas, response, correta, output, pergunta, explicacao, fonte } = question;
    assert.ok(pergunta && explicacao && fonte, question.id);
    assert.equal(new Set(alternativas).size, alternativas.length, question.id);
    if (response?.kind === 'code') {
      assert.ok(output.rows.some(row => row[0] === response.correct), question.id);
    } else if (response?.kind === 'multiple') {
      assert.ok(response.correct.length > 1 && response.correct.length < alternativas.length, question.id);
      assert.equal(new Set(response.correct).size, response.correct.length, question.id);
      assert.ok(response.correct.every(index => index >= 0 && index < alternativas.length), question.id);
    } else {
      assert.ok(correta >= 0 && correta < alternativas.length, question.id);
    }
    if (output) assert.ok(output.rows.every(row => row.length === output.headers.length), question.id);
  }
});

test('a correção exige o conjunto completo e normaliza o código digitado', () => {
  const questions = [
    { correta: -1, response: { kind: 'multiple', correct: [0, 2] } },
    { correta: -1, response: { kind: 'code', correct: 'm22' } },
    { correta: 1 },
  ];
  const rule = { pointsPerCorrect: 1, cancelOnWrongPair: true };
  assert.equal(scoreAttempt(questions, { 0: [2, 0], 1: ' M 22 ', 2: 1 }, rule).score, 3);
  assert.deepEqual(scoreAttempt(questions, { 0: [0], 1: 'm21' }, rule), {
    right: 0, wrongQuestions: [0, 1], blank: 1, annulled: 0, score: 0,
  });
});
