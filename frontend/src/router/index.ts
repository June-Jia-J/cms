import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'

export const constantRoutes: Array<RouteRecordRaw> = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('@/views/Login.vue'),
        meta: { title: '登录', hidden: true }
    },
    // Root path will be handled by permission guard
    // to redirect to first accessible menu
]

const router = createRouter({
    history: createWebHistory(),
    routes: constantRoutes
})

export default router
