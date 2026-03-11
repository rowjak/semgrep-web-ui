import { extractRuleName } from './parser'

/**
 * Export findings to CSV
 */
export function exportToCSV(results, filename = 'semgrep-findings.csv') {
    const headers = ['Severity', 'Rule', 'File', 'Line', 'Message', 'CWE', 'Confidence', 'Vulnerability Class']
    const rows = results.map(r => [
        r.extra?.severity || '',
        extractRuleName(r.check_id),
        r.path || '',
        r.start?.line || '',
        `"${(r.extra?.message || '').replace(/"/g, '""')}"`,
        (r.extra?.metadata?.cwe || []).join('; '),
        r.extra?.metadata?.confidence || '',
        (r.extra?.metadata?.vulnerability_class || []).join('; '),
    ])

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    downloadFile(csv, filename, 'text/csv')
}

/**
 * Export findings to Markdown
 */
export function exportToMarkdown(results, stats, version, filename = 'semgrep-report.md') {
    let md = `# Semgrep Scan Report\n\n`
    md += `**Semgrep Version:** ${version}\n`
    md += `**Total Findings:** ${stats.total}\n`
    md += `**Date:** ${new Date().toISOString().split('T')[0]}\n\n`

    md += `## Summary\n\n`
    md += `| Severity | Count |\n|----------|-------|\n`
    Object.entries(stats.severityCounts).forEach(([sev, count]) => {
        if (count > 0) md += `| ${sev} | ${count} |\n`
    })
    md += `\n**Files Affected:** ${stats.filesAffected}\n`
    md += `**Rules Triggered:** ${stats.rulesTriggered}\n\n`

    md += `## Findings\n\n`

    // Group by rule
    const grouped = {}
    results.forEach(r => {
        const ruleId = r.check_id || 'unknown'
        if (!grouped[ruleId]) grouped[ruleId] = []
        grouped[ruleId].push(r)
    })

    Object.entries(grouped).forEach(([ruleId, findings]) => {
        const severity = findings[0].extra?.severity || 'INFO'
        md += `### [${severity}] ${extractRuleName(ruleId)} (${findings.length} finding${findings.length > 1 ? 's' : ''})\n\n`
        md += `${findings[0].extra?.message || ''}\n\n`

        findings.forEach(f => {
            md += `- **${f.path}:${f.start?.line}** — \`${(f.extra?.lines || '').trim().substring(0, 100)}\`\n`
        })
        md += `\n`
    })

    downloadFile(md, filename, 'text/markdown')
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
}
