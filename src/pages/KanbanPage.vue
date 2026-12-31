<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { readBoard, enqueue, discard } from '../services/boardDb.js';
import { syncBoard } from '../services/syncBoard.js';
import { session } from '../services/secureApi.js';
import { isStatusConflict } from '../services/statusConflict.js';
const props = defineProps({ owner: { type: String, required: true } });
const owner = props.owner;
const cards = ref([]), pending = ref([]), busy = ref(false), error = ref('');
const conflictCount = computed(() => pending.value.filter(isStatusConflict).length);
const columns = [
  { status: 'todo', title: 'Нові' },
  { status: 'in_progress', title: 'У роботі' },
  { status: 'done', title: 'Виконано' },
];
const display = computed(() => cards.value.map(card => {
  const edit = pending.value.find(item => item.taskId === card.id);
  return { ...card, status: edit && !edit.issue ? edit.status : card.status, edit };
}));
let active = true;
async function refresh() {
  const state = await readBoard(owner);
  if (active) { cards.value = state.cards; pending.value = state.pending; }
}
async function synchronize() {
  if (busy.value) return;
  busy.value = true; error.value = '';
  try { await syncBoard(owner, session.get()); }
  catch (e) { if (active) error.value = e.status === 401 ? 'Увійдіть повторно.' : 'Зв’язок недоступний. Чергу збережено.'; }
  finally { if (active) { await refresh(); busy.value = false; } }
}
async function move(card, status) {
  error.value = '';
  try {
    await enqueue(owner, card, status);
    await refresh();
    if (navigator.onLine) await synchronize();
  } catch { error.value = 'Спочатку узгодьте попередню зміну цієї картки.'; }
}
async function accept(edit) { await discard(owner, edit.taskId, edit.key); await refresh(); }
onMounted(async () => { await refresh(); if (navigator.onLine) await synchronize(); window.addEventListener('online', synchronize); });
onUnmounted(() => { active = false; window.removeEventListener('online', synchronize); });
</script>
<template>
  <main class="board">
    <header><h1>Дошка TaskFlow</h1><p aria-live="polite">У черзі: {{ pending.length }} · Конфліктів: {{ conflictCount }}</p>
      <button :disabled="busy" @click="synchronize">Синхронізувати</button></header>
    <p v-if="error" role="alert">{{ error }}</p>
    <section v-for="edit in pending.filter(item => item.issue)" :key="edit.key" class="issue" role="alert">
      <strong>{{ edit.title }}</strong><p>{{ edit.issue }}</p>
      <p>Ваш вибір: {{ columns.find(c => c.status === edit.status)?.title }}</p>
      <button @click="accept(edit)">Прийняти стан сервера</button>
    </section>
    <div class="columns">
      <section v-for="column in columns" :key="column.status" :aria-label="column.title">
        <h2>{{ column.title }}</h2>
        <article v-for="card in display.filter(item => item.status === column.status)" :key="card.id">
          <h3>{{ card.title }}</h3>
          <p>Версія: {{ card.status_version }}</p>
          <strong v-if="card.edit && !card.edit.issue">Очікує</strong>
          <label>Статус
            <select :value="card.status" :disabled="Boolean(card.edit) || busy" @change="move(card, $event.target.value)">
              <option v-for="choice in columns" :key="choice.status" :value="choice.status">{{ choice.title }}</option>
            </select>
          </label>
        </article>
      </section>
    </div>
    <p v-if="!cards.length">Немає карток. Додайте завдання у розділі «Завдання і проєкти».</p>
  </main>
</template>
<style scoped>
.board { padding: 24px; max-width: 1250px; margin: auto; }
h1 { margin-top: 0; }
header { display: flex; align-items: center; flex-wrap: wrap; gap: 18px; margin-bottom: 24px; }
header p { margin-left: auto; }
.columns { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 20px; }
.columns > section { background: #eef2f8; border-radius: 10px; padding: 16px; color: #1a2c44; }
article { padding: 16px; background: white; border: 1px solid #c7d0dc; border-radius: 8px; margin: 12px 0; }
article h3 { margin-top: 0; }
label, select { display: block; width: 100%; margin-top: 10px; }
select, button { padding: 10px; border: 1px solid #7c8fa7; border-radius: 6px; }
button { width:auto; cursor: pointer; background: #1261ad; color: white; }
.issue { background: #fff0dc; color: #6a3905; padding: 18px; margin-bottom: 18px; border-radius: 8px; }
@media(max-width:700px) { .columns { grid-template-columns:1fr; } }
</style>
