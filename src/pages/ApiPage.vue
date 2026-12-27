<script setup>
import { ref } from 'vue'
import AppTabbar from '../components/AppTabbar.vue'
import { getHealth, getTasks, getTask, validateTask } from '../services/taskflowApi'

const busy = ref(false)
const result = ref('')
const status = ref('')
const title = ref('Перевірити HTTP API')

async function run(action) {
  busy.value = true
  result.value = ''
  try {
    result.value = JSON.stringify(await action(), null, 2)
    status.value = 'HTTP 200'
  } catch (error) {
    status.value = error.status ? `HTTP ${error.status}` : 'Помилка підключення'
    result.value = JSON.stringify(error.details || { message: error.message }, null, 2)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <f7-page name="api" class="tf3-page">
    <f7-navbar title="REST API"><f7-nav-left back-link="Назад" /></f7-navbar>
    <main class="api-demo">
      <h1>Перевірка серверного API</h1>
      <p>Демонстраційні завдання сервера та перевірка JSON перед збереженням.</p>
      <div class="api-actions">
        <button :disabled="busy" @click="run(getHealth)">Перевірити сервер</button>
        <button :disabled="busy" @click="run(() => getTasks())">Усі завдання API</button>
        <button :disabled="busy" @click="run(() => getTasks({ status: 'done' }))">Виконані</button>
        <button :disabled="busy" @click="run(() => getTask(1))">Завдання 1</button>
        <button :disabled="busy" @click="run(() => getTask(999))">Перевірити 404</button>
      </div>
      <form @submit.prevent="run(() => validateTask({ title, status: 'todo', priority: 'high' }))">
        <label for="api-title">Назва завдання для перевірки</label>
        <input id="api-title" v-model="title" type="text" />
        <button :disabled="busy" type="submit">Перевірити дані</button>
        <button :disabled="busy" type="button" @click="run(() => validateTask({ title: ' ', priority: 'urgent' }))">Перевірити помилку 422</button>
      </form>
      <section aria-label="Відповідь сервера" aria-live="polite">
        <h2>{{ busy ? 'Виконується запит…' : status || 'Відповідь сервера' }}</h2>
        <pre v-if="result">{{ result }}</pre>
      </section>
    </main>
    <AppTabbar active="about" />
  </f7-page>
</template>

<style scoped>
.api-demo { max-width: 960px; margin: auto; padding: 26px 20px 100px; color: #e8eef8; }
.api-demo h1 { font-size: 32px; margin-bottom: 12px; }
.api-demo p { color: #bcc9dc; line-height: 1.6; }
.api-actions { display: flex; flex-wrap: wrap; gap: 10px; margin: 24px 0; }
.api-demo button { color: white; background: #166b96; border: 1px solid #369bc2; border-radius: 8px; padding: 12px 16px; cursor: pointer; font: inherit; }
.api-demo button:disabled { opacity: .55; cursor: wait; }
.api-demo form { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 20px 0; }
.api-demo label { width: 100%; }
.api-demo input { background: #132236; color: white; border: 1px solid #64758b; padding: 12px; border-radius: 6px; flex: 1 1 230px; }
.api-demo section { border-top: 1px solid #42536b; margin-top: 20px; padding-top: 12px; }
.api-demo pre { white-space: pre-wrap; overflow-wrap: anywhere; background: #132236; padding: 20px; border-radius: 8px; font: 15px/1.55 Consolas, monospace; }
@media (max-width: 500px) { .api-demo h1 { font-size: 25px; } .api-demo button { width: 100%; } }
</style>
