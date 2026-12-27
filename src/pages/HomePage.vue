<script setup>
import { storeToRefs } from 'pinia'
import AppTabbar from '../components/AppTabbar.vue'
import TaskCard from '../components/TaskCard.vue'
import { useTasksStore } from '../store/tasks.js'
import { useProjectsStore } from '../store/projects.js'
import '../css/task-components.css'
const taskStore = useTasksStore()
const projectStore = useProjectsStore()
const { totalTasks, completedTasks, progressTasks, plannedTasks, completedPercent, activeTasks } = storeToRefs(taskStore)
const { projectCount } = storeToRefs(projectStore)
</script>
<template>
<f7-page name="home" class="tf3-page">
 <f7-navbar title="TaskFlow"><f7-nav-right><f7-link href="/about/">РџСЂРѕ Р·Р°СЃС‚РѕСЃСѓРЅРѕРє</f7-link></f7-nav-right></f7-navbar>
 <div class="tf3-container">
  <section class="tf3-hero"><div class="tf3-eyebrow">TASKFLOW / DASHBOARD</div><h1>РџР°РЅРµР»СЊ РєРµСЂСѓРІР°РЅРЅСЏ</h1><p>РљРѕРЅС‚СЂРѕР»СЋР№С‚Рµ РІРёРєРѕРЅР°РЅРЅСЏ Р·Р°РІРґР°РЅСЊ С‚Р° С—С…РЅС– РїСЂС–РѕСЂРёС‚РµС‚Рё. РџСЂРѕС”РєС‚С–РІ: {{ projectCount }}.</p></section>
  <section class="tf3-stat-grid"><div class="tf3-stat"><span class="tf3-stat-label">РЈСЃСЊРѕРіРѕ Р·Р°РІРґР°РЅСЊ</span><strong>{{ totalTasks }}</strong></div><div class="tf3-stat"><span class="tf3-stat-label">РЈ СЂРѕР±РѕС‚С–</span><strong>{{ progressTasks }}</strong></div><div class="tf3-stat"><span class="tf3-stat-label">Р’РёРєРѕРЅР°РЅРѕ</span><strong>{{ completedTasks }}</strong></div><div class="tf3-stat"><span class="tf3-stat-label">Р—Р°РїР»Р°РЅРѕРІР°РЅРѕ</span><strong>{{ plannedTasks }}</strong></div></section>
  <div class="tf3-progress"><div class="tf3-progress-top"><span>РџСЂРѕРіСЂРµСЃ РІРёРєРѕРЅР°РЅРЅСЏ</span><b>{{ completedPercent }}%</b></div><div class="tf3-progress-bar"><div :style="{width: completedPercent + '%'}"></div></div></div>
  <section class="tf3-section"><div class="tf3-section-heading"><div><div class="tf3-eyebrow">PRIORITY TASKS</div><h2>РђРєС‚СѓР°Р»СЊРЅС– Р·Р°РІРґР°РЅРЅСЏ</h2></div><f7-button href="/tasks/" outline small>РџРµСЂРµРіР»СЏРЅСѓС‚Рё РІСЃС–</f7-button></div>
   <div v-if="activeTasks.length" class="tf3-task-grid"><TaskCard v-for="task in activeTasks" :key="task.id" :task="task" :project-title="projectStore.projectTitle(task.projectId)" @status-change="taskStore.setTaskStatus" @priority-change="taskStore.setTaskPriority" /></div><div v-else class="tf3-empty">РќР°СЂР°Р·С– РІСЃС– Р·Р°РІРґР°РЅРЅСЏ РІРёРєРѕРЅР°РЅС–.</div>
  </section>
 </div><f7-block><f7-link href="/server-data/">Серверні дані D1</f7-link></f7-block>
<AppTabbar active="home" />
</f7-page>
</template>
