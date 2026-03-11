<script setup>
import { ref } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useFindingsStore } from '../../stores/findings'

const store = useFindingsStore()
const collapsed = ref(false)
const route = useRoute()

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: '📊' },
  { name: 'Findings', path: '/findings', icon: '🔍' },
  { name: 'Files', path: '/files', icon: '📁' },
  { name: 'Scan Files', path: '/management', icon: '🗂️' },
  { name: 'Upload New', path: '/', icon: '⬆️' },
]

function isActive(itemPath) {
  if (itemPath === '/') return route.path === '/'
  return route.path === itemPath || route.path.startsWith(itemPath + '/')
}
</script>

<template>
  <aside class="h-screen sticky top-0 flex flex-col transition-all duration-300 border-r"
    :class="collapsed ? 'w-16' : 'w-60'" :style="{
      backgroundColor: 'var(--bg-secondary)',
      borderColor: 'var(--border-color)',
    }">
    <!-- Logo -->
    <div class="flex items-center h-14 px-4 border-b" :style="{ borderColor: 'var(--border-color)' }">
      <div class="flex items-center gap-2 overflow-hidden">
        <div
          class="w-8 h-8 rounded-lg bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
          S
        </div>
        <transition name="fade">
          <span v-if="!collapsed" class="font-semibold text-sm whitespace-nowrap"
            :style="{ color: 'var(--text-primary)' }">
            Semgrep Dashboard
          </span>
        </transition>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 py-3 px-2 space-y-1">
      <RouterLink v-for="item in navItems" :key="item.path" :to="item.path"
        class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group"
        :class="isActive(item.path)
          ? 'bg-indigo-500/15 text-indigo-400'
          : 'hover:bg-white/5'" :style="!isActive(item.path) ? { color: 'var(--text-secondary)' } : {}">
        <span class="text-lg shrink-0">{{ item.icon }}</span>
        <transition name="fade">
          <span v-if="!collapsed" class="whitespace-nowrap">{{ item.name }}</span>
        </transition>
      </RouterLink>
    </nav>

    <!-- Collapse toggle -->
    <div class="p-2 border-t" :style="{ borderColor: 'var(--border-color)' }">
      <button @click="collapsed = !collapsed"
        class="w-full flex items-center justify-center py-2 rounded-lg transition-colors duration-200 hover:bg-white/5"
        :style="{ color: 'var(--text-tertiary)' }">
        <svg class="w-5 h-5 transition-transform duration-300" :class="collapsed ? 'rotate-180' : ''" fill="none"
          viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
        </svg>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
