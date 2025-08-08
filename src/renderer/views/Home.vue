<template>
  <div class="home">
    <n-card title="🍽️ Electron 应用首页" class="welcome-card">
      <n-space vertical size="large">
        <div class="welcome-content">
          <n-h1>欢迎使用 Electron 应用</n-h1>
          <n-p>这是一个使用现代技术栈构建的桌面应用示例，包含以下功能：</n-p>
        </div>

        <n-grid :cols="3" :x-gap="16" :y-gap="16">
          <n-grid-item v-for="feature in features" :key="feature.key">
            <n-card :title="feature.title" class="feature-card">
              <template #header-extra>
                <n-icon size="24" :color="feature.color">
                  <component :is="feature.icon" />
                </n-icon>
              </template>
              <n-p>{{ feature.description }}</n-p>
              <template #action>
                <n-button type="primary" @click="navigateTo(feature.path)">
                  查看详情
                </n-button>
              </template>
            </n-card>
          </n-grid-item>
        </n-grid>

        <n-card title="📊 应用状态">
          <n-space vertical>
            <n-space>
              <n-tag :type="networkStatus.enabled ? 'success' : 'error'">
                网络拦截器: {{ networkStatus.enabled ? '已启用' : '已禁用' }}
              </n-tag>
              <n-tag type="info">
                拦截器数量: {{ networkStatus.interceptors.length }}
              </n-tag>
            </n-space>
            <n-space>
              <n-button @click="toggleNetworkInterceptor">
                {{ networkStatus.enabled ? '禁用' : '启用' }}网络拦截器
              </n-button>
              <n-button @click="openDevTools">
                打开开发者工具
              </n-button>
            </n-space>
          </n-space>
        </n-card>

        <n-card title="📝 最近操作日志">
          <n-space vertical>
            <div class="log-container">
              <div 
                v-for="(log, index) in recentLogs" 
                :key="index"
                :class="['log-entry', `log-${log.type}`]"
              >
                [{{ log.timestamp }}] {{ log.message }}
              </div>
            </div>
            <n-space>
              <n-button @click="clearLogs">清空日志</n-button>
              <n-button @click="addTestLog">添加测试日志</n-button>
            </n-space>
          </n-space>
        </n-card>
      </n-space>
    </n-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'
import { useNetworkStore } from '../stores/network'
import {
  NCard,
  NSpace,
  NGrid,
  NGridItem,
  NButton,
  NH1,
  NP,
  NIcon,
  NTag
} from 'naive-ui'
import {
  MenuOutline,
  PeopleOutline,
  ChatbubblesOutline,
  GlobeOutline,
  CodeSlashOutline,
  HomeOutline,
  LinkOutline
} from '@vicons/ionicons5'

const router = useRouter()
const appStore = useAppStore()
const networkStore = useNetworkStore()

// 功能列表
const features = [
  {
    key: 'menu-demo',
    title: '菜单演示',
    description: '展示 Electron 的各种菜单功能，包括窗口菜单、上下文菜单、托盘菜单和 Dock 菜单。',
    icon: MenuOutline,
    color: '#3498db',
    path: '/menu-demo'
  },
  {
    key: 'window-management',
    title: '窗口管理',
    description: '演示主窗口如何创建和管理多个子窗口，每个子窗口都是独立的 BrowserWindow 实例。',
    icon: PeopleOutline,
    color: '#2ecc71',
    path: '/window-management'
  },
  {
    key: 'window-communication',
    title: '窗口通信',
    description: '展示主窗口与子窗口之间的多种通信方式，包括消息传递和广播功能。',
    icon: ChatbubblesOutline,
    color: '#f39c12',
    path: '/window-communication'
  },
  {
    key: 'network-interceptor',
    title: '网络拦截器',
    description: '演示 Electron 网络拦截功能，可以拦截、修改和监控所有网络请求。',
    icon: GlobeOutline,
    color: '#e74c3c',
    path: '/network-interceptor'
  },
  {
    key: 'api-test',
    title: 'API 测试',
    description: '使用 Alova 进行网络请求测试，展示各种 HTTP 方法和响应处理。',
    icon: CodeSlashOutline,
    color: '#9b59b6',
    path: '/api-test'
  },
  {
    key: 'protocol-demo',
    title: '协议演示',
    description: '演示如何使用 Electron 的协议模块，拦截和处理自定义协议请求。',
    icon: LinkOutline,
    color: '#1abc9c',
    path: '/protocol-demo'
  }
]

// 计算属性
const networkStatus = computed(() => networkStore.networkStatus)
const recentLogs = computed(() => appStore.logs.slice(-10))

// 方法
const navigateTo = (path) => {
  router.push(path)
}

const toggleNetworkInterceptor = async () => {
  if (networkStatus.value.enabled) {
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

const openDevTools = () => {
  if (window.electronAPI?.window?.toggleDevTools) {
    window.electronAPI.window.toggleDevTools()
    appStore.addLog('打开开发者工具', 'info')
  }
}

const clearLogs = () => {
  appStore.clearLogs()
  appStore.addLog('日志已清空', 'info')
}

const addTestLog = () => {
  appStore.addLog('这是一条测试日志', 'info')
}
</script>

<style scoped>
.home {
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-card {
  margin-bottom: 24px;
}

.welcome-content {
  text-align: center;
  margin-bottom: 32px;
}

.feature-card {
  height: 100%;
  transition: transform 0.2s ease;
}

.feature-card:hover {
  transform: translateY(-2px);
}

.log-container {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 16px;
  background: #f9f9f9;
}

.log-entry {
  padding: 4px 8px;
  margin-bottom: 4px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
}

.log-success {
  background: rgba(46, 204, 113, 0.1);
  color: #27ae60;
  border-left: 3px solid #2ecc71;
}

.log-error {
  background: rgba(231, 76, 60, 0.1);
  color: #c0392b;
  border-left: 3px solid #e74c3c;
}

.log-warning {
  background: rgba(243, 156, 18, 0.1);
  color: #e67e22;
  border-left: 3px solid #f39c12;
}

.log-info {
  background: rgba(52, 152, 219, 0.1);
  color: #2980b9;
  border-left: 3px solid #3498db;
}
</style> 
