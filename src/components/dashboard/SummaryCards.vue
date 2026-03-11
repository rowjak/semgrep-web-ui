<script setup>
import { useFindingsStore } from '../../stores/findings'

const store = useFindingsStore()

const cards = [
  { key: 'total', label: 'Total Findings', color: '#6366f1', bgColor: 'rgba(99,102,241,0.1)' },
  { key: 'CRITICAL', label: 'Critical', color: '#ef4444', bgColor: 'rgba(239,68,68,0.1)' },
  { key: 'ERROR', label: 'Error', color: '#f97316', bgColor: 'rgba(249,115,22,0.1)' },
  { key: 'WARNING', label: 'Warning', color: '#eab308', bgColor: 'rgba(234,179,8,0.1)' },
  { key: 'INFO', label: 'Info', color: '#3b82f6', bgColor: 'rgba(59,130,246,0.1)' },
  { key: 'filesAffected', label: 'Files Affected', color: '#8b5cf6', bgColor: 'rgba(139,92,246,0.1)' },
  { key: 'rulesTriggered', label: 'Rules Triggered', color: '#14b8a6', bgColor: 'rgba(20,184,166,0.1)' },
]

function getValue(key) {
  if (!store.stats) return 0
  if (key === 'total') return store.stats.total
  if (key === 'filesAffected') return store.stats.filesAffected
  if (key === 'rulesTriggered') return store.stats.rulesTriggered
  return store.stats.severityCounts[key] || 0
}
</script>

<template>
  <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
    <div
      v-for="(card, index) in cards"
      :key="card.key"
      class="rounded-xl p-4 border transition-all duration-300 hover:scale-[1.03] hover:shadow-lg animate-fade-in"
      :style="{
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'var(--border-color)',
        animationDelay: `${index * 50}ms`,
      }"
    >
      <div class="flex items-center gap-2 mb-2">
        <div class="w-2 h-2 rounded-full" :style="{ backgroundColor: card.color }"></div>
        <span class="text-xs font-medium" :style="{ color: 'var(--text-tertiary)' }">{{ card.label }}</span>
      </div>
      <div class="text-2xl font-bold" :style="{ color: card.color }">
        {{ getValue(card.key) }}
      </div>
    </div>
  </div>
</template>
