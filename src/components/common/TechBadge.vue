<script setup>
defineProps({
  tech: { type: String, required: true },
})
</script>

<template>
  <span
    class="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md border"
    :style="{
      backgroundColor: 'rgba(99,102,241,0.1)',
      color: '#818cf8',
      borderColor: 'rgba(99,102,241,0.25)',
    }"
  >
    {{ tech }}
  </span>
</template>
