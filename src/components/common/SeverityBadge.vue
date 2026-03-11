<script setup>
defineProps({
  severity: { type: String, required: true },
  size: { type: String, default: 'sm' },
})

const colors = {
  CRITICAL: { bg: 'rgba(239,68,68,0.15)', text: '#ef4444', border: 'rgba(239,68,68,0.3)' },
  ERROR: { bg: 'rgba(249,115,22,0.15)', text: '#f97316', border: 'rgba(249,115,22,0.3)' },
  WARNING: { bg: 'rgba(234,179,8,0.15)', text: '#eab308', border: 'rgba(234,179,8,0.3)' },
  INFO: { bg: 'rgba(59,130,246,0.15)', text: '#3b82f6', border: 'rgba(59,130,246,0.3)' },
}
</script>

<template>
  <span
    class="inline-flex items-center font-semibold rounded-md border"
    :class="size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'"
    :style="{
      backgroundColor: colors[severity]?.bg || colors.INFO.bg,
      color: colors[severity]?.text || colors.INFO.text,
      borderColor: colors[severity]?.border || colors.INFO.border,
    }"
  >
    {{ severity }}
  </span>
</template>
