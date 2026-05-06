import axios, { InternalAxiosRequestConfig, AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const service = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
    timeout: 5000,
})

// Request Interceptor
service.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const userStore = useUserStore()
        if (userStore.token) {
            config.headers.Authorization = `Bearer ${userStore.token}`
        }
        return config
    },
    (error: any) => {
        return Promise.reject(error)
    }
)

// Response Interceptor
service.interceptors.response.use(
    (response: AxiosResponse) => {
        const res = response.data
        // You can customize this according to your backend response structure
        // standard json: { code, message, data } or just plain data
        return res
    },
    (error: any) => {
        console.log('err' + error)
        let message = error.message || 'Request Error'
        if (error.response?.data?.detail) {
            message = error.response.data.detail
        }
        ElMessage({
            message: message,
            type: 'error',
            duration: 5 * 1000,
        })
        return Promise.reject(error)
    }
)

export default service
