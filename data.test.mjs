import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const q=JSON.parse(readFileSync('data/questoes.json','utf8'));
const lessons=JSON.parse(readFileSync('data/aulas.json','utf8'));
test('banco tem questões completas e gabaritos válidos',()=>{assert.ok(q.length>=300);assert.equal(new Set(q.map(x=>x.id)).size,q.length);for(const x of q){assert.equal(x.alternativas.length,4);assert.equal(new Set(x.alternativas).size,4);assert.ok(Number.isInteger(x.correta)&&x.correta>=0&&x.correta<4);assert.ok(x.pergunta&&x.explicacao&&x.fonte)}});
test('aulas têm identificadores únicos e conteúdo',()=>{assert.ok(lessons.length>0);assert.equal(new Set(lessons.map(x=>x.id)).size,lessons.length);for(const l of lessons){assert.ok(l.titulo&&l.tempo>0&&l.secoes.length);for(const s of l.secoes)assert.ok(s.titulo&&s.texto)}});
