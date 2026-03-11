<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFindingsStore } from '../stores/findings'
import SeverityBadge from '../components/common/SeverityBadge.vue'

const store = useFindingsStore()
const router = useRouter()

if (!store.isLoaded) router.push('/')

const fileList = computed(() => {
  if (!store.results.length) return []

  const map = {}
  store.results.forEach(r => {
    const path = r.path || 'unknown'
    if (!map[path]) {
      map[path] = { path, count: 0, highestSeverity: 'INFO', severities: {} }
    }
    map[path].count++
    const sev = r.extra?.severity || 'INFO'
    map[path].severities[sev] = (map[path].severities[sev] || 0) + 1

    const order = { CRITICAL: 0, ERROR: 1, WARNING: 2, INFO: 3 }
    if ((order[sev] ?? 4) < (order[map[path].highestSeverity] ?? 4)) {
      map[path].highestSeverity = sev
    }
  })

  return Object.values(map).sort((a, b) => b.count - a.count)
})

function navigateToFile(filePath) {
  store.selectedFile = filePath
  router.push('/findings')
}

// Group by directory
const directoryTree = computed(() => {
  const dirs = {}
  fileList.value.forEach(f => {
    const parts = f.path.split('/')
    const dir = parts.length > 1 ? parts.slice(0, -1).join('/') : '.'
    if (!dirs[dir]) dirs[dir] = []
    dirs[dir].push(f)
  })
  return Object.entries(dirs).sort((a, b) => a[0].localeCompare(b[0]))
})
</script>

<template>
  <div v-if="store.isLoaded" class="space-y-4 animate-fade-in">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold" :style="{ color: 'var(--text-primary)' }">
        Files ({{ fileList.length }})
      </h2>
    </div>

    <!-- Directory groups -->
    <div v-for="[dir, files] in directoryTree" :key="dir" class="rounded-xl border overflow-hidden"
      :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
      <!-- Dir header -->
      <div class="px-4 py-2.5 border-b flex items-center gap-2"
        :style="{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)' }">
        <span class="text-sm">📁</span>
        <span class="text-xs font-semibold font-mono" :style="{ color: 'var(--text-primary)' }">{{ dir }}/</span>
        <span class="text-xs px-1.5 py-0.5 rounded-full ml-auto"
          :style="{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-tertiary)' }">{{ files.length }}</span>
      </div>

      <!-- Files -->
      <div class="divide-y" :style="{ borderColor: 'var(--border-color)' }">
        <div v-for="file in files" :key="file.path" @click="navigateToFile(file.path)"
          class="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/3 transition-colors"
          :style="{ borderColor: 'var(--border-color)' }">
          <span class="text-sm">📄</span>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-mono truncate" :style="{ color: 'var(--text-primary)' }">
              {{ file.path.split('/').pop() }}
            </p>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <SeverityBadge :severity="file.highestSeverity" size="sm" />
            <span class="text-xs font-semibold px-2 py-0.5 rounded-full"
              :style="{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }">
              {{ file.count }}
            </span>
            <svg class="w-4 h-4" :style="{ color: 'var(--text-tertiary)' }" fill="none" viewBox="0 0 24 24"
              stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-if="fileList.length === 0" class="text-center py-16">
      <p class="text-4xl mb-3">📁</p>
      <p class="text-sm font-medium" :style="{ color: 'var(--text-secondary)' }">No files with findings</p>
    </div>
  </div>
</template>
