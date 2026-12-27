<template>
  <f7-page name="about">
    <f7-navbar title="РџСЂРѕ Р·Р°СЃС‚РѕСЃСѓРЅРѕРє"/>
    <div class="app-content"><div class="page-heading"><h1>РџСЂРѕ TaskFlow</h1><p>Р†РЅС„РѕСЂРјР°С†С–СЏ РїСЂРѕ Р·Р°СЃС‚РѕСЃСѓРЅРѕРє</p></div>
      <div class="info-card"><div class="app-logo"><f7-icon f7="checkmark_circle_fill"/></div><h2>TaskFlow</h2><p>РџСЂРѕРіСЂРµСЃРёРІРЅРёР№ РІРµР±Р·Р°СЃС‚РѕСЃСѓРЅРѕРє РґР»СЏ РѕСЂРіР°РЅС–Р·Р°С†С–С— Р·Р°РІРґР°РЅСЊ.</p></div>
      <div class="info-card"><h3>Р’РёРєРѕСЂРёСЃС‚Р°РЅС– С‚РµС…РЅРѕР»РѕРіС–С—</h3><div class="technology-list"><span>Vue 3</span><span>Framework7</span><span>Vite</span><span>PWA</span></div></div>
      <div class="info-card"><h3>Р’РµСЂСЃС–СЏ</h3><p>1.0.0 вЂ” РЅР°РІС‡Р°Р»СЊРЅРёР№ РїСЂРѕС”РєС‚</p></div>
      <f7-button large fill href="/server-data/">Серверні дані D1</f7-button>
      <f7-button large fill href="/api-demo/">РџРµСЂРµРІС–СЂРёС‚Рё REST API</f7-button>
      <f7-button large outline href="/help/">Р”РѕРїРѕРјРѕРіР°</f7-button>
    </div><AppTabbar active="about"/>
  </f7-page>
</template>
<script setup>
import AppTabbar from '../components/AppTabbar.vue';
</script>
