# 🛡️ Semgrep Web Ui - Dashboard

A modern, client-side SPA for visualizing and managing Semgrep JSON scan results. No backend required — everything runs in your browser.

## ✨ Features

- **📊 Dashboard** — Summary cards, severity doughnut chart, top rules/files bar charts, vulnerability classes
- **🔍 Findings** — Grouped by rule, searchable, filterable (severity, confidence, technology, engine, etc.)
- **📄 Finding Detail** — Full-page view with code viewer (word wrap, line highlight, copy), CWE/OWASP badges, dataflow trace, risk assessment, references
- **📁 Files View** — Directory-grouped file list with finding counts and severity indicators
- **🗂️ Scan Files Management** — Manage multiple uploaded JSON files, switch between scans, delete old ones
- **💾 LocalStorage Persistence** — Data survives page refresh, no need to re-upload
- **🌗 Dark/Light Mode** — Toggle theme, preference saved
- **📤 Export** — CSV and Markdown export

## 🚀 Quick Start

### Prerequisites

- [Bun](https://bun.sh/) (or Node.js 18+)

### Install & Run

```bash
# Install dependencies
bun install

# Start dev server
bun run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
bun run build
```

Output will be in the `dist/` directory.

## 📖 Usage

1. **Upload** a Semgrep JSON file (drag & drop or browse), or click **Load Sample Data** for a demo
2. Browse the **Dashboard** for an overview of findings
3. Dive into **Findings** to search, filter, and inspect individual vulnerabilities
4. Click any finding to see the **detail page** with vulnerable code, dataflow trace, and metadata
5. Use **Scan Files** to manage multiple uploaded reports and switch between them

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| [Vue 3](https://vuejs.org/) | UI framework (Composition API) |
| [Vite](https://vitejs.dev/) | Build tool & dev server |
| [Tailwind CSS v4](https://tailwindcss.com/) | Styling |
| [Pinia](https://pinia.vuejs.org/) | State management |
| [Vue Router](https://router.vuejs.org/) | Client-side routing |
| [Chart.js](https://www.chartjs.org/) + [vue-chartjs](https://vue-chartjs.org/) | Interactive charts |
| [Bun](https://bun.sh/) | Package manager & runtime |

## 📂 Project Structure

```
src/
├── main.js                          # App entry point
├── style.css                        # Global styles & theme variables
├── App.vue                          # Root layout component
├── router/index.js                  # Routes & navigation guard
├── stores/findings.js               # Pinia store (data, filters, localStorage)
├── utils/
│   ├── parser.js                    # Semgrep JSON parsing & stats
│   └── export.js                    # CSV & Markdown export
├── views/
│   ├── UploadView.vue               # File upload / landing page
│   ├── DashboardView.vue            # Charts & summary overview
│   ├── FindingsView.vue             # Findings list with filters
│   ├── FindingDetailView.vue        # Full-page finding detail
│   ├── FilesView.vue                # Affected files list
│   └── ManagementView.vue           # Scan files management
└── components/
    ├── layout/
    │   ├── AppSidebar.vue            # Collapsible sidebar navigation
    │   └── AppHeader.vue             # Header bar with theme toggle
    ├── dashboard/
    │   ├── SummaryCards.vue           # Stat cards
    │   ├── SeverityChart.vue          # Doughnut chart
    │   ├── TopRulesChart.vue          # Horizontal bar chart
    │   └── TopFilesChart.vue          # Horizontal bar chart
    ├── findings/
    │   ├── FilterBar.vue              # Search & multi-select filters
    │   ├── FindingGroup.vue           # Grouped findings by rule
    │   ├── FindingDetail.vue          # (legacy) Detail component
    │   └── DataflowTrace.vue          # Taint analysis visualization
    └── common/
        ├── SeverityBadge.vue          # Color-coded severity badge
        └── TechBadge.vue              # Technology tag badge
```

## 📋 Generating Semgrep JSON

Run Semgrep and output results as JSON:

```bash
# Basic scan
semgrep scan --pro --json -o results.json --verbose

# With specific rules
semgrep scan --pro --config p/security-audit --json -o results.json --verbose
```

Then upload `results.json` to the dashboard.

## 📄 License

MIT
