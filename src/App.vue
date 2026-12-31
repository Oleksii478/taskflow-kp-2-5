<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useAuthStore } from './stores/auth.js';
import AuthPage from './pages/AuthPage.vue';
import SecureWorkspace from './pages/SecureWorkspace.vue';
import KanbanPage from './pages/KanbanPage.vue';
const auth = useAuthStore();
const error = ref('');
const mode = ref('board');
async function restore() {
  error.value = ''; auth.ready = false;
  try { await auth.restore(); } catch { error.value = 'Немає зв’язку із сервером. Відновіть мережу та повторіть перевірку сесії.'; }
}
const unauthorized = () => auth.reset();
onMounted(async () => {
  window.addEventListener('taskflow:unauthorized', unauthorized);
  await restore();
});
onUnmounted(() => window.removeEventListener('taskflow:unauthorized', unauthorized));
</script>
<template>
  <f7-app name="TaskFlow" theme="auto">
    <f7-view main>
      <f7-page>
        <f7-navbar title="TaskFlow" />
        <f7-block v-if="!auth.ready">Перевірка сесії…</f7-block>
        <f7-block v-else-if="error">
          {{ error }} <button @click="restore">Повторити</button>
        </f7-block>
        <template v-else-if="auth.authenticated">
          <f7-block class="workspace-nav">
            <span>{{ auth.user.email }}</span>
            <button @click="mode = 'board'">Дошка</button>
            <button @click="mode = 'crud'">Завдання і проєкти</button>
            <button @click="auth.logout">Вийти</button>
          </f7-block>
          <KanbanPage v-if="mode === 'board'" :key="auth.user.id" :owner="auth.user.id" />
          <SecureWorkspace v-else :key="auth.user.id" />
        </template>
        <AuthPage v-else />
      </f7-page>
    </f7-view>
  </f7-app>
</template>
<style scoped>
.workspace-nav { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
.workspace-nav span { margin-right:auto; }
.workspace-nav :deep(button) { width:auto; padding:10px 16px; background:#174d83; border:0; border-radius:6px; color:white; cursor:pointer; }
</style>
