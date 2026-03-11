import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useFindingsStore } from './stores/findings'
import './style.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

// Initialize store from localStorage before mounting
const store = useFindingsStore()
store.initFromStorage()

app.mount('#app')
