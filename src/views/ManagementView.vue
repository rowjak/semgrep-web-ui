<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useFindingsStore } from '../stores/findings'
import SeverityBadge from '../components/common/SeverityBadge.vue'
import { parseSemgrepJson } from '../utils/parser'

const store = useFindingsStore()
const router = useRouter()
const confirmDeleteId = ref(null)

function formatDate(iso) {
    const d = new Date(iso)
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function getFileStats(file) {
    try {
        const parsed = parseSemgrepJson(file.data)
        return parsed.stats
    } catch {
        return null
    }
}

function activateFile(id) {
    store.switchFile(id)
    router.push('/dashboard')
}

function confirmDelete(id) {
    confirmDeleteId.value = id
}

function doDelete(id) {
    store.deleteFile(id)
    confirmDeleteId.value = null
}

function cancelDelete() {
    confirmDeleteId.value = null
}

function formatSize(data) {
    const bytes = new Blob([JSON.stringify(data)]).size
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}
</script>

<template>
    <div class="space-y-6 animate-fade-in">
        <!-- Header -->
        <div class="flex items-center justify-between">
            <div>
                <h1 class="text-lg font-bold" :style="{ color: 'var(--text-primary)' }">Scan Files</h1>
                <p class="text-sm mt-0.5" :style="{ color: 'var(--text-tertiary)' }">
                    Manage your uploaded Semgrep JSON scan results
                </p>
            </div>
            <button @click="router.push('/')"
                class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-indigo-500 text-white hover:bg-indigo-600 transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                Upload New
            </button>
        </div>

        <!-- File List -->
        <div v-if="store.savedFiles.length > 0" class="space-y-3">
            <div v-for="file in store.savedFiles" :key="file.id"
                class="rounded-xl border p-5 transition-all hover:border-indigo-500/30"
                :class="file.id === store.activeFileId ? 'ring-1 ring-indigo-500/40' : ''"
                :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: file.id === store.activeFileId ? 'rgba(99,102,241,0.4)' : 'var(--border-color)' }">
                <div class="flex items-start gap-4">
                    <!-- File Icon -->
                    <div class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                        :style="{ backgroundColor: 'var(--bg-tertiary)' }">
                        <span class="text-xl">📄</span>
                    </div>

                    <!-- File Info -->
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1">
                            <h3 class="text-sm font-semibold truncate" :style="{ color: 'var(--text-primary)' }">{{
                                file.name }}</h3>
                            <span v-if="file.id === store.activeFileId"
                                class="text-xs px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 font-medium shrink-0">
                                Active
                            </span>
                        </div>
                        <p class="text-xs" :style="{ color: 'var(--text-tertiary)' }">
                            Uploaded {{ formatDate(file.uploadedAt) }} · {{ formatSize(file.data) }}
                        </p>

                        <!-- Stats row -->
                        <div v-if="getFileStats(file)" class="flex flex-wrap items-center gap-3 mt-3">
                            <span class="text-xs font-medium" :style="{ color: 'var(--text-secondary)' }">
                                {{ getFileStats(file).total }} findings
                            </span>
                            <div class="flex items-center gap-1.5">
                                <template v-for="sev in ['CRITICAL', 'ERROR', 'WARNING', 'INFO']" :key="sev">
                                    <span v-if="getFileStats(file).severityCounts[sev] > 0"
                                        class="flex items-center gap-1">
                                        <SeverityBadge :severity="sev" size="sm" />
                                        <span class="text-xs font-medium" :style="{ color: 'var(--text-secondary)' }">{{
                                            getFileStats(file).severityCounts[sev] }}</span>
                                    </span>
                                </template>
                            </div>
                            <span class="text-xs" :style="{ color: 'var(--text-tertiary)' }">
                                {{ getFileStats(file).filesAffected }} files · {{ getFileStats(file).rulesTriggered }}
                                rules
                            </span>
                        </div>
                    </div>

                    <!-- Actions -->
                    <div class="flex items-center gap-2 shrink-0">
                        <button v-if="file.id !== store.activeFileId" @click="activateFile(file.id)"
                            class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20">
                            Open
                        </button>
                        <button v-else @click="router.push('/dashboard')"
                            class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20">
                            View Dashboard
                        </button>

                        <!-- Delete -->
                        <button v-if="confirmDeleteId !== file.id" @click="confirmDelete(file.id)"
                            class="p-1.5 rounded-lg transition-colors hover:bg-red-500/10"
                            :style="{ color: 'var(--text-tertiary)' }" title="Delete">
                            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                        <div v-else class="flex items-center gap-1">
                            <button @click="doDelete(file.id)"
                                class="px-2 py-1 rounded text-xs font-medium bg-red-500/15 text-red-400 hover:bg-red-500/25 transition-colors">
                                Delete
                            </button>
                            <button @click="cancelDelete"
                                class="px-2 py-1 rounded text-xs font-medium transition-colors hover:bg-white/5"
                                :style="{ color: 'var(--text-tertiary)' }">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Empty state -->
        <div v-else class="text-center py-20 rounded-xl border"
            :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
            <p class="text-4xl mb-3">📁</p>
            <p class="text-sm font-medium" :style="{ color: 'var(--text-secondary)' }">No scan files yet</p>
            <p class="text-xs mt-1" :style="{ color: 'var(--text-tertiary)' }">Upload a Semgrep JSON file to get started
            </p>
            <button @click="router.push('/')"
                class="mt-4 px-4 py-2 rounded-xl text-sm font-medium bg-indigo-500 text-white hover:bg-indigo-600 transition-colors">
                Upload File
            </button>
        </div>

        <!-- Storage info -->
        <div v-if="store.savedFiles.length > 0" class="text-center">
            <p class="text-xs" :style="{ color: 'var(--text-tertiary)' }">
                💾 Data is stored in your browser's localStorage and will persist across refreshes
            </p>
        </div>
    </div>
</template>
