import { openDB } from 'idb';
const database = openDB('taskflow-board-v12', 1, {
  upgrade(db) {
    db.createObjectStore('snapshots', { keyPath: 'owner' });
    db.createObjectStore('outbox', { keyPath: ['owner', 'taskId'] }).createIndex('owner', 'owner');
  },
});
export async function readBoard(owner) {
  const db = await database;
  const tx = db.transaction(['snapshots', 'outbox']);
  const [snapshot, pending] = await Promise.all([
    tx.objectStore('snapshots').get(owner),
    tx.objectStore('outbox').index('owner').getAll(owner),
  ]);
  await tx.done;
  return { cards: snapshot?.cards ?? [], pending };
}
export async function enqueue(owner, card, status) {
  const db = await database;
  await db.add('outbox', {
    owner, taskId: card.id, title: card.title, status,
    version: card.status_version, key: crypto.randomUUID(), issue: '',
  });
}
export async function discard(owner, taskId, key) {
  const db = await database;
  const tx = db.transaction('outbox', 'readwrite');
  const current = await tx.store.get([owner, taskId]);
  if (current?.key === key) await tx.store.delete([owner, taskId]);
  await tx.done;
}
export async function settle(owner, decisions, cards) {
  const db = await database;
  const tx = db.transaction(['snapshots', 'outbox'], 'readwrite');
  const outbox = tx.objectStore('outbox');
  await tx.objectStore('snapshots').put({ owner, cards });
  for (const { edit, issue, issueStatus } of decisions) {
    const current = await outbox.get([owner, edit.taskId]);
    if (current?.key !== edit.key) continue;
    if (issue) await outbox.put({ ...current, issue, issueStatus });
    else await outbox.delete([owner, edit.taskId]);
  }
  await tx.done;
}
