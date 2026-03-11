<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useFindingsStore } from '../../stores/findings'
import SeverityBadge from '../common/SeverityBadge.vue'
import TechBadge from '../common/TechBadge.vue'

const props = defineProps({
  group: { type: Object, required: true },
})

const store = useFindingsStore()
const router = useRouter()
const isExpanded = ref(true)

function openDetail(finding) {
  const idx = store.results.indexOf(finding)
  router.push(`/findings/${idx}`)
}
</script>

<template>
  <div class="rounded-xl border overflow-hidden transition-all"
    :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
    <!-- Group Header -->
    <button @click="isExpanded = !isExpanded"
      class="w-full flex items-center gap-3 p-4 text-left hover:bg-white/2 transition-colors">
      <svg class="w-4 h-4 transition-transform shrink-0" :class="isExpanded ? 'rotate-90' : ''"
        :style="{ color: 'var(--text-tertiary)' }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
      </svg>

      <SeverityBadge :severity="group.severity" />

      <div class="min-w-0 flex-1">
        <h3 class="text-sm font-semibold truncate" :style="{ color: 'var(--text-primary)' }">
          {{ group.ruleName }}
        </h3>
        <p class="text-xs mt-0.5 line-clamp-1" :style="{ color: 'var(--text-tertiary)' }">
          {{ group.message }}
        </p>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <TechBadge v-for="tech in group.technology.slice(0, 2)" :key="tech" :tech="tech" />
        <span class="text-xs font-semibold px-2 py-0.5 rounded-full"
          :style="{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }">
          {{ group.findings.length }}
        </span>
      </div>
    </button>

    <!-- Findings List -->
    <transition name="collapse">
      <div v-if="isExpanded" class="border-t divide-y" :style="{ borderColor: 'var(--border-color)' }">
        <div v-for="finding in group.findings" :key="finding.fingerprint || finding.path + finding.start?.line"
          @click="openDetail(finding)"
          class="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/3 transition-colors"
          :style="{ borderColor: 'var(--border-color)' }">
          <div class="min-w-0 flex-1">
            <p class="text-sm font-mono truncate" :style="{ color: 'var(--text-primary)' }">
              {{ finding.path }}
              <span class="text-indigo-400">:{{ finding.start?.line }}</span>
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="text-xs font-medium px-1.5 py-0.5 rounded" :style="{
              backgroundColor: finding.extra?.engine_kind === 'PRO' ? 'rgba(99,102,241,0.1)' : 'rgba(20,184,166,0.1)',
              color: finding.extra?.engine_kind === 'PRO' ? '#818cf8' : '#5eead4',
            }">
              {{ finding.extra?.engine_kind || 'OSS' }}
            </span>
            <svg class="w-4 h-4" :style="{ color: 'var(--text-tertiary)' }" fill="none" viewBox="0 0 24 24"
              stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.collapse-enter-active,
.collapse-leave-active {
  transition: all 0.2s ease;
  overflow: hidden;
}

.collapse-enter-from,
.collapse-leave-to {
  opacity: 0;
  max-height: 0;
}

.collapse-enter-to,
.collapse-leave-from {
  max-height: 2000px;
}

.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
