<script setup>
import { computed } from 'vue'
import { Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { useFindingsStore } from '../../stores/findings'

ChartJS.register(ArcElement, Tooltip, Legend)

const store = useFindingsStore()

const chartData = computed(() => {
  if (!store.stats) return null
  const sc = store.stats.severityCounts
  return {
    labels: ['Critical', 'Error', 'Warning', 'Info'],
    datasets: [{
      data: [sc.CRITICAL, sc.ERROR, sc.WARNING, sc.INFO],
      backgroundColor: [
        'rgba(239, 68, 68, 0.8)',
        'rgba(249, 115, 22, 0.8)',
        'rgba(234, 179, 8, 0.8)',
        'rgba(59, 130, 246, 0.8)',
      ],
      borderColor: [
        'rgba(239, 68, 68, 1)',
        'rgba(249, 115, 22, 1)',
        'rgba(234, 179, 8, 1)',
        'rgba(59, 130, 246, 1)',
      ],
      borderWidth: 2,
      hoverOffset: 8,
    }],
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '65%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        color: store.isDarkMode ? '#94a3b8' : '#475569',
        padding: 16,
        usePointStyle: true,
        pointStyleWidth: 8,
        font: { size: 12, family: 'Inter' },
      },
    },
    tooltip: {
      backgroundColor: store.isDarkMode ? '#1e293b' : '#ffffff',
      titleColor: store.isDarkMode ? '#f1f5f9' : '#0f172a',
      bodyColor: store.isDarkMode ? '#94a3b8' : '#475569',
      borderColor: store.isDarkMode ? '#334155' : '#e2e8f0',
      borderWidth: 1,
      cornerRadius: 8,
      padding: 12,
    },
  },
}))
</script>

<template>
  <div class="rounded-xl border p-5" :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
    <h3 class="text-sm font-semibold mb-4" :style="{ color: 'var(--text-primary)' }">Severity Breakdown</h3>
    <div class="h-64">
      <Doughnut v-if="chartData" :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>
