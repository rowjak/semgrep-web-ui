<script setup>
import { useRouter } from 'vue-router'
import { useFindingsStore } from '../stores/findings'
import FilterBar from '../components/findings/FilterBar.vue'
import FindingGroup from '../components/findings/FindingGroup.vue'

const store = useFindingsStore()
const router = useRouter()

if (!store.isLoaded) router.push('/')
</script>

<template>
  <div v-if="store.isLoaded" class="space-y-4 animate-fade-in">
    <!-- Filter Bar -->
    <FilterBar />

    <!-- Results count -->
    <div class="flex items-center justify-between">
      <p class="text-sm" :style="{ color: 'var(--text-secondary)' }">
        Showing <span class="font-semibold" :style="{ color: 'var(--text-primary)' }">{{ store.filteredResults.length
          }}</span>
        of <span class="font-semibold" :style="{ color: 'var(--text-primary)' }">{{ store.results.length }}</span>
        findings
      </p>
      <span v-if="store.selectedFile" class="text-xs px-2 py-1 rounded-lg border"
        :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }">
        📁 {{ store.selectedFile }}
        <button @click="store.selectedFile = ''" class="ml-1 text-indigo-400 hover:text-indigo-300">✕</button>
      </span>
    </div>

    <!-- Grouped Findings -->
    <div class="space-y-3">
      <FindingGroup v-for="group in store.filteredGroupedByRule" :key="group.ruleId" :group="group" />
    </div>

    <!-- Empty state -->
    <div v-if="store.filteredGroupedByRule.length === 0" class="text-center py-16">
      <p class="text-4xl mb-3">🔍</p>
      <p class="text-sm font-medium" :style="{ color: 'var(--text-secondary)' }">No findings match your filters</p>
      <button v-if="store.hasActiveFilters" @click="store.clearFilters()"
        class="mt-3 text-sm text-indigo-400 hover:text-indigo-300">
        Clear all filters
      </button>
    </div>
  </div>
</template>
