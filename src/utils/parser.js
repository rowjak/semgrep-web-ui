/**
 * Parse and validate Semgrep JSON output
 */
export function parseSemgrepJson(jsonData) {
    if (!jsonData || !Array.isArray(jsonData.results)) {
        throw new Error('Invalid Semgrep JSON: missing "results" array')
    }

    const results = jsonData.results
    const version = jsonData.version || 'unknown'
    const errors = jsonData.errors || []
    const paths = jsonData.paths || { scanned: [], skipped: [] }
    const skippedRules = jsonData.skipped_rules || []

    // Extract statistics
    const stats = computeStats(results)

    // Extract unique filter options
    const filterOptions = extractFilterOptions(results)

    // Group results by check_id
    const groupedByRule = groupByRule(results)

    return {
        version,
        results,
        errors,
        paths,
        skippedRules,
        stats,
        filterOptions,
        groupedByRule,
    }
}

function computeStats(results) {
    const severityCounts = { CRITICAL: 0, ERROR: 0, WARNING: 0, INFO: 0 }
    const ruleCountMap = {}
    const fileCountMap = {}
    const vulnClassMap = {}

    results.forEach(r => {
        const severity = r.extra?.severity || 'INFO'
        severityCounts[severity] = (severityCounts[severity] || 0) + 1

        const ruleId = r.check_id || 'unknown'
        ruleCountMap[ruleId] = (ruleCountMap[ruleId] || 0) + 1

        const filePath = r.path || 'unknown'
        fileCountMap[filePath] = (fileCountMap[filePath] || 0) + 1

        const vulnClasses = r.extra?.metadata?.vulnerability_class || []
        vulnClasses.forEach(vc => {
            vulnClassMap[vc] = (vulnClassMap[vc] || 0) + 1
        })
    })

    // Top 10 rules
    const topRules = Object.entries(ruleCountMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([rule, count]) => ({ rule: extractRuleName(rule), fullRule: rule, count }))

    // Top 10 files
    const topFiles = Object.entries(fileCountMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([file, count]) => ({ file, count }))

    // Vuln classes
    const vulnClasses = Object.entries(vulnClassMap)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({ name, count }))

    return {
        total: results.length,
        severityCounts,
        filesAffected: Object.keys(fileCountMap).length,
        rulesTriggered: Object.keys(ruleCountMap).length,
        topRules,
        topFiles,
        vulnClasses,
    }
}

function extractFilterOptions(results) {
    const severities = new Set()
    const confidences = new Set()
    const technologies = new Set()
    const vulnClasses = new Set()
    const engines = new Set()
    const subcategories = new Set()

    results.forEach(r => {
        if (r.extra?.severity) severities.add(r.extra.severity)
        if (r.extra?.metadata?.confidence) confidences.add(r.extra.metadata.confidence)
        if (r.extra?.engine_kind) engines.add(r.extra.engine_kind)

        const techs = r.extra?.metadata?.technology || []
        techs.forEach(t => technologies.add(t))

        const vcs = r.extra?.metadata?.vulnerability_class || []
        vcs.forEach(vc => vulnClasses.add(vc))

        const subs = r.extra?.metadata?.subcategory || []
        subs.forEach(s => subcategories.add(s))
    })

    return {
        severities: Array.from(severities),
        confidences: Array.from(confidences),
        technologies: Array.from(technologies).sort(),
        vulnClasses: Array.from(vulnClasses).sort(),
        engines: Array.from(engines),
        subcategories: Array.from(subcategories),
    }
}

function groupByRule(results) {
    const groups = {}
    results.forEach(r => {
        const ruleId = r.check_id || 'unknown'
        if (!groups[ruleId]) {
            groups[ruleId] = {
                ruleId,
                ruleName: extractRuleName(ruleId),
                severity: r.extra?.severity || 'INFO',
                message: r.extra?.message || '',
                technology: r.extra?.metadata?.technology || [],
                findings: [],
            }
        }
        groups[ruleId].findings.push(r)
    })
    return Object.values(groups).sort((a, b) => {
        const order = { CRITICAL: 0, ERROR: 1, WARNING: 2, INFO: 3 }
        return (order[a.severity] ?? 4) - (order[b.severity] ?? 4)
    })
}

export function extractRuleName(checkId) {
    if (!checkId) return 'unknown'
    const parts = checkId.split('.')
    return parts[parts.length - 1] || checkId
}

export function getSeverityOrder(severity) {
    const order = { CRITICAL: 0, ERROR: 1, WARNING: 2, INFO: 3 }
    return order[severity] ?? 4
}
