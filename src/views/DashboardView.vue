<script setup>
import { useFindingsStore } from '../stores/findings'
import { useRouter } from 'vue-router'
import { onMounted } from 'vue'
import { exportToCSV, exportToMarkdown } from '../utils/export'
import SummaryCards from '../components/dashboard/SummaryCards.vue'
import SeverityChart from '../components/dashboard/SeverityChart.vue'
import TopRulesChart from '../components/dashboard/TopRulesChart.vue'
import TopFilesChart from '../components/dashboard/TopFilesChart.vue'

const store = useFindingsStore()
const router = useRouter()

onMounted(() => {
  if (!store.isLoaded) router.push('/')
})

function handleExportCSV() {
  exportToCSV(store.results)
}

function handleExportMarkdown() {
  exportToMarkdown(store.results, store.stats, store.version)
}
</script>

<template>
  <div v-if="store.isLoaded" class="space-y-6 animate-fade-in">
    <!-- Summary Cards -->
    <SummaryCards />

    <!-- Charts Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <SeverityChart />
      <TopRulesChart />
      <TopFilesChart />

      <!-- Vuln Class Chart (inline simple) -->
      <div class="rounded-xl border p-5"
        :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
        <h3 class="text-sm font-semibold mb-4" :style="{ color: 'var(--text-primary)' }">Vulnerability Classes</h3>
        <div class="space-y-2 max-h-64 overflow-y-auto pr-2">
          <div v-for="vc in store.stats.vulnClasses" :key="vc.name"
            class="flex items-center justify-between py-2 px-3 rounded-lg transition-colors hover:bg-white/5">
            <span class="text-sm truncate mr-3" :style="{ color: 'var(--text-secondary)' }">{{ vc.name }}</span>
            <div class="flex items-center gap-2 shrink-0">
              <div class="w-24 h-1.5 rounded-full overflow-hidden" :style="{ backgroundColor: 'var(--bg-tertiary)' }">
                <div class="h-full rounded-full bg-linear-to-r from-indigo-500 to-purple-500"
                  :style="{ width: Math.min((vc.count / store.stats.total) * 100 * 5, 100) + '%' }"></div>
              </div>
              <span class="text-xs font-semibold w-6 text-right" :style="{ color: 'var(--text-primary)' }">{{ vc.count
                }}</span>
            </div>
          </div>
          <div v-if="store.stats.vulnClasses.length === 0" class="text-center py-8">
            <p class="text-sm" :style="{ color: 'var(--text-tertiary)' }">No vulnerability classes found</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Scan Info Bar -->
    <div class="rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4"
      :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
      <div class="flex flex-wrap items-center gap-6">
        <div class="flex items-center gap-2">
          <span class="text-xs" :style="{ color: 'var(--text-tertiary)' }">Semgrep</span>
          <span class="text-xs font-semibold px-2 py-0.5 rounded"
            :style="{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }">v{{ store.version }}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs" :style="{ color: 'var(--text-tertiary)' }">Files Scanned</span>
          <span class="text-xs font-semibold" :style="{ color: 'var(--text-primary)' }">{{ store.paths.scanned?.length
            || 0 }}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs" :style="{ color: 'var(--text-tertiary)' }">Errors</span>
          <span class="text-xs font-semibold"
            :style="{ color: store.errors.length > 0 ? '#ef4444' : 'var(--text-primary)' }">{{ store.errors.length
            }}</span>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button @click="handleExportCSV"
          class="px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors hover:bg-white/5"
          :style="{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }">
          📊 Export CSV
        </button>
        <button @click="handleExportMarkdown"
          class="px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors hover:bg-white/5"
          :style="{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }">
          📝 Export Markdown
        </button>
      </div>
    </div>
  </div>
</template>
