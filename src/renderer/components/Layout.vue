<template>
  <n-config-provider :theme="darkTheme">
    <n-layout has-sider>
      <!-- 侧边栏 -->
      <n-layout-sider
        bordered
        collapse-mode="width"
        :collapsed-width="64"
        :width="240"
        :collapsed="collapsed"
        show-trigger
        @collapse="collapsed = true"
        @expand="collapsed = false"
      >
        <n-menu
          :collapsed="collapsed"
          :collapsed-width="64"
          :collapsed-icon-size="22"
          :options="menuOptions"
          :value="activeKey"
          @update:value="handleMenuUpdate"
        />
      </n-layout-sider>

      <!-- 主内容区域 -->
      <n-layout>
        <!-- 顶部导航 -->
        <n-layout-header bordered style="height: 64px; padding: 16px">
          <div class="header-content">
            <div class="header-left">
              <n-button quaternary circle @click="collapsed = !collapsed">
                <template #icon>
                  <n-icon><MenuOutline /></n-icon>
                </template>
              </n-button>
              <n-h2 style="margin: 0 0 0 16px">{{ currentTitle }}</n-h2>
            </div>
            <div class="header-right">
              <n-button quaternary circle @click="toggleDevTools">
                <template #icon>
                  <n-icon><CodeOutline /></n-icon>
                </template>
              </n-button>
              <n-button quaternary circle @click="toggleNetworkInterceptor">
                <template #icon>
                  <n-icon><GlobeOutline /></n-icon>
                </template>
              </n-button>
            </div>
          </div>
        </n-layout-header>

        <!-- 页面内容 -->
        <n-layout-content content-style="padding: 24px;">
          <router-view />
        </n-layout-content>
      </n-layout>
    </n-layout>

    <!-- 通知组件 -->
    <n-notification-provider>
      <notification-component />
    </n-notification-provider>
  </n-config-provider>
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'
import { useNetworkStore } from '../stores/network'
import {
  NConfigProvider,
  NLayout,
  NLayoutSider,
  NLayoutHeader,
  NLayoutContent,
  NMenu,
  NButton,
  NH2,
  NIcon,
  NNotificationProvider
} from 'naive-ui'
import { darkTheme } from 'naive-ui'
import {
  MenuOutline,
  CodeOutline,
  GlobeOutline,
  HomeOutline,
  MenuOutline as MenuIcon,
  PeopleOutline,
  ChatbubblesOutline,
  CodeSlashOutline,
  LinkOutline
} from '@vicons/ionicons5'
import NotificationComponent from './NotificationComponent.vue'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const networkStore = useNetworkStore()

// 响应式数据
const collapsed = ref(false)
const activeKey = ref('home')

// 计算属性
const currentTitle = computed(() => {
  return route.meta?.title || 'Electron 应用'
})

// 菜单配置
const menuOptions = [
  {
    label: '首页',
    key: 'home',
    icon: renderIcon(HomeOutline),
    path: '/'
  },
  {
    label: '菜单演示',
    key: 'menu-demo',
    icon: renderIcon(MenuIcon),
    path: '/menu-demo'
  },
  {
    label: '窗口管理',
    key: 'window-management',
    icon: renderIcon(PeopleOutline),
    path: '/window-management'
  },
  {
    label: '窗口通信',
    key: 'window-communication',
    icon: renderIcon(ChatbubblesOutline),
    path: '/window-communication'
  },
  {
    label: '网络拦截器',
    key: 'network-interceptor',
    icon: renderIcon(GlobeOutline),
    path: '/network-interceptor'
  },
  {
    label: 'API 测试',
    key: 'api-test',
    icon: renderIcon(CodeSlashOutline),
    path: '/api-test'
  },
  {
    label: '协议演示',
    key: 'protocol-demo',
    icon: renderIcon(LinkOutline),
    path: '/protocol-demo'
  }
]

// 渲染图标
function renderIcon(icon) {
  return () => h(NIcon, null, { default: () => h(icon) })
}

// 菜单更新处理
const handleMenuUpdate = (key) => {
  const menuItem = menuOptions.find(item => item.key === key)
  if (menuItem) {
    router.push(menuItem.path)
  }
}

// 切换开发者工具
const toggleDevTools = () => {
  if (window.electronAPI?.window?.toggleDevTools) {
    window.electronAPI.window.toggleDevTools()
    appStore.addLog('切换开发者工具', 'info')
  }
}

// 切换网络拦截器
const toggleNetworkInterceptor = async () => {
  const networkStore = useNetworkStore()
  if (networkStore.networkStatus.enabled) {
    const result = await networkStore.disableNetworkInterceptor()
    if (result.success) {
      appStore.addLog('网络拦截器已禁用', 'warning')
      appStore.showNotification('网络拦截器', '已禁用', 'warning')
    }
  } else {
    const result = await networkStore.enableNetworkInterceptor()
    if (result.success) {
      appStore.addLog('网络拦截器已启用', 'success')
      appStore.showNotification('网络拦截器', '已启用', 'success')
    }
  }
}

// 初始化
onMounted(() => {
  // 根据当前路由设置激活的菜单项
  const currentMenu = menuOptions.find(item => item.path === route.path)
  if (currentMenu) {
    activeKey.value = currentMenu.key
  }

  // 初始化网络拦截器状态
  networkStore.initNetworkInterceptor()

  // 设置菜单监听器
  setupMenuListeners()
})

// 设置菜单监听器
const setupMenuListeners = () => {
  if (!window.electronAPI?.menu) return

  // 监听主菜单操作
  window.electronAPI.menu.onMenuAction((action, data) => {
    switch (action) {
      case 'new-file':
        appStore.addLog('菜单操作: 新建文件', 'success')
        appStore.showNotification('新建文件', '已触发新建文件操作')
        break
      case 'open-file':
        appStore.addLog(`菜单操作: 打开文件 - ${data}`, 'success')
        appStore.showNotification('打开文件', `已选择文件: ${data}`)
        break
      case 'save-file':
        appStore.addLog('菜单操作: 保存文件', 'success')
        appStore.showNotification('保存文件', '已触发保存文件操作')
        break
      case 'new-child-window':
        appStore.addLog('菜单操作: 新建子窗口', 'success')
        appStore.showNotification('子窗口', '已创建新子窗口')
        break
      case 'open-settings':
        appStore.addLog('菜单操作: 打开设置窗口', 'success')
        appStore.showNotification('设置窗口', '已打开设置窗口')
        break
      case 'open-help':
        appStore.addLog('菜单操作: 打开帮助窗口', 'success')
        appStore.showNotification('帮助窗口', '已打开帮助窗口')
        break
      case 'open-about':
        appStore.addLog('菜单操作: 打开关于窗口', 'success')
        appStore.showNotification('关于窗口', '已打开关于窗口')
        break
      case 'close-all-child-windows':
        appStore.addLog('菜单操作: 关闭所有子窗口', 'warning')
        appStore.showNotification('子窗口', '已关闭所有子窗口')
        break
      default:
        appStore.addLog(`菜单操作: ${action}`, 'info')
        appStore.showNotification('菜单操作', `未处理的操作: ${action}`)
    }
  })

  // 监听上下文菜单操作
  window.electronAPI.menu.onContextMenuAction((action) => {
    switch (action) {
      case 'action1':
        appStore.addLog('上下文菜单操作: 操作 1', 'success')
        appStore.showNotification('上下文菜单', '执行了操作 1')
        break
      case 'action2':
        appStore.addLog('上下文菜单操作: 操作 2', 'success')
        appStore.showNotification('上下文菜单', '执行了操作 2')
        break
      default:
        appStore.addLog(`上下文菜单操作: ${action}`, 'info')
    }
  })

  // 监听托盘操作
  window.electronAPI.menu.onTrayAction((action) => {
    switch (action) {
      case 'tray-action-2':
        appStore.addLog('托盘操作: 托盘操作 2', 'success')
        appStore.showNotification('托盘菜单', '执行了托盘操作 2')
        break
      default:
        appStore.addLog(`托盘操作: ${action}`, 'info')
    }
  })

  // 监听 Dock 操作 (Mac 特有)
  window.electronAPI.menu.onDockAction((action) => {
    switch (action) {
      case 'dock-action-1':
        appStore.addLog('Dock 操作: 快速操作 1', 'success')
        appStore.showNotification('Dock 菜单', '执行了快速操作 1')
        break
      case 'dock-action-2':
        appStore.addLog('Dock 操作: 快速操作 2', 'success')
        appStore.showNotification('Dock 菜单', '执行了快速操作 2')
        break
      default:
        appStore.addLog(`Dock 操作: ${action}`, 'info')
    }
  })
}
</script>

<style scoped>
.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  gap: 8px;
}
</style> 
