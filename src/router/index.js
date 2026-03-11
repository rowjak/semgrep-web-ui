import { createRouter, createWebHistory } from 'vue-router'

const routes = [
    {
        path: '/',
        name: 'Upload',
        component: () => import('../views/UploadView.vue'),
    },
    {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('../views/DashboardView.vue'),
    },
    {
        path: '/findings',
        name: 'Findings',
        component: () => import('../views/FindingsView.vue'),
    },
    {
        path: '/findings/:index',
        name: 'FindingDetail',
        component: () => import('../views/FindingDetailView.vue'),
        props: true,
    },
    {
        path: '/files',
        name: 'Files',
        component: () => import('../views/FilesView.vue'),
    },
    {
        path: '/management',
        name: 'Management',
        component: () => import('../views/ManagementView.vue'),
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

// Redirect from upload page if files already exist in localStorage
router.beforeEach((to, from, next) => {
    if (to.path === '/' && !from.name) {
        // Only on initial load (from.name is undefined)
        try {
            const stored = JSON.parse(localStorage.getItem('semgrep-dashboard') || '{}')
            if (stored.savedFiles && stored.savedFiles.length > 0) {
                if (stored.activeFileId) {
                    return next('/dashboard')
                }
                return next('/management')
            }
        } catch (e) { /* ignore */ }
    }
    next()
})

export default router
