import test from 'node:test';
import assert from 'node:assert/strict';
import { isStatusConflict } from '../src/services/statusConflict.js';

const legacy = 'Статус змінився в іншій вкладці.';
const count = edits => edits.filter(isStatusConflict).length;

test('Числовий 409 визначає конфлікт незалежно від тексту', () => {
  assert.equal(isStatusConflict({ issueStatus: 409, issue: 'Інший текст' }), true);
  assert.equal(isStatusConflict({ issueStatus: 409 }), true);
});

test('404 та очікування не є конфліктами; числовий код має пріоритет', () => {
  for (const edit of [{ issueStatus: 404, issue: legacy }, { issue: '' },
    { issueStatus: 0, issue: legacy }, { issueStatus: '409', issue: legacy }]) {
    assert.equal(isStatusConflict(edit), false);
  }
});

test('Старі записи без issueStatus розпізнаються за точним повідомленням', () => {
  assert.equal(isStatusConflict({ issue: legacy }), true);
  assert.equal(isStatusConflict({ issue: 'Завдання більше недоступне.' }), false);
  assert.equal(isStatusConflict({}), false);
});

test('Лічильник змінюється 2 → 1 → 0 після прийняття рішень', () => {
  let edits = [{ taskId: 'a', issueStatus: 409 }, { taskId: 'b', issue: legacy },
    { taskId: 'c', issueStatus: 404 }, { taskId: 'd', issue: '' }];
  assert.equal(count(edits), 2);
  edits = edits.filter(edit => edit.taskId !== 'a');
  assert.equal(count(edits), 1);
  edits = edits.filter(edit => edit.taskId !== 'b');
  assert.equal(count(edits), 0);
  assert.equal(edits.length, 2);
});
