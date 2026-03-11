<script setup>
defineProps({
  trace: { type: Object, required: true },
})

function getLocation(locData) {
  if (!locData) return null
  // trace format: ["CliLoc", [{ path, start, end }, "content"]]
  if (Array.isArray(locData) && locData.length >= 2) {
    const inner = locData[1]
    if (Array.isArray(inner) && inner.length >= 2) {
      return {
        path: inner[0]?.path || '',
        line: inner[0]?.start?.line || '?',
        content: inner[1] || '',
      }
    }
  }
  return null
}
</script>

<template>
  <div class="space-y-0">
    <!-- Source -->
    <div v-if="getLocation(trace.taint_source)" class="flex items-start gap-3">
      <div class="flex flex-col items-center">
        <div class="w-3 h-3 rounded-full bg-emerald-500 shrink-0 mt-1.5"></div>
        <div class="w-0.5 flex-1 min-h-6" :style="{ backgroundColor: 'var(--border-color)' }"></div>
      </div>
      <div class="pb-4">
        <span class="text-xs font-semibold text-emerald-400">SOURCE</span>
        <p class="text-xs mt-0.5" :style="{ color: 'var(--text-secondary)' }">
          {{ getLocation(trace.taint_source).path }}:<span class="text-emerald-400">{{ getLocation(trace.taint_source).line }}</span>
        </p>
        <code class="text-xs font-mono mt-1 block px-2 py-1 rounded" :style="{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }">
          {{ getLocation(trace.taint_source).content }}
        </code>
      </div>
    </div>

    <!-- Intermediates -->
    <div v-for="(iv, idx) in (trace.intermediate_vars || [])" :key="idx" class="flex items-start gap-3">
      <div class="flex flex-col items-center">
        <div class="w-3 h-3 rounded-full bg-blue-500 shrink-0 mt-1.5"></div>
        <div class="w-0.5 flex-1 min-h-6" :style="{ backgroundColor: 'var(--border-color)' }"></div>
      </div>
      <div class="pb-4">
        <span class="text-xs font-semibold text-blue-400">INTERMEDIATE</span>
        <p class="text-xs mt-0.5" :style="{ color: 'var(--text-secondary)' }">
          {{ iv.location?.path || '' }}:<span class="text-blue-400">{{ iv.location?.start?.line || '?' }}</span>
        </p>
        <code class="text-xs font-mono mt-1 block px-2 py-1 rounded" :style="{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }">
          {{ iv.content }}
        </code>
      </div>
    </div>

    <!-- Sink -->
    <div v-if="getLocation(trace.taint_sink)" class="flex items-start gap-3">
      <div class="flex flex-col items-center">
        <div class="w-3 h-3 rounded-full bg-red-500 shrink-0 mt-1.5"></div>
      </div>
      <div>
        <span class="text-xs font-semibold text-red-400">SINK</span>
        <p class="text-xs mt-0.5" :style="{ color: 'var(--text-secondary)' }">
          {{ getLocation(trace.taint_sink).path }}:<span class="text-red-400">{{ getLocation(trace.taint_sink).line }}</span>
        </p>
        <code class="text-xs font-mono mt-1 block px-2 py-1 rounded max-w-md truncate" :style="{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }">
          {{ getLocation(trace.taint_sink).content }}
        </code>
      </div>
    </div>
  </div>
</template>
