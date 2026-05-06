<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const appStore = useAppStore()
const userStore = useUserStore()

const sidebar = computed(() => appStore.sidebar)
const avatar = computed(() => 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif') // Mock avatar

const toggleSideBar = () => {
  appStore.toggleSidebar()
}

const handleLogout = async () => {
    await userStore.logout()
    // location.reload() // Or router push login
}
</script>

<template>
  <div class="navbar">
    <div 
        class="hamburger-container" 
        @click="toggleSideBar"
    >
        <el-icon :size="20" class="hamburger">
            <Expand v-if="!sidebar.opened" />
            <Fold v-else />
        </el-icon>
    </div>

    <div class="breadcrumb-container">
        <!-- Breadcrumb component will go here later -->
        <span class="no-redirect">首页</span>
    </div>

    <div class="right-menu">
      <el-dropdown class="avatar-container" trigger="click">
        <div class="avatar-wrapper">
          <img :src="avatar" class="user-avatar">
          <span class="user-name">{{ userStore.userInfo?.username || 'Admin' }}</span>
          <el-icon class="el-icon--right"><CaretBottom /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu class="user-dropdown">
            <router-link to="/">
              <el-dropdown-item>
                首页
              </el-dropdown-item>
            </router-link>
            <el-dropdown-item divided @click="handleLogout">
              <span style="display:block;">退出登录</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.navbar {
  height: var(--header-height);
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: var(--shadow-sm);
  display: flex;
  align-items: center;
  z-index: 10;
  transition: box-shadow 0.3s ease;
  
  &:hover {
    box-shadow: var(--shadow-base);
  }

  .hamburger-container {
    height: 100%;
    cursor: pointer;
    transition: all var(--transition-fast);
    padding: 0 var(--space-base);
    display: flex;
    align-items: center;
    border-radius: var(--border-radius-sm);
    margin: 0 8px;

    &:hover {
      background: var(--bg-hover);
      
      .el-icon {
        color: var(--primary-color);
        transform: scale(1.1);
      }
    }
    
    .el-icon {
      transition: all var(--transition-fast);
    }
  }

  .breadcrumb-container {
    float: left;
    margin-left: 10px;
    color: var(--text-secondary);
    font-size: 14px;
    font-weight: 500;
  }

  .right-menu {
    margin-left: auto;
    height: 100%;
    padding-right: var(--space-lg);
    display: flex;
    align-items: center;

    .avatar-container {
      .avatar-wrapper {
        cursor: pointer;
        display: flex;
        align-items: center;
        padding: 8px 16px;
        border-radius: var(--border-radius-base);
        transition: all var(--transition-fast);

        &:hover {
          background: var(--bg-hover);
        }

        .user-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          margin-right: 12px;
          border: 2px solid var(--gray-4);
          transition: all var(--transition-fast);
          
          &:hover {
            border-color: var(--primary-color);
            transform: scale(1.05);
          }
        }

        .user-name {
          font-size: 14px;
          font-weight: 500;
          color: var(--text-primary);
          margin-right: 4px;
        }

        .el-icon--right {
          color: var(--text-secondary);
          transition: transform var(--transition-fast);
        }
        
        &:hover .el-icon--right {
          transform: rotate(180deg);
        }
      }
    }
  }
}

// 下拉菜单美化
:deep(.el-dropdown-menu) {
  border-radius: var(--border-radius-base);
  box-shadow: var(--shadow-lg);
  padding: 8px;
  
  .el-dropdown-menu__item {
    border-radius: var(--border-radius-sm);
    transition: all var(--transition-fast);
    
    &:hover {
      background: var(--bg-hover);
      color: var(--primary-color);
    }
  }
}
</style>
