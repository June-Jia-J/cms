import { RouteLocationNormalized, NavigationGuardNext } from 'vue-router'
import router from './router'
import { useUserStore } from './stores/user'
import { usePermissionStore } from './stores/permission'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

NProgress.configure({ showSpinner: false })

const whiteList = ['/login']

// ...
// Helper function to get first accessible route path
function getFirstAccessiblePath(routes: any[], basePath: string = ''): string {
    for (const route of routes) {
        // Skip hidden routes and routes without path
        if (route.meta?.hidden || !route.path) continue

        // Build full path
        let fullPath = route.path
        if (!route.path.startsWith('/')) {
            // Relative path, combine with basePath
            if (basePath === '/') {
                fullPath = `/${route.path}`
            } else if (basePath) {
                fullPath = `${basePath}/${route.path}`
            } else {
                fullPath = `/${route.path}`
            }
        }

        // If has children, recursively find first accessible child
        if (route.children && route.children.length > 0) {
            const childPath = getFirstAccessiblePath(route.children, fullPath)
            if (childPath) return childPath
        }

        // If this route has a component (is a leaf route), return its full path
        if (route.component && route.component !== 'Layout') {
            return fullPath
        }
    }
    return ''
}

router.beforeEach(async (to: RouteLocationNormalized, _from: RouteLocationNormalized, next: NavigationGuardNext) => {
    console.log('Navigating to:', to.path)
    NProgress.start()
    const userStore = useUserStore()
    const permissionStore = usePermissionStore()

    if (userStore.token) {
        if (to.path === '/login') {
            next({ path: '/' })
            NProgress.done()
        } else {
            // Check if user info is loaded (e.g. check roles or name)
            // We check if we have permissions generated AND userInfo loaded
            if (permissionStore.routes.length > 0 && userStore.userInfo) {
                console.log('Has routes and userInfo, proceeding')

                // Handle root path redirect to first accessible route
                if (to.path === '/') {
                    const firstPath = getFirstAccessiblePath(permissionStore.routes)
                    if (firstPath && firstPath !== '/') {
                        console.log('Redirecting to first accessible path:', firstPath)
                        next({ path: firstPath, replace: true })
                    } else {
                        // Fallback: if no accessible route found, show error or redirect to a safe page
                        next({ path: '/login', replace: true })
                    }
                    NProgress.done()
                } else {
                    next()
                }
            } else {
                try {
                    console.log('Fetching user info...')
                    // fetch user info (which includes permission/menu data)
                    const userInfo = await userStore.getInfo() as any

                    // Generate routes based on user menus
                    // Ensure userInfo.role.menus exists
                    const menus = userInfo.role && userInfo.role.menus ? userInfo.role.menus : []
                    console.log('User menus:', menus)
                    permissionStore.generateRoutes(menus)

                    // Dynamically add routes
                    console.log('Adding routes:', permissionStore.addRoutes)
                    permissionStore.addRoutes.forEach(route => {
                        router.addRoute(route)
                    })
                    // ...

                    // Hack: ensure addRoutes is complete
                    // replace: true so the navigation will not leave a history record
                    next({ ...to, replace: true })
                } catch (error) {
                    // Remove token and redirect to login
                    userStore.clearToken()
                    next(`/login?redirect=${to.path}`)
                    NProgress.done()
                }
            }
        }
    } else {
        if (whiteList.indexOf(to.path) !== -1) {
            next()
        } else {
            next(`/login?redirect=${to.path}`)
            NProgress.done()
        }
    }
})

router.afterEach(() => {
    NProgress.done()
})
