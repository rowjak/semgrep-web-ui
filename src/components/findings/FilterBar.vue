<script setup>
import { ref, computed, watch } from 'vue'
import { useFindingsStore } from '../../stores/findings'

const store = useFindingsStore()
const emit = defineEmits(['update:search'])

const localSearch = ref('')
let debounceTimer = null

watch(localSearch, (val) => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    store.searchQuery = val
  }, 300)
})

function toggleFilter(arr, val) {
  const idx = arr.indexOf(val)
  if (idx === -1) arr.push(val)
  else arr.splice(idx, 1)
}

const activeFilterCount = computed(() => {
  let count = 0
  if (store.selectedSeverities.length) count += store.selectedSeverities.length
  if (store.selectedConfidences.length) count += store.selectedConfidences.length
  if (store.selectedTechnologies.length) count += store.selectedTechnologies.length
  if (store.selectedVulnClasses.length) count += store.selectedVulnClasses.length
  if (store.selectedEngines.length) count += store.selectedEngines.length
  if (store.selectedSubcategories.length) count += store.selectedSubcategories.length
  return count
})

const showFilters = ref(false)
</script>

<template>
  <div class="space-y-3">
    <!-- Search + Toggle -->
    <div class="flex items-center gap-3">
      <div class="flex-1 relative">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" :style="{ color: 'var(--text-tertiary)' }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          v-model="localSearch"
          type="text"
          placeholder="Search by file, rule, or message..."
          class="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-indigo-500"
          :style="{
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)',
          }"
        />
      </div>
      <button
        @click="showFilters = !showFilters"
        class="flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors"
        :class="showFilters ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400' : 'hover:bg-white/5'"
        :style="!showFilters ? { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' } : {}"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
        Filters
        <span v-if="activeFilterCount" class="ml-1 w-5 h-5 rounded-full bg-indigo-500 text-white text-xs flex items-center justify-center">{{ activeFilterCount }}</span>
      </button>
    </div>

    <!-- Filter Panel -->
    <transition name="slide">
      <div v-if="showFilters" class="rounded-xl border p-4 space-y-4" :style="{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }">
        <!-- Severity -->
        <div>
          <label class="text-xs font-semibold block mb-2" :style="{ color: 'var(--text-tertiary)' }">Severity</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="sev in (store.filterOptions?.severities || [])"
              :key="sev"
              @click="toggleFilter(store.selectedSeverities, sev)"
              class="px-3 py-1 text-xs font-medium rounded-lg border transition-all"
              :class="store.selectedSeverities.includes(sev)
                ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
                : 'hover:bg-white/5'"
              :style="!store.selectedSeverities.includes(sev) ? { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' } : {}"
            >{{ sev }}</button>
          </div>
        </div>

        <!-- Confidence -->
        <div>
          <label class="text-xs font-semibold block mb-2" :style="{ color: 'var(--text-tertiary)' }">Confidence</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="conf in (store.filterOptions?.confidences || [])"
              :key="conf"
              @click="toggleFilter(store.selectedConfidences, conf)"
              class="px-3 py-1 text-xs font-medium rounded-lg border transition-all"
              :class="store.selectedConfidences.includes(conf)
                ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
                : 'hover:bg-white/5'"
              :style="!store.selectedConfidences.includes(conf) ? { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' } : {}"
            >{{ conf }}</button>
          </div>
        </div>

        <!-- Technology -->
        <div v-if="(store.filterOptions?.technologies || []).length > 0">
          <label class="text-xs font-semibold block mb-2" :style="{ color: 'var(--text-tertiary)' }">Technology</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="tech in store.filterOptions.technologies"
              :key="tech"
              @click="toggleFilter(store.selectedTechnologies, tech)"
              class="px-3 py-1 text-xs font-medium rounded-lg border transition-all"
              :class="store.selectedTechnologies.includes(tech)
                ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
                : 'hover:bg-white/5'"
              :style="!store.selectedTechnologies.includes(tech) ? { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' } : {}"
            >{{ tech }}</button>
          </div>
        </div>

        <!-- Vuln Class -->
        <div v-if="(store.filterOptions?.vulnClasses || []).length > 0">
          <label class="text-xs font-semibold block mb-2" :style="{ color: 'var(--text-tertiary)' }">Vulnerability Class</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="vc in store.filterOptions.vulnClasses"
              :key="vc"
              @click="toggleFilter(store.selectedVulnClasses, vc)"
              class="px-3 py-1 text-xs font-medium rounded-lg border transition-all"
              :class="store.selectedVulnClasses.includes(vc)
                ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
                : 'hover:bg-white/5'"
              :style="!store.selectedVulnClasses.includes(vc) ? { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' } : {}"
            >{{ vc }}</button>
          </div>
        </div>

        <!-- Engine + Subcategory row -->
        <div class="flex flex-wrap gap-6">
          <div>
            <label class="text-xs font-semibold block mb-2" :style="{ color: 'var(--text-tertiary)' }">Engine</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="eng in (store.filterOptions?.engines || [])"
                :key="eng"
                @click="toggleFilter(store.selectedEngines, eng)"
                class="px-3 py-1 text-xs font-medium rounded-lg border transition-all"
                :class="store.selectedEngines.includes(eng)
                  ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
                  : 'hover:bg-white/5'"
                :style="!store.selectedEngines.includes(eng) ? { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' } : {}"
              >{{ eng }}</button>
            </div>
          </div>
          <div>
            <label class="text-xs font-semibold block mb-2" :style="{ color: 'var(--text-tertiary)' }">Subcategory</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="sub in (store.filterOptions?.subcategories || [])"
                :key="sub"
                @click="toggleFilter(store.selectedSubcategories, sub)"
                class="px-3 py-1 text-xs font-medium rounded-lg border transition-all"
                :class="store.selectedSubcategories.includes(sub)
                  ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
                  : 'hover:bg-white/5'"
                :style="!store.selectedSubcategories.includes(sub) ? { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' } : {}"
              >{{ sub }}</button>
            </div>
          </div>
        </div>

        <!-- Clear -->
        <div v-if="store.hasActiveFilters" class="pt-2 border-t" :style="{ borderColor: 'var(--border-color)' }">
          <button
            @click="store.clearFilters()"
            class="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            ✕ Clear All Filters
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.slide-enter-active, .slide-leave-active {
  transition: all 0.2s ease;
}
.slide-enter-from, .slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
