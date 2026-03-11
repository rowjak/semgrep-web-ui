<script setup>
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js'
import { useFindingsStore } from '../../stores/findings'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

const store = useFindingsStore()

const chartData = computed(() => {
  if (!store.stats) return null
  const topFiles = store.stats.topFiles
  return {
    labels: topFiles.map(f => {
      const parts = f.file.split('/')
      return parts.length > 2 ? '.../' + parts.slice(-2).join('/') : f.file
    }),
    datasets: [{
      data: topFiles.map(f => f.count),
      backgroundColor: 'rgba(139, 92, 246, 0.7)',
      borderColor: 'rgba(139, 92, 246, 1)',
      borderWidth: 1,
      borderRadius: 4,
      barThickness: 20,
    }],
  }
})

const chartOptions = computed(() => ({
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: store.isDarkMode ? '#1e293b' : '#ffffff',
      titleColor: store.isDarkMode ? '#f1f5f9' : '#0f172a',
      bodyColor: store.isDarkMode ? '#94a3b8' : '#475569',
      borderColor: store.isDarkMode ? '#334155' : '#e2e8f0',
      borderWidth: 1,
      cornerRadius: 8,
      padding: 12,
      callbacks: {
        title: (items) => store.stats.topFiles[items[0].dataIndex]?.file,
      },
    },
  },
  scales: {
    x: {
      grid: { color: store.isDarkMode ? 'rgba(51,65,85,0.5)' : 'rgba(226,232,240,0.5)' },
      ticks: { color: store.isDarkMode ? '#64748b' : '#94a3b8', font: { size: 11 } },
    },
    y: {
      grid: { display: false },
      ticks: { color: store.isDarkMode ? '#94a3b8' : '#475569', font: { size: 11, family: 'Inter' } },
    },
  },
}))
</script>

<template>
  <div class="rounded-xl border p-5" :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
    <h3 class="text-sm font-semibold mb-4" :style="{ color: 'var(--text-primary)' }">Top 10 Files</h3>
    <div class="h-64">
      <Bar v-if="chartData" :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>
