<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useFindingsStore } from '../stores/findings'

const store = useFindingsStore()
const router = useRouter()

const isDragging = ref(false)
const isLoading = ref(false)
const error = ref('')
const toast = ref('')

function handleDragOver(e) {
  e.preventDefault()
  isDragging.value = true
}

function handleDragLeave() {
  isDragging.value = false
}

function handleDrop(e) {
  e.preventDefault()
  isDragging.value = false
  const file = e.dataTransfer.files[0]
  if (file) processFile(file)
}

function handleFileSelect(e) {
  const file = e.target.files[0]
  if (file) processFile(file)
}

async function processFile(file) {
  error.value = ''

  if (!file.name.endsWith('.json')) {
    error.value = 'Please upload a .json file'
    return
  }

  isLoading.value = true

  try {
    const text = await file.text()
    const json = JSON.parse(text)

    if (!json.results || !Array.isArray(json.results)) {
      error.value = 'Invalid Semgrep JSON: missing "results" array'
      isLoading.value = false
      return
    }

    store.loadData(json, file.name)
    toast.value = `Loaded ${json.results.length} findings from ${file.name}`
    setTimeout(() => {
      toast.value = ''
      router.push('/dashboard')
    }, 800)
  } catch (e) {
    error.value = 'Failed to parse JSON file: ' + e.message
  } finally {
    isLoading.value = false
  }
}

function loadSample() {
  const sampleData = {
    version: '1.154.0',
    results: [
      {
        check_id: 'php.laravel.security.laravel-raw-sql-injection.laravel-raw-sql-injection',
        path: 'app/Http/Controllers/DashboardController.php',
        start: { line: 488, col: 24, offset: 21034 },
        end: { line: 488, col: 262, offset: 21272 },
        extra: {
          message: 'Untrusted input might be used to build a database query, which can lead to a SQL injection vulnerability.',
          severity: 'CRITICAL',
          lines: '\t\t\t$query = DB::select("SELECT temuangroup_id FROM tp WHERE DATE(tp.created_at) >= \'$dari\'");',
          metadata: {
            category: 'security', technology: ['laravel'], confidence: 'MEDIUM', likelihood: 'HIGH', impact: 'HIGH',
            cwe: ['CWE-89: SQL Injection'], owasp: ['A03:2021 - Injection'], vulnerability_class: ['SQL Injection'],
            subcategory: ['vuln'], shortlink: 'https://sg.run/Go5z',
            references: ['https://laravel.com/docs/9.x/queries'],
            semgrep: { dev: { rule: { origin: 'pro_rules' } } }
          },
          engine_kind: 'PRO',
          is_ignored: false, validation_state: 'NO_VALIDATOR',
          dataflow_trace: {
            taint_source: ['CliLoc', [{ path: 'app/Http/Controllers/DashboardController.php', start: { line: 480, col: 33 }, end: { line: 480, col: 41 } }, '$request']],
            intermediate_vars: [
              { location: { path: 'app/Http/Controllers/DashboardController.php', start: { line: 480, col: 33 }, end: { line: 480, col: 41 } }, content: '$request' },
              { location: { path: 'app/Http/Controllers/DashboardController.php', start: { line: 484, col: 4 }, end: { line: 484, col: 9 } }, content: '$dari' },
            ],
            taint_sink: ['CliLoc', [{ path: 'app/Http/Controllers/DashboardController.php', start: { line: 488, col: 24 }, end: { line: 488, col: 262 } }, '"SELECT ... \'$dari\' ..."']],
          }
        }
      },
      {
        check_id: 'python.lang.security.audit.subprocess-shell-true.subprocess-shell-true',
        path: 'scripts/deploy.py',
        start: { line: 130, col: 23, offset: 3690 },
        end: { line: 130, col: 27, offset: 3694 },
        extra: {
          message: 'Found subprocess function with shell=True. This is dangerous.',
          severity: 'ERROR',
          lines: '                shell=True,',
          fix: 'False',
          metadata: {
            category: 'security', technology: ['python'], confidence: 'MEDIUM', likelihood: 'HIGH', impact: 'LOW',
            cwe: ['CWE-78: OS Command Injection'], owasp: ['A03:2021 - Injection'], vulnerability_class: ['Command Injection'],
            subcategory: ['secure default'], shortlink: 'https://sg.run/J92w',
            references: ['https://docs.python.org/3/library/subprocess.html'],
          },
          engine_kind: 'PRO',
          is_ignored: false, validation_state: 'NO_VALIDATOR',
        }
      },
      {
        check_id: 'generic.secrets.security.detected-bcrypt-hash.detected-bcrypt-hash',
        path: 'app/Http/Controllers/AuthController.php',
        start: { line: 69, col: 33, offset: 1941 },
        end: { line: 69, col: 93, offset: 2001 },
        extra: {
          message: 'bcrypt hash detected',
          severity: 'ERROR',
          lines: "                    'token' => '$2b$10$0jDS42SfXGZweFKzPrugh...'",
          metadata: {
            category: 'security', technology: ['secrets', 'bcrypt'], confidence: 'LOW', likelihood: 'LOW', impact: 'HIGH',
            cwe: ['CWE-798: Hard-coded Credentials'], owasp: ['A07:2021 - Identification and Authentication Failures'],
            vulnerability_class: ['Hard-coded Secrets'], subcategory: ['audit'], shortlink: 'https://sg.run/3A8G',
            references: ['https://owasp.org/Top10/A07_2021-Identification_and_Authentication_Failures'],
          },
          engine_kind: 'PRO',
          is_ignored: false, validation_state: 'NO_VALIDATOR',
        }
      },
      {
        check_id: 'html.security.audit.missing-integrity.missing-integrity',
        path: 'resources/views/layout.blade.php',
        start: { line: 8, col: 5, offset: 192 },
        end: { line: 8, col: 107, offset: 294 },
        extra: {
          message: 'This tag is missing an integrity subresource integrity attribute.',
          severity: 'WARNING',
          lines: '    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">',
          metadata: {
            category: 'security', technology: ['html'], confidence: 'LOW', likelihood: 'LOW', impact: 'LOW',
            cwe: ['CWE-353: Missing Support for Integrity Check'], owasp: ['A08:2021 - Software and Data Integrity Failures'],
            vulnerability_class: ['Cryptographic Issues'], subcategory: ['audit'], shortlink: 'https://sg.run/krXA',
            references: ['https://owasp.org/Top10/A08_2021-Software_and_Data_Integrity_Failures'],
          },
          engine_kind: 'PRO',
          is_ignored: false, validation_state: 'NO_VALIDATOR',
        }
      },
      {
        check_id: 'php.laravel.security.laravel-path-traversal.laravel-path-traversal',
        path: 'app/Http/Controllers/UploadController.php',
        start: { line: 134, col: 36, offset: 4859 },
        end: { line: 134, col: 78, offset: 4901 },
        extra: {
          message: 'The application builds a file path from potentially untrusted data.',
          severity: 'WARNING',
          lines: "            $path = $file->storeAs('uploads/' . $dir, $filename, 'public');",
          metadata: {
            category: 'security', technology: ['laravel'], confidence: 'MEDIUM', likelihood: 'LOW', impact: 'MEDIUM',
            cwe: ['CWE-22: Path Traversal'], owasp: ['A05:2021 - Security Misconfiguration'],
            vulnerability_class: ['Path Traversal'], subcategory: ['vuln'], shortlink: 'https://sg.run/5v1K',
            references: ['https://github.com/OWASP/CheatSheetSeries'],
          },
          engine_kind: 'PRO',
          is_ignored: false, validation_state: 'NO_VALIDATOR',
        }
      },
    ],
    errors: [],
    paths: { scanned: ['app/', 'resources/', 'scripts/', 'public/'], skipped: [] },
    skipped_rules: [],
  }

  store.loadData(sampleData, 'sample-data.json')
  toast.value = 'Loaded 5 sample findings'
  setTimeout(() => {
    toast.value = ''
    router.push('/dashboard')
  }, 800)
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-6" :style="{ backgroundColor: 'var(--bg-primary)' }">
    <!-- Toast -->
    <div v-if="toast" class="toast bg-emerald-500/90 text-white backdrop-blur-sm">
      ✅ {{ toast }}
    </div>

    <div class="w-full max-w-2xl animate-fade-in">
      <!-- Logo & Title -->
      <div class="text-center mb-8">
        <div
          class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-linear-to-br from-indigo-500 to-purple-600 text-white text-2xl font-bold mb-4 shadow-lg shadow-indigo-500/25">
          S
        </div>
        <h1 class="text-3xl font-bold mb-2" :style="{ color: 'var(--text-primary)' }">Semgrep Dashboard</h1>
        <p class="text-sm" :style="{ color: 'var(--text-secondary)' }">
          Upload your Semgrep JSON scan results to visualize findings
        </p>
      </div>

      <!-- Drop Zone -->
      <div @dragover="handleDragOver" @dragleave="handleDragLeave" @drop="handleDrop"
        class="relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer group"
        :class="isDragging ? 'border-indigo-500 bg-indigo-500/5 scale-[1.02]' : 'hover:border-indigo-500/50 hover:bg-white/2'"
        :style="{ borderColor: isDragging ? '' : 'var(--border-color)' }" @click="$refs.fileInput.click()">
        <input ref="fileInput" type="file" accept=".json" class="hidden" @change="handleFileSelect" />

        <!-- Loading state -->
        <div v-if="isLoading" class="flex flex-col items-center gap-4">
          <div class="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
          <p class="text-sm font-medium" :style="{ color: 'var(--text-secondary)' }">Processing file...</p>
        </div>

        <!-- Normal state -->
        <div v-else class="flex flex-col items-center gap-4">
          <div
            class="w-16 h-16 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
            :style="{ backgroundColor: 'var(--bg-tertiary)' }">
            <svg class="w-8 h-8" :style="{ color: isDragging ? '#6366f1' : 'var(--text-tertiary)' }" fill="none"
              viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <div>
            <p class="text-base font-semibold mb-1" :style="{ color: isDragging ? '#6366f1' : 'var(--text-primary)' }">
              {{ isDragging ? 'Drop your file here' : 'Drag & drop your Semgrep JSON file' }}
            </p>
            <p class="text-sm" :style="{ color: 'var(--text-tertiary)' }">
              or <span class="text-indigo-400 underline">browse files</span> — accepts .json only
            </p>
          </div>
        </div>
      </div>

      <!-- Error -->
      <div v-if="error" class="mt-4 p-3 rounded-xl text-sm text-red-400 bg-red-500/10 border border-red-500/20">
        ⚠️ {{ error }}
      </div>

      <!-- Divider -->
      <div class="flex items-center gap-4 my-6">
        <div class="flex-1 h-px" :style="{ backgroundColor: 'var(--border-color)' }"></div>
        <span class="text-xs font-medium" :style="{ color: 'var(--text-tertiary)' }">OR</span>
        <div class="flex-1 h-px" :style="{ backgroundColor: 'var(--border-color)' }"></div>
      </div>

      <!-- Load Sample -->
      <button @click="loadSample"
        class="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] border"
        :style="{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)',
        }">
        🧪 Load Sample Data (5 findings demo)
      </button>

      <!-- Theme toggle on upload page -->
      <div class="flex justify-center mt-6">
        <button @click="store.toggleTheme()"
          class="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors hover:bg-white/5"
          :style="{ color: 'var(--text-tertiary)' }">
          {{ store.isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode' }}
        </button>
      </div>
    </div>
  </div>
</template>
