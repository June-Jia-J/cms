<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { login } from '@/api/auth'
import { User, Lock } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const formRef = ref()
const loading = ref(false)
const formData = ref({
  username: 'admin',
  password: '123456'
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      try {
        const res: any = await login(formData.value)
        if (res.access_token) {
          userStore.setToken(res.access_token)
          ElMessage.success('登录成功')
          router.push('/')
        } else {
           ElMessage.error('登录失败: 无访问令牌')
        }
      } catch (error) {
        // Error handled in request interceptor
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <div class="card-header">
        <h3 class="title">CMS 管理后台</h3>
      </div>
      
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        class="login-form"
        @keyup.enter="handleLogin"
        size="large"
      >
        <el-form-item prop="username">
          <el-input 
            v-model="formData.username" 
            placeholder="用户名"
            :prefix-icon="User"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input 
            v-model="formData.password" 
            type="password" 
            placeholder="密码"
            :prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            :loading="loading" 
            class="login-btn"
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="footer">
        <span class="tip">默认账号: admin / 123456</span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.login-container {
  height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #2d8cf0; // Blue background
}

.login-card {
  width: 100%;
  max-width: 380px;
  background: #fff;
  border-radius: 4px;
  padding: 30px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  
  .card-header {
    margin-bottom: 25px;
    border-bottom: 1px solid #eaeaea; // Optional separator line matching some admin styles
    padding-bottom: 10px;
    
    .title {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #17233d;
      text-align: left; // Left aligned title
    }
  }
}

.login-form {
  :deep(.el-input__wrapper) {
    box-shadow: 0 0 0 1px #dcdee2 inset; // Softer border
    &:hover, &.is-focus {
        box-shadow: 0 0 0 1px #2d8cf0 inset;
    }
  }
}

.login-btn {
  width: 100%;
  background-color: #2d8cf0;
  border-color: #2d8cf0;
  font-weight: 500;
  letter-spacing: 2px;
  
  &:hover {
    background-color: #57a3f3;
    border-color: #57a3f3;
  }
}

.footer {
  margin-top: 15px;
  text-align: center;
  
  .tip {
    font-size: 12px;
    color: #9ea7b4;
  }
}
</style>
