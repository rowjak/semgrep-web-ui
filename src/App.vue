<script setup>
import { RouterView, useRoute } from 'vue-router'
import { useFindingsStore } from './stores/findings'
import AppSidebar from './components/layout/AppSidebar.vue'
import AppHeader from './components/layout/AppHeader.vue'
import { computed } from 'vue'

const store = useFindingsStore()
const route = useRoute()

const showLayout = computed(() => route.name !== 'Upload')
</script>

<template>
  <div class="min-h-screen" :class="{ 'flex': showLayout }">
    <!-- Sidebar (hidden on upload page) -->
    <AppSidebar v-if="showLayout" />

    <div class="flex-1 flex flex-col min-h-screen" :class="{ 'min-w-0': showLayout }">
      <!-- Header (hidden on upload page) -->
      <AppHeader v-if="showLayout" />

      <!-- Main Content -->
      <main class="flex-1" :class="showLayout ? 'p-6' : ''">
        <RouterView v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </RouterView>
      </main>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
