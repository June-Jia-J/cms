import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import router from '@/router'
import { getInfo as getUserInfo } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
    const token = ref<string>(localStorage.getItem('token') || '')
    const userInfo = ref<any>(JSON.parse(localStorage.getItem('userInfo') || 'null'))

    function setToken(newToken: string) {
        token.value = newToken
        localStorage.setItem('token', newToken)
    }

    function clearToken() {
        token.value = ''
        userInfo.value = null
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
    }

    async function getInfo() {
        const res = await getUserInfo()
        userInfo.value = res
        localStorage.setItem('userInfo', JSON.stringify(res))
        return res
    }

    async function logout() {
        clearToken()
        ElMessage.success('退出登录成功')
        router.push('/login')
    }

    return { token, userInfo, setToken, clearToken, logout, getInfo }
})
