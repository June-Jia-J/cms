import { watch, onBeforeMount, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'

const WIDTH = 992 // Refer to Bootstrap's responsive design

export function useResizeHandler() {
    const appStore = useAppStore()
    const route = useRoute()

    const isMobile = () => {
        const rect = document.body.getBoundingClientRect()
        return rect.width - 1 < WIDTH
    }

    const resizeHandler = () => {
        if (!document.hidden) {
            const isMobileDevice = isMobile()
            appStore.toggleDevice(isMobileDevice ? 'mobile' : 'desktop')

            if (isMobileDevice) {
                appStore.closeSidebar(true)
            }
        }
    }

    onBeforeMount(() => {
        resizeHandler()
    })

    onMounted(() => {
        window.addEventListener('resize', resizeHandler)
    })

    onBeforeUnmount(() => {
        window.removeEventListener('resize', resizeHandler)
    })

    // Auto close sidebar on route change in mobile
    watch(route, () => {
        if (appStore.device === 'mobile' && appStore.sidebar.opened) {
            appStore.closeSidebar(false)
        }
    })
}
