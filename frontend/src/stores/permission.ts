import { defineStore } from 'pinia'
import { ref } from 'vue'
import { RouteRecordRaw } from 'vue-router'
// Use specific import to avoid circular dependency if possible, or just RouteRecordRaw
// We need to import the layout component for dynamic route generation
import Layout from '@/layout/index.vue'

// Basic type for menu
interface Menu {
    id: number
    name: string
    path: string
    component: string
    icon: string
    parent_id: number | null
    children?: Menu[]
}

// Convert backend menu tree to vue routes
const modules = import.meta.glob('../views/**/*.vue')

function generateRoutesFromMenus(menus: Menu[]): RouteRecordRaw[] {
    const routes: RouteRecordRaw[] = []

    // Sort menus by sort_order
    menus.sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))

    menus.forEach(menu => {
        // Skip if path is empty
        if (!menu.path) return

        // Special handling for root menu that is NOT Layout (e.g. Dashboard)
        // Wrap it in Layout so it renders inside the app frame
        if (!menu.parent_id && menu.component !== 'Layout') {
            const childPath = menu.path.startsWith('/') ? menu.path.substring(1) : menu.path
            const layoutRoute: any = {
                path: '/',
                component: Layout,
                children: [
                    {
                        path: childPath,
                        name: menu.component ? menu.component.replace(/\//g, '_') : undefined,
                        component: menu.component ? modules[`../views/${menu.component}.vue`] : undefined,
                        meta: {
                            title: menu.name,
                            icon: menu.icon,
                        }
                    }
                ]
            }
            console.log('Layout Wrapper Route:', layoutRoute)
            routes.push(layoutRoute)
            return
        }

        const route: any = {
            path: menu.path,
            name: menu.component && menu.component !== 'Layout' ? menu.component.replace(/\//g, '_') : undefined,
            component: undefined,
            meta: {
                title: menu.name,
                icon: menu.icon,
                // keepAlive: true
            },
            children: []
        }

        // Handle Component
        // If menu has children, it should be a Layout (container)
        if (menu.children && menu.children.length > 0) {
            route.component = Layout
        } else if (menu.component) {
            if (menu.component === 'Layout') {
                route.component = Layout
            } else {
                // Dynamic import
                // Assuming component path like 'system/user/index' matches 'views/system/user/index.vue'
                const componentPath = `../views/${menu.component}.vue`
                // Should verify if exists, but for now exact match
                if (!modules[componentPath]) {
                    console.error('Component not found:', componentPath)
                }
                route.component = modules[componentPath]
            }
        } else {
            // If no component and no children, might be empty
            // For root level, default to Layout
            if (!menu.parent_id) {
                route.component = Layout
            }
        }

        // Recursion for children
        if (menu.children && menu.children.length > 0) {
            route.children = generateRoutesFromMenus(menu.children)

            // Convert absolute paths to relative paths for nested routes
            route.children = route.children.map((child: any) => {
                // If it's a nested route, path should be relative
                if (child.path.startsWith('/') && menu.path.startsWith('/')) {
                    if (child.path.startsWith(menu.path + '/')) {
                        child.path = child.path.replace(menu.path + '/', '')
                    }
                }
                return child
            })
        }

        routes.push(route)
    })
    console.log('Generated Routes:', routes)
    return routes
}

export const usePermissionStore = defineStore('permission', () => {
    const routes = ref<RouteRecordRaw[]>([])
    const addRoutes = ref<RouteRecordRaw[]>([])

    function generateRoutes(menus: Menu[]) {
        const accessedRoutes = generateRoutesFromMenus(menus)
        addRoutes.value = accessedRoutes
        routes.value = accessedRoutes // + constantRoutes if needed, but sidebar might just use this
        // Note: constantRoutes usually managed in router/index.ts. 
        // We can merge them here or just track dynamic ones.
        // For Sidebar, we usually want "ALL" routes.
    }

    return { routes, addRoutes, generateRoutes }
})
