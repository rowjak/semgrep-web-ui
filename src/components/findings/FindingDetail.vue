<script setup>
import { defineEmits } from 'vue'
import SeverityBadge from '../common/SeverityBadge.vue'
import TechBadge from '../common/TechBadge.vue'
import DataflowTrace from './DataflowTrace.vue'

const props = defineProps({
  finding: { type: Object, required: true },
})

const emit = defineEmits(['close'])

const levelDots = { HIGH: 3, MEDIUM: 2, LOW: 1 }

function getLevelColor(level) {
  if (level === 'HIGH') return '#ef4444'
  if (level === 'MEDIUM') return '#eab308'
  return '#3b82f6'
}
</script>

<template>
  <!-- Backdrop -->
  <div class="fixed inset-0 z-50 flex justify-end" @click.self="emit('close')">
    <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="emit('close')"></div>

    <!-- Panel -->
    <div
      class="relative w-full max-w-2xl h-full overflow-y-auto animate-slide-in-right"
      :style="{ backgroundColor: 'var(--bg-primary)' }"
    >
      <!-- Header -->
      <div class="sticky top-0 z-10 flex items-center justify-between p-4 border-b" :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
        <div class="flex items-center gap-3 min-w-0">
          <SeverityBadge :severity="finding.extra?.severity || 'INFO'" />
          <h2 class="text-sm font-semibold truncate" :style="{ color: 'var(--text-primary)' }">
            {{ finding.check_id?.split('.').pop() || 'Unknown Rule' }}
          </h2>
        </div>
        <button @click="emit('close')" class="p-1.5 rounded-lg hover:bg-white/10 transition-colors shrink-0" :style="{ color: 'var(--text-tertiary)' }">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="p-5 space-y-5">
        <!-- Code Snippet -->
        <div>
          <h3 class="text-xs font-semibold mb-2" :style="{ color: 'var(--text-tertiary)' }">CODE</h3>
          <div class="rounded-lg overflow-hidden border" :style="{ borderColor: 'var(--border-color)' }">
            <div class="flex items-center gap-2 px-3 py-1.5 text-xs" :style="{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }">
              <span>{{ finding.path }}</span>
              <span>:</span>
              <span>{{ finding.start?.line }}</span>
            </div>
            <pre class="p-4 text-xs overflow-x-auto" :style="{ backgroundColor: 'var(--bg-secondary)' }"><code class="font-mono" :style="{ color: 'var(--text-primary)' }">{{ (finding.extra?.lines || '').trim() }}</code></pre>
          </div>
        </div>

        <!-- File Info -->
        <div>
          <h3 class="text-xs font-semibold mb-2" :style="{ color: 'var(--text-tertiary)' }">FILE INFO</h3>
          <div class="text-sm" :style="{ color: 'var(--text-secondary)' }">
            <p><span class="font-medium" :style="{ color: 'var(--text-primary)' }">Path:</span> {{ finding.path }}</p>
            <p><span class="font-medium" :style="{ color: 'var(--text-primary)' }">Range:</span> {{ finding.start?.line }}:{{ finding.start?.col }} → {{ finding.end?.line }}:{{ finding.end?.col }}</p>
          </div>
        </div>

        <!-- Message -->
        <div>
          <h3 class="text-xs font-semibold mb-2" :style="{ color: 'var(--text-tertiary)' }">MESSAGE</h3>
          <p class="text-sm leading-relaxed" :style="{ color: 'var(--text-secondary)' }">{{ finding.extra?.message }}</p>
        </div>

        <!-- Fix -->
        <div v-if="finding.extra?.fix">
          <h3 class="text-xs font-semibold mb-2 text-emerald-400">🔧 AUTOFIX AVAILABLE</h3>
          <pre class="p-3 rounded-lg text-xs font-mono border" :style="{ backgroundColor: 'rgba(16,185,129,0.05)', borderColor: 'rgba(16,185,129,0.2)', color: '#10b981' }"><code>{{ finding.extra.fix }}</code></pre>
        </div>

        <!-- Metadata -->
        <div>
          <h3 class="text-xs font-semibold mb-3" :style="{ color: 'var(--text-tertiary)' }">METADATA</h3>
          <div class="space-y-3">
            <!-- CWE -->
            <div v-if="(finding.extra?.metadata?.cwe || []).length > 0">
              <label class="text-xs font-medium block mb-1.5" :style="{ color: 'var(--text-tertiary)' }">CWE</label>
              <div class="flex flex-wrap gap-1.5">
                <span v-for="cwe in finding.extra.metadata.cwe" :key="cwe" class="px-2 py-0.5 text-xs rounded-md border" :style="{ backgroundColor: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.2)', color: '#f87171' }">
                  {{ cwe }}
                </span>
              </div>
            </div>

            <!-- OWASP -->
            <div v-if="(finding.extra?.metadata?.owasp || []).length > 0">
              <label class="text-xs font-medium block mb-1.5" :style="{ color: 'var(--text-tertiary)' }">OWASP</label>
              <div class="flex flex-wrap gap-1.5">
                <span v-for="owasp in finding.extra.metadata.owasp" :key="owasp" class="px-2 py-0.5 text-xs rounded-md border" :style="{ backgroundColor: 'rgba(249,115,22,0.08)', borderColor: 'rgba(249,115,22,0.2)', color: '#fb923c' }">
                  {{ owasp }}
                </span>
              </div>
            </div>

            <!-- Vulnerability Class -->
            <div v-if="(finding.extra?.metadata?.vulnerability_class || []).length > 0">
              <label class="text-xs font-medium block mb-1.5" :style="{ color: 'var(--text-tertiary)' }">Vulnerability Class</label>
              <div class="flex flex-wrap gap-1.5">
                <span v-for="vc in finding.extra.metadata.vulnerability_class" :key="vc" class="px-2 py-0.5 text-xs rounded-md border" :style="{ backgroundColor: 'rgba(139,92,246,0.08)', borderColor: 'rgba(139,92,246,0.2)', color: '#a78bfa' }">
                  {{ vc }}
                </span>
              </div>
            </div>

            <!-- Confidence / Likelihood / Impact -->
            <div class="flex flex-wrap gap-6">
              <div v-for="key in ['confidence', 'likelihood', 'impact']" :key="key" v-show="finding.extra?.metadata?.[key]">
                <label class="text-xs font-medium block mb-1.5 capitalize" :style="{ color: 'var(--text-tertiary)' }">{{ key }}</label>
                <div class="flex items-center gap-1">
                  <div v-for="i in 3" :key="i" class="w-2.5 h-2.5 rounded-full" :style="{
                    backgroundColor: i <= (levelDots[finding.extra?.metadata?.[key]] || 0) ? getLevelColor(finding.extra?.metadata?.[key]) : 'var(--bg-tertiary)'
                  }"></div>
                  <span class="text-xs ml-1 font-medium" :style="{ color: getLevelColor(finding.extra?.metadata?.[key]) }">
                    {{ finding.extra?.metadata?.[key] }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Technology -->
            <div v-if="(finding.extra?.metadata?.technology || []).length > 0">
              <label class="text-xs font-medium block mb-1.5" :style="{ color: 'var(--text-tertiary)' }">Technology</label>
              <div class="flex flex-wrap gap-1.5">
                <TechBadge v-for="tech in finding.extra.metadata.technology" :key="tech" :tech="tech" />
              </div>
            </div>

            <!-- References -->
            <div v-if="(finding.extra?.metadata?.references || []).length > 0">
              <label class="text-xs font-medium block mb-1.5" :style="{ color: 'var(--text-tertiary)' }">References</label>
              <div class="space-y-1">
                <a v-for="ref in finding.extra.metadata.references" :key="ref" :href="ref" target="_blank" class="text-xs text-indigo-400 hover:text-indigo-300 block truncate transition-colors">
                  {{ ref }}
                </a>
              </div>
            </div>

            <!-- Semgrep Rule -->
            <div v-if="finding.extra?.metadata?.shortlink">
              <a :href="finding.extra.metadata.shortlink" target="_blank" class="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                🔗 View Rule on Semgrep
              </a>
            </div>
          </div>
        </div>

        <!-- Dataflow Trace -->
        <div v-if="finding.extra?.dataflow_trace">
          <h3 class="text-xs font-semibold mb-3" :style="{ color: 'var(--text-tertiary)' }">DATAFLOW TRACE</h3>
          <div class="p-4 rounded-lg border" :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
            <DataflowTrace :trace="finding.extra.dataflow_trace" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
