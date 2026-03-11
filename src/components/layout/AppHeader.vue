<script setup>
import { useFindingsStore } from '../../stores/findings'

const store = useFindingsStore()
</script>

<template>
  <header
    class="h-14 flex items-center justify-between px-6 border-b shrink-0"
    :style="{
      backgroundColor: 'var(--bg-secondary)',
      borderColor: 'var(--border-color)',
    }"
  >
    <!-- Left: Page info -->
    <div class="flex items-center gap-3">
      <h1 class="text-sm font-semibold" :style="{ color: 'var(--text-primary)' }">
        {{ $route.name }}
      </h1>
      <span v-if="store.fileName" class="text-xs px-2 py-0.5 rounded-full" :style="{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }">
        {{ store.fileName }}
      </span>
    </div>

    <!-- Right: Theme toggle + info -->
    <div class="flex items-center gap-3">
      <span v-if="store.stats" class="text-xs" :style="{ color: 'var(--text-tertiary)' }">
        {{ store.stats.total }} findings
      </span>

      <!-- Theme Toggle -->
      <button
        @click="store.toggleTheme()"
        class="w-9 h-9 rounded-lg flex items-center justify-center transition-colors duration-200 hover:bg-white/10"
        :style="{ color: 'var(--text-secondary)' }"
        :title="store.isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
      >
        <svg v-if="store.isDarkMode" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      </button>
    </div>
  </header>
</template>
