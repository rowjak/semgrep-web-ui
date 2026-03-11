import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { parseSemgrepJson } from '../utils/parser'

const STORAGE_KEY = 'semgrep-dashboard'

function loadFromStorage() {
    try {
        const data = localStorage.getItem(STORAGE_KEY)
        if (data) return JSON.parse(data)
    } catch (e) {
        console.warn('Failed to load from localStorage:', e)
    }
    return null
}

function saveToStorage(state) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (e) {
        console.warn('Failed to save to localStorage:', e)
    }
}

export const useFindingsStore = defineStore('findings', () => {
    // ── Multi-file management ──
    const savedFiles = ref([]) // [{ id, name, uploadedAt, data (raw JSON) }]
    const activeFileId = ref(null)

    // ── Current active file state (parsed) ──
    const rawData = ref(null)
    const fileName = ref('')
    const isLoaded = ref(false)
    const version = ref('')
    const results = ref([])
    const errors = ref([])
    const paths = ref({ scanned: [], skipped: [] })
    const stats = ref(null)
    const filterOptions = ref(null)
    const groupedByRule = ref([])

    // ── Filter state ──
    const searchQuery = ref('')
    const selectedSeverities = ref([])
    const selectedConfidences = ref([])
    const selectedTechnologies = ref([])
    const selectedVulnClasses = ref([])
    const selectedEngines = ref([])
    const selectedSubcategories = ref([])
    const selectedFile = ref('')

    // ── Theme ──
    const isDarkMode = ref(true)

    // ── Initialize from localStorage ──
    function initFromStorage() {
        const stored = loadFromStorage()
        if (!stored) return

        savedFiles.value = stored.savedFiles || []
        activeFileId.value = stored.activeFileId || null
        isDarkMode.value = stored.isDarkMode !== undefined ? stored.isDarkMode : true
        document.documentElement.classList.toggle('light', !isDarkMode.value)

        // Restore active file if exists
        if (activeFileId.value) {
            const file = savedFiles.value.find(f => f.id === activeFileId.value)
            if (file) {
                _parseAndSet(file.data, file.name)
            }
        }
    }

    // ── Persist to localStorage (debounced) ──
    let saveTimer = null
    function persistState() {
        clearTimeout(saveTimer)
        saveTimer = setTimeout(() => {
            saveToStorage({
                savedFiles: savedFiles.value,
                activeFileId: activeFileId.value,
                isDarkMode: isDarkMode.value,
            })
        }, 300)
    }

    // Watch for changes that need persisting
    watch([savedFiles, activeFileId, isDarkMode], () => persistState(), { deep: true })

    // Internal: parse JSON and populate reactive state
    function _parseAndSet(jsonData, name) {
        const parsed = parseSemgrepJson(jsonData)
        rawData.value = jsonData
        fileName.value = name
        version.value = parsed.version
        results.value = parsed.results
        errors.value = parsed.errors
        paths.value = parsed.paths
        stats.value = parsed.stats
        filterOptions.value = parsed.filterOptions
        groupedByRule.value = parsed.groupedByRule
        isLoaded.value = true
        clearFilters()
    }

    // ── Load data (upload or sample) ──
    function loadData(jsonData, name = 'semgrep-results.json') {
        // Generate unique id
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

        // Check if file already exists by name
        const existingIdx = savedFiles.value.findIndex(f => f.name === name)
        if (existingIdx !== -1) {
            // Update existing
            savedFiles.value[existingIdx].data = jsonData
            savedFiles.value[existingIdx].uploadedAt = new Date().toISOString()
            activeFileId.value = savedFiles.value[existingIdx].id
        } else {
            // Add new
            savedFiles.value.push({
                id,
                name,
                uploadedAt: new Date().toISOString(),
                data: jsonData,
            })
            activeFileId.value = id
        }

        _parseAndSet(jsonData, name)
    }

    // ── Switch active file ──
    function switchFile(fileId) {
        const file = savedFiles.value.find(f => f.id === fileId)
        if (file) {
            activeFileId.value = fileId
            _parseAndSet(file.data, file.name)
        }
    }

    // ── Delete a saved file ──
    function deleteFile(fileId) {
        const idx = savedFiles.value.findIndex(f => f.id === fileId)
        if (idx === -1) return

        savedFiles.value.splice(idx, 1)

        // If deleting active file, switch to another or clear
        if (activeFileId.value === fileId) {
            if (savedFiles.value.length > 0) {
                switchFile(savedFiles.value[0].id)
            } else {
                clearData()
            }
        }
    }

    // ── Clear current data ──
    function clearData() {
        rawData.value = null
        fileName.value = ''
        isLoaded.value = false
        version.value = ''
        results.value = []
        errors.value = []
        paths.value = { scanned: [], skipped: [] }
        stats.value = null
        filterOptions.value = null
        groupedByRule.value = []
        activeFileId.value = null
        clearFilters()
    }

    // ── Clear filters ──
    function clearFilters() {
        searchQuery.value = ''
        selectedSeverities.value = []
        selectedConfidences.value = []
        selectedTechnologies.value = []
        selectedVulnClasses.value = []
        selectedEngines.value = []
        selectedSubcategories.value = []
        selectedFile.value = ''
    }

    // ── Filtered results ──
    const filteredResults = computed(() => {
        let filtered = results.value

        if (searchQuery.value) {
            const q = searchQuery.value.toLowerCase()
            filtered = filtered.filter(r =>
                (r.path || '').toLowerCase().includes(q) ||
                (r.check_id || '').toLowerCase().includes(q) ||
                (r.extra?.message || '').toLowerCase().includes(q)
            )
        }

        if (selectedSeverities.value.length > 0) {
            filtered = filtered.filter(r => selectedSeverities.value.includes(r.extra?.severity))
        }

        if (selectedConfidences.value.length > 0) {
            filtered = filtered.filter(r => selectedConfidences.value.includes(r.extra?.metadata?.confidence))
        }

        if (selectedTechnologies.value.length > 0) {
            filtered = filtered.filter(r => {
                const techs = r.extra?.metadata?.technology || []
                return selectedTechnologies.value.some(t => techs.includes(t))
            })
        }

        if (selectedVulnClasses.value.length > 0) {
            filtered = filtered.filter(r => {
                const vcs = r.extra?.metadata?.vulnerability_class || []
                return selectedVulnClasses.value.some(vc => vcs.includes(vc))
            })
        }

        if (selectedEngines.value.length > 0) {
            filtered = filtered.filter(r => selectedEngines.value.includes(r.extra?.engine_kind))
        }

        if (selectedSubcategories.value.length > 0) {
            filtered = filtered.filter(r => {
                const subs = r.extra?.metadata?.subcategory || []
                return selectedSubcategories.value.some(s => subs.includes(s))
            })
        }

        if (selectedFile.value) {
            filtered = filtered.filter(r => r.path === selectedFile.value)
        }

        return filtered
    })

    // ── Filtered grouped by rule ──
    const filteredGroupedByRule = computed(() => {
        const groups = {}
        filteredResults.value.forEach(r => {
            const ruleId = r.check_id || 'unknown'
            if (!groups[ruleId]) {
                groups[ruleId] = {
                    ruleId,
                    ruleName: ruleId.split('.').pop() || ruleId,
                    severity: r.extra?.severity || 'INFO',
                    message: r.extra?.message || '',
                    technology: r.extra?.metadata?.technology || [],
                    findings: [],
                }
            }
            groups[ruleId].findings.push(r)
        })
        const order = { CRITICAL: 0, ERROR: 1, WARNING: 2, INFO: 3 }
        return Object.values(groups).sort((a, b) => (order[a.severity] ?? 4) - (order[b.severity] ?? 4))
    })

    // ── Has active filters ──
    const hasActiveFilters = computed(() => {
        return searchQuery.value !== '' ||
            selectedSeverities.value.length > 0 ||
            selectedConfidences.value.length > 0 ||
            selectedTechnologies.value.length > 0 ||
            selectedVulnClasses.value.length > 0 ||
            selectedEngines.value.length > 0 ||
            selectedSubcategories.value.length > 0 ||
            selectedFile.value !== ''
    })

    // ── Toggle theme ──
    function toggleTheme() {
        isDarkMode.value = !isDarkMode.value
        document.documentElement.classList.toggle('light', !isDarkMode.value)
    }

    return {
        // Multi-file
        savedFiles, activeFileId,
        switchFile, deleteFile,

        // Current file
        rawData, fileName, isLoaded,
        version, results, errors, paths, stats, filterOptions, groupedByRule,

        // Filters
        searchQuery, selectedSeverities, selectedConfidences, selectedTechnologies,
        selectedVulnClasses, selectedEngines, selectedSubcategories, selectedFile,

        // Theme
        isDarkMode,

        // Actions
        initFromStorage, loadData, clearData, clearFilters, toggleTheme,

        // Getters
        filteredResults, filteredGroupedByRule, hasActiveFilters,
    }
})
