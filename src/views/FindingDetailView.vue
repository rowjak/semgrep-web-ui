<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFindingsStore } from '../stores/findings'
import SeverityBadge from '../components/common/SeverityBadge.vue'
import TechBadge from '../components/common/TechBadge.vue'
import DataflowTrace from '../components/findings/DataflowTrace.vue'

const route = useRoute()
const router = useRouter()
const store = useFindingsStore()

if (!store.isLoaded) router.push('/')

const finding = computed(() => {
    const idx = parseInt(route.params.index)
    return store.results[idx] || null
})

const ruleName = computed(() => {
    if (!finding.value) return ''
    const parts = (finding.value.check_id || '').split('.')
    return parts[parts.length - 1] || finding.value.check_id
})

// Find prev/next findings from the same rule
const siblings = computed(() => {
    if (!finding.value) return { prev: null, next: null }
    const ruleId = finding.value.check_id
    const sameRule = store.results
        .map((r, i) => ({ r, i }))
        .filter(x => x.r.check_id === ruleId)
    const currentIdx = parseInt(route.params.index)
    const pos = sameRule.findIndex(x => x.i === currentIdx)
    return {
        prev: pos > 0 ? sameRule[pos - 1].i : null,
        next: pos < sameRule.length - 1 ? sameRule[pos + 1].i : null,
    }
})

const levelDots = { HIGH: 3, MEDIUM: 2, LOW: 1 }

function getLevelColor(level) {
    if (level === 'HIGH') return '#ef4444'
    if (level === 'MEDIUM') return '#eab308'
    return '#3b82f6'
}

// ── Code Viewer ──
const codeWrap = ref(true)
const codeCopied = ref(false)

const codeLines = computed(() => {
    if (!finding.value) return []
    return (finding.value.extra?.lines || '').trimEnd().split('\n')
})

function isVulnerableLine(idx) {
    if (!finding.value) return false
    const startLine = finding.value.start?.line || 0
    const endLine = finding.value.end?.line || 0
    const lineNum = startLine + idx
    return lineNum >= startLine && lineNum <= endLine
}

function copyCode() {
    const text = (finding.value?.extra?.lines || '').trim()
    navigator.clipboard.writeText(text).then(() => {
        codeCopied.value = true
        setTimeout(() => codeCopied.value = false, 2000)
    })
}
</script>

<template>
    <div v-if="finding" class="animate-fade-in">
        <!-- Back button + Title -->
        <div class="flex items-center gap-3 mb-6">
            <button @click="router.push('/findings')"
                class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors hover:bg-white/5"
                :style="{ color: 'var(--text-secondary)' }">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
                Back to Findings
            </button>
        </div>

        <!-- Header -->
        <div class="rounded-xl border p-6 mb-6"
            :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
            <div class="flex items-start justify-between gap-4 mb-4">
                <div class="flex items-center gap-3">
                    <SeverityBadge :severity="finding.extra?.severity || 'INFO'" size="md" />
                    <h1 class="text-xl font-bold" :style="{ color: 'var(--text-primary)' }">{{ ruleName }}</h1>
                </div>
                <div class="flex items-center gap-2">
                    <button v-if="siblings.prev !== null" @click="router.push(`/findings/${siblings.prev}`)"
                        class="px-2 py-1.5 rounded-lg border text-xs font-medium transition-colors hover:bg-white/5"
                        :style="{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }">
                        ← Prev
                    </button>
                    <button v-if="siblings.next !== null" @click="router.push(`/findings/${siblings.next}`)"
                        class="px-2 py-1.5 rounded-lg border text-xs font-medium transition-colors hover:bg-white/5"
                        :style="{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }">
                        Next →
                    </button>
                </div>
            </div>
            <p class="text-sm font-mono mb-2" :style="{ color: 'var(--text-secondary)' }">
                {{ finding.check_id }}
            </p>
            <div class="flex flex-wrap items-center gap-2 mt-3">
                <TechBadge v-for="tech in (finding.extra?.metadata?.technology || [])" :key="tech" :tech="tech" />
                <span class="text-xs font-medium px-1.5 py-0.5 rounded" :style="{
                    backgroundColor: finding.extra?.engine_kind === 'PRO' ? 'rgba(99,102,241,0.1)' : 'rgba(20,184,166,0.1)',
                    color: finding.extra?.engine_kind === 'PRO' ? '#818cf8' : '#5eead4',
                }">{{ finding.extra?.engine_kind || 'OSS' }}</span>
            </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Main Content (2 cols) -->
            <div class="lg:col-span-2 space-y-6">
                <!-- Message -->
                <div class="rounded-xl border p-5"
                    :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
                    <h2 class="text-xs font-semibold mb-3 uppercase tracking-wider"
                        :style="{ color: 'var(--text-tertiary)' }">Description</h2>
                    <p class="text-sm leading-relaxed" :style="{ color: 'var(--text-secondary)' }">{{
                        finding.extra?.message }}</p>
                </div>

                <!-- Code Viewer -->
                <div class="rounded-xl border overflow-hidden"
                    :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
                    <!-- Toolbar -->
                    <div class="flex items-center justify-between px-4 py-2.5 border-b"
                        :style="{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)' }">
                        <div class="flex items-center gap-3">
                            <h2 class="text-xs font-semibold uppercase tracking-wider"
                                :style="{ color: 'var(--text-tertiary)' }">Vulnerable Code</h2>
                            <span class="text-xs px-2 py-0.5 rounded-md font-mono"
                                :style="{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }">
                                Line {{ finding.start?.line }}–{{ finding.end?.line }}
                            </span>
                        </div>
                        <div class="flex items-center gap-2">
                            <button @click="codeWrap = !codeWrap"
                                class="flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-colors"
                                :class="codeWrap ? 'bg-indigo-500/15 text-indigo-400' : 'hover:bg-white/5'"
                                :style="!codeWrap ? { color: 'var(--text-tertiary)' } : {}">
                                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M4 6h16M4 12h8m-8 6h16" />
                                </svg>
                                Wrap
                            </button>
                            <button @click="copyCode"
                                class="flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-colors hover:bg-white/5"
                                :style="{ color: codeCopied ? '#10b981' : 'var(--text-tertiary)' }">
                                <svg v-if="!codeCopied" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24"
                                    stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                <svg v-else class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M5 13l4 4L19 7" />
                                </svg>
                                {{ codeCopied ? 'Copied!' : 'Copy' }}
                            </button>
                        </div>
                    </div>
                    <!-- File path bar -->
                    <div class="flex items-center gap-2 px-4 py-1.5 border-b text-xs font-mono"
                        :style="{ borderColor: 'var(--border-color)', color: 'var(--text-tertiary)', backgroundColor: 'var(--bg-secondary)' }">
                        <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        {{ finding.path }}
                    </div>
                    <!-- Code lines -->
                    <div class="code-viewer" :class="{ 'code-wrap': codeWrap }">
                        <table class="w-full">
                            <tbody>
                                <tr v-for="(line, idx) in codeLines" :key="idx" class="code-line"
                                    :class="{ 'code-line-highlight': isVulnerableLine(idx) }">
                                    <td class="code-gutter select-none text-right align-top px-3 py-0.5"
                                        :style="{ color: isVulnerableLine(idx) ? '#ef4444' : 'var(--text-tertiary)' }">
                                        <span class="text-xs font-mono leading-6">{{ (finding.start?.line || 1) + idx
                                            }}</span>
                                    </td>
                                    <td class="code-content py-0.5 pr-4">
                                        <code class="text-sm font-mono leading-6"
                                            :style="{ color: 'var(--text-primary)' }">{{ line || ' ' }}</code>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Autofix -->
                <div v-if="finding.extra?.fix" class="rounded-xl border overflow-hidden"
                    :style="{ borderColor: 'rgba(16,185,129,0.3)' }">
                    <div class="px-5 py-3 border-b"
                        :style="{ backgroundColor: 'rgba(16,185,129,0.05)', borderColor: 'rgba(16,185,129,0.2)' }">
                        <h2 class="text-xs font-semibold uppercase tracking-wider text-emerald-400">🔧 Suggested Fix
                        </h2>
                    </div>
                    <pre class="p-5 text-sm font-mono overflow-x-auto"
                        :style="{ backgroundColor: 'rgba(16,185,129,0.03)', color: '#10b981' }"><code>{{ finding.extra.fix }}</code></pre>
                </div>

                <!-- Dataflow Trace -->
                <div v-if="finding.extra?.dataflow_trace" class="rounded-xl border p-5"
                    :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
                    <h2 class="text-xs font-semibold mb-4 uppercase tracking-wider"
                        :style="{ color: 'var(--text-tertiary)' }">Dataflow Trace (Taint Analysis)</h2>
                    <DataflowTrace :trace="finding.extra.dataflow_trace" />
                </div>
            </div>

            <!-- Sidebar (1 col) -->
            <div class="space-y-6">
                <!-- File Info -->
                <div class="rounded-xl border p-5"
                    :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
                    <h2 class="text-xs font-semibold mb-3 uppercase tracking-wider"
                        :style="{ color: 'var(--text-tertiary)' }">Location</h2>
                    <div class="space-y-2 text-sm">
                        <div>
                            <label class="text-xs" :style="{ color: 'var(--text-tertiary)' }">File</label>
                            <p class="font-mono text-xs mt-0.5 break-all" :style="{ color: 'var(--text-primary)' }">{{
                                finding.path }}</p>
                        </div>
                        <div class="flex gap-4">
                            <div>
                                <label class="text-xs" :style="{ color: 'var(--text-tertiary)' }">Start</label>
                                <p class="font-mono text-xs mt-0.5" :style="{ color: 'var(--text-primary)' }">L{{
                                    finding.start?.line }}:{{ finding.start?.col }}</p>
                            </div>
                            <div>
                                <label class="text-xs" :style="{ color: 'var(--text-tertiary)' }">End</label>
                                <p class="font-mono text-xs mt-0.5" :style="{ color: 'var(--text-primary)' }">L{{
                                    finding.end?.line }}:{{ finding.end?.col }}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Risk Assessment -->
                <div class="rounded-xl border p-5"
                    :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
                    <h2 class="text-xs font-semibold mb-3 uppercase tracking-wider"
                        :style="{ color: 'var(--text-tertiary)' }">Risk Assessment</h2>
                    <div class="space-y-3">
                        <div v-for="key in ['confidence', 'likelihood', 'impact']" :key="key"
                            v-show="finding.extra?.metadata?.[key]">
                            <label class="text-xs capitalize block mb-1" :style="{ color: 'var(--text-tertiary)' }">{{
                                key }}</label>
                            <div class="flex items-center gap-1.5">
                                <div v-for="i in 3" :key="i" class="w-3 h-3 rounded-full transition-colors" :style="{
                                    backgroundColor: i <= (levelDots[finding.extra?.metadata?.[key]] || 0) ? getLevelColor(finding.extra?.metadata?.[key]) : 'var(--bg-tertiary)'
                                }"></div>
                                <span class="text-xs ml-1 font-semibold"
                                    :style="{ color: getLevelColor(finding.extra?.metadata?.[key]) }">
                                    {{ finding.extra?.metadata?.[key] }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- CWE -->
                <div v-if="(finding.extra?.metadata?.cwe || []).length > 0" class="rounded-xl border p-5"
                    :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
                    <h2 class="text-xs font-semibold mb-3 uppercase tracking-wider"
                        :style="{ color: 'var(--text-tertiary)' }">CWE</h2>
                    <div class="space-y-1.5">
                        <span v-for="cwe in finding.extra.metadata.cwe" :key="cwe"
                            class="block px-3 py-2 text-xs rounded-lg border"
                            :style="{ backgroundColor: 'rgba(239,68,68,0.06)', borderColor: 'rgba(239,68,68,0.15)', color: '#f87171' }">
                            {{ cwe }}
                        </span>
                    </div>
                </div>

                <!-- OWASP -->
                <div v-if="(finding.extra?.metadata?.owasp || []).length > 0" class="rounded-xl border p-5"
                    :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
                    <h2 class="text-xs font-semibold mb-3 uppercase tracking-wider"
                        :style="{ color: 'var(--text-tertiary)' }">OWASP</h2>
                    <div class="space-y-1.5">
                        <span v-for="owasp in finding.extra.metadata.owasp" :key="owasp"
                            class="block px-3 py-2 text-xs rounded-lg border"
                            :style="{ backgroundColor: 'rgba(249,115,22,0.06)', borderColor: 'rgba(249,115,22,0.15)', color: '#fb923c' }">
                            {{ owasp }}
                        </span>
                    </div>
                </div>

                <!-- Vulnerability Class -->
                <div v-if="(finding.extra?.metadata?.vulnerability_class || []).length > 0"
                    class="rounded-xl border p-5"
                    :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
                    <h2 class="text-xs font-semibold mb-3 uppercase tracking-wider"
                        :style="{ color: 'var(--text-tertiary)' }">Vulnerability Class</h2>
                    <div class="space-y-1.5">
                        <span v-for="vc in finding.extra.metadata.vulnerability_class" :key="vc"
                            class="block px-3 py-2 text-xs rounded-lg border"
                            :style="{ backgroundColor: 'rgba(139,92,246,0.06)', borderColor: 'rgba(139,92,246,0.15)', color: '#a78bfa' }">
                            {{ vc }}
                        </span>
                    </div>
                </div>

                <!-- References -->
                <div v-if="(finding.extra?.metadata?.references || []).length > 0" class="rounded-xl border p-5"
                    :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
                    <h2 class="text-xs font-semibold mb-3 uppercase tracking-wider"
                        :style="{ color: 'var(--text-tertiary)' }">References</h2>
                    <div class="space-y-1.5">
                        <a v-for="ref in finding.extra.metadata.references" :key="ref" :href="ref" target="_blank"
                            class="block text-xs text-indigo-400 hover:text-indigo-300 truncate transition-colors">
                            {{ ref }}
                        </a>
                    </div>
                </div>

                <!-- Semgrep Link -->
                <div v-if="finding.extra?.metadata?.shortlink" class="rounded-xl border p-5"
                    :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
                    <a :href="finding.extra.metadata.shortlink" target="_blank"
                        class="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors font-medium">
                        🔗 View Rule on Semgrep
                    </a>
                </div>
            </div>
        </div>
    </div>

    <!-- Not found state -->
    <div v-else class="text-center py-20">
        <p class="text-4xl mb-3">🔍</p>
        <p class="text-sm font-medium" :style="{ color: 'var(--text-secondary)' }">Finding not found</p>
        <button @click="router.push('/findings')" class="mt-3 text-sm text-indigo-400 hover:text-indigo-300">
            ← Back to Findings
        </button>
    </div>
</template>

<style scoped>
.code-viewer {
    overflow-x: auto;
}

.code-viewer table {
    border-collapse: collapse;
}

.code-gutter {
    width: 3.5rem;
    min-width: 3.5rem;
    border-right: 1px solid var(--border-color);
    user-select: none;
}

.code-content {
    padding-left: 1rem;
}

.code-content code {
    white-space: pre;
}

.code-wrap .code-content code {
    white-space: pre-wrap;
    word-break: break-all;
}

.code-line {
    transition: background-color 0.15s;
}

.code-line:hover {
    background-color: rgba(255, 255, 255, 0.02);
}

.code-line-highlight {
    background-color: rgba(239, 68, 68, 0.06);
    border-left: 3px solid #ef4444;
}

.code-line-highlight .code-gutter {
    font-weight: 600;
}
</style>
