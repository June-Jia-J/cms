<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { useResizeHandler } from './composables/useResizeHandler'
import Sidebar from './components/Sidebar/index.vue'
import Navbar from './components/Navbar.vue'

const appStore = useAppStore()
useResizeHandler()

const sidebar = computed(() => appStore.sidebar)
const device = computed(() => appStore.device)

const classObj = computed(() => ({
  hideSidebar: !sidebar.value.opened,
  openSidebar: sidebar.value.opened,
  withoutAnimation: sidebar.value.withoutAnimation,
  mobile: device.value === 'mobile'
}))

const handleClickOutside = () => {
  appStore.closeSidebar(false)
}
</script>

<template>
  <div :class="classObj" class="app-wrapper">
    <!-- Mobile Overlay -->
    <div 
        v-if="device === 'mobile' && sidebar.opened" 
        class="drawer-bg" 
        @click="handleClickOutside" 
    />

    <!-- Sidebar -->
    <sidebar class="sidebar-container" :collapse="!sidebar.opened" />

    <!-- Main Container -->
    <div class="main-container">
      <div class="fixed-header">
        <navbar />
      </div>

      <!-- App Main Content -->
      <section class="app-main">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </section>
    </div>
  </div>
</template>

<style lang="scss" scoped>


.app-wrapper {
  position: relative;
  height: 100%;
  width: 100%;

  &.mobile.openSidebar {
    position: fixed;
    top: 0;
  }
}

.drawer-bg {
  background: #000;
  opacity: 0.3;
  width: 100%;
  top: 0;
  height: 100%;
  position: absolute;
  z-index: 999;
}

.sidebar-container {
  transition: width 0.28s;
  width: var(--sidebar-width) !important;
  background-color: var(--sidebar-bg);
  height: 100%;
  position: fixed;
  font-size: 0px;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 1001;
  overflow: hidden;
}

.main-container {
  min-height: 100%;
  transition: margin-left .28s;
  margin-left: var(--sidebar-width);
  position: relative;
}

.fixed-header {
  position: sticky;
  top: 0;
  z-index: 9;
  width: 100%;
  transition: width 0.28s;
}

.app-main {
  /* 60=navbar  60  */
  min-height: calc(100vh - 60px);
  position: relative;
  overflow: hidden;
  padding: 10px;
  background-color: var(--bg-body);
}

// Collapsed state
.hideSidebar {
  .sidebar-container {
    width: var(--sidebar-width-collapsed) !important;
  }

  .main-container {
    margin-left: var(--sidebar-width-collapsed);
  }
}

// Mobile state
.mobile {
  .main-container {
    margin-left: 0px;
  }

  .sidebar-container {
    transition: transform .28s;
    width: var(--sidebar-width) !important;
  }

  &.hideSidebar {
    .sidebar-container {
      pointer-events: none;
      transition-duration: 0.3s;
      transform: translate3d(-220px, 0, 0); // Hide sidebar off screen
    }
  }
}

.withoutAnimation {
  .main-container,
  .sidebar-container {
    transition: none;
  }
}
</style>
