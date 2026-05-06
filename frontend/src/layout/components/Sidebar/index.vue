<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePermissionStore } from '@/stores/permission'
import SidebarItem from './SidebarItem.vue'
import Logo from './Logo.vue'

defineProps<{
  collapse: boolean
}>()

const route = useRoute()
const permissionStore = usePermissionStore()

const activeMenu = computed(() => {
  const { meta, path } = route
  if (meta.activeMenu) {
    return meta.activeMenu as string
  }
  return path
})
</script>

<template>
  <div :class="{ 'has-logo': true }">
    <logo :collapse="collapse" />
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :default-active="activeMenu"
        :collapse="collapse"
        :unique-opened="false"
        :collapse-transition="false"
        mode="vertical"
        class="el-menu-vertical"
        router
      >
        <sidebar-item
          v-for="route in permissionStore.routes"
          :key="route.path"
          :item="route"
          :base-path="route.path"
        />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<style lang="scss" scoped>
.has-logo {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #001529 0%, #002140 100%);
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: 1px;
    background: linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%);
    pointer-events: none;
  }
}

.el-scrollbar {
  height: 100%;
  
  :deep(.el-scrollbar__thumb) {
    background-color: rgba(255, 255, 255, 0.2);
    &:hover {
      background-color: rgba(255, 255, 255, 0.3);
    }
  }
}

.el-menu {
  border: none;
  height: 100%;
  width: 100% !important;
  background: transparent;
}

:deep(.el-menu) {
  background: transparent;
  border-right: none;
}

:deep(.el-menu-item), :deep(.el-sub-menu__title) {
  color: var(--sidebar-text);
  margin: 4px 12px;
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  
  .el-icon {
    color: var(--sidebar-text);
    font-size: 18px;
    transition: all 0.3s ease;
  }
  
  &:hover {
    background: rgba(255, 255, 255, 0.08);
    color: #ffffff;
    transform: translateX(4px);
    
    .el-icon {
      color: var(--primary-light);
      transform: scale(1.1);
    }
    
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 20%;
      bottom: 20%;
      width: 3px;
      background: var(--primary-color);
      border-radius: 0 2px 2px 0;
    }
  }
}

:deep(.el-menu-item.is-active) {
  background: linear-gradient(90deg, rgba(45, 140, 240, 0.15) 0%, rgba(45, 140, 240, 0.05) 100%);
  color: #fff;
  font-weight: 600;
  
  .el-icon {
    color: var(--primary-light);
  }
  
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: var(--primary-color);
    border-radius: 0 2px 2px 0;
    box-shadow: 0 0 8px rgba(45, 140, 240, 0.5);
  }
}

:deep(.el-sub-menu .el-menu) {
  background: rgba(0, 0, 0, 0.1);
  
  .el-menu-item {
    padding-left: 48px !important;
    
    &::before {
      left: 36px;
      width: 2px;
    }
  }
}
</style>
