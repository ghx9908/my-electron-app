<template>
  <div class="window-management">
    <n-card title="🪟 窗口管理" class="demo-card">
      <n-space vertical size="large">
        <!-- 窗口管理说明 -->
        <n-card title="窗口管理说明" size="small">
          <n-space vertical>
            <n-p>主窗口可以创建和管理多个子窗口，每个子窗口都是独立的 BrowserWindow 实例。</n-p>
            <n-alert type="info" title="子窗口特点">
              <ul>
                <li>独立于主窗口</li>
                <li>可以有自己的菜单</li>
                <li>可以独立关闭</li>
                <li>可以与主窗口通信</li>
                <li>支持不同的窗口类型</li>
              </ul>
            </n-alert>
          </n-space>
        </n-card>

        <!-- 子窗口操作 -->
        <n-card title="子窗口操作" size="small">
          <n-space vertical>
            <n-space>
              <n-button 
                v-for="windowType in windowTypes" 
                :key="windowType.key"
                @click="createChildWindow(windowType.key)"
                type="primary"
              >
                {{ windowType.label }}
              </n-button>
            </n-space>
            <n-button @click="closeAllChildWindows" type="error">
              关闭所有子窗口
            </n-button>
          </n-space>
        </n-card>

        <!-- 窗口信息 -->
        <n-card title="窗口信息" size="small">
          <n-space vertical>
            <n-space>
              <n-button @click="getWindowInfo">获取窗口信息</n-button>
              <n-button @click="refreshWindowInfo">刷新信息</n-button>
            </n-space>
            
            <n-descriptions v-if="windowInfo" bordered>
              <n-descriptions-item label="主窗口">
                <n-tag :type="windowInfo.mainWindow.isDestroyed ? 'error' : 'success'">
                  {{ windowInfo.mainWindow.title }}
                </n-tag>
              </n-descriptions-item>
              <n-descriptions-item label="子窗口数量">
                <n-tag type="info">{{ windowInfo.childWindows.length }}</n-tag>
              </n-descriptions-item>
              <n-descriptions-item label="主窗口状态">
                <n-tag :type="windowInfo.mainWindow.isVisible ? 'success' : 'warning'">
                  {{ windowInfo.mainWindow.isVisible ? '可见' : '隐藏' }}
                </n-tag>
              </n-descriptions-item>
            </n-descriptions>

            <!-- 子窗口列表 -->
            <div v-if="windowInfo && windowInfo.childWindows.length > 0">
              <n-h4>子窗口列表：</n-h4>
              <n-space vertical>
                <n-card 
                  v-for="(child, index) in windowInfo.childWindows" 
                  :key="index"
                  size="small"
                >
                  <n-space justify="space-between" align="center">
                    <n-space vertical>
                      <n-text strong>{{ child.title }}</n-text>
                      <n-text depth="3">ID: {{ child.id }}</n-text>
                    </n-space>
                    <n-space>
                      <n-tag :type="child.isVisible ? 'success' : 'warning'">
                        {{ child.isVisible ? '可见' : '隐藏' }}
                      </n-tag>
                      <n-tag :type="child.isDestroyed ? 'error' : 'success'">
                        {{ child.isDestroyed ? '已销毁' : '活跃' }}
                      </n-tag>
                    </n-space>
                  </n-space>
                </n-card>
              </n-space>
            </div>
          </n-space>
        </n-card>

        <!-- 窗口类型说明 -->
        <n-card title="窗口类型说明" size="small">
          <n-space vertical>
            <n-descriptions bordered>
              <n-descriptions-item 
                v-for="windowType in windowTypes" 
                :key="windowType.key"
                :label="windowType.label"
              >
                {{ windowType.description }}
              </n-descriptions-item>
            </n-descriptions>
          </n-space>
        </n-card>

        <!-- 操作日志 -->
        <n-card title="操作日志" size="small">
          <n-space vertical>
            <div class="log-container">
              <div 
                v-for="(log, index) in logs" 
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
import { useAppStore } from '../stores/app'
import { useWindowStore } from '../stores/window'
import {
  NCard,
  NSpace,
  NP,
  NButton,
  NAlert,
  NText,
  NTag,
  NDescriptions,
  NDescriptionsItem,
  NH4
} from 'naive-ui'

const appStore = useAppStore()
const windowStore = useWindowStore()

// 窗口类型
const windowTypes = [
  {
    key: 'default',
    label: '新建子窗口',
    description: '创建一个基本的子窗口，用于演示窗口管理功能。'
  },
  {
    key: 'settings',
    label: '设置窗口',
    description: '创建设置窗口，通常用于应用配置和参数调整。'
  },
  {
    key: 'help',
    label: '帮助窗口',
    description: '创建帮助窗口，显示应用使用说明和帮助信息。'
  },
  {
    key: 'about',
    label: '关于窗口',
    description: '创建关于窗口，显示应用版本信息和开发团队信息。'
  }
]

// 计算属性
const logs = computed(() => appStore.logs)
const windowInfo = computed(() => windowStore.windowInfo)

// 方法
const createChildWindow = async (type) => {
  const result = await windowStore.createChildWindow(type)
  if (result.success) {
    appStore.addLog(`创建子窗口: ${type}`, 'success')
    appStore.showNotification('子窗口', `已创建${type}窗口`)
  } else {
    appStore.addLog(`创建子窗口失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `创建子窗口失败: ${result.error}`, 'error')
  }
}

const closeAllChildWindows = async () => {
  const result = await windowStore.closeAllChildWindows()
  if (result.success) {
    appStore.addLog('关闭所有子窗口', 'warning')
    appStore.showNotification('子窗口', '已关闭所有子窗口')
  } else {
    appStore.addLog(`关闭子窗口失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `关闭子窗口失败: ${result.error}`, 'error')
  }
}

const getWindowInfo = async () => {
  const result = await windowStore.getWindowInfo()
  if (result.success) {
    appStore.addLog('获取窗口信息成功', 'success')
    appStore.showNotification('窗口信息', `主窗口: ${result.info.mainWindow.title}, 子窗口: ${result.info.childWindows.length} 个`)
  } else {
    appStore.addLog(`获取窗口信息失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `获取窗口信息失败: ${result.error}`, 'error')
  }
}

const refreshWindowInfo = async () => {
  await getWindowInfo()
  appStore.addLog('刷新窗口信息', 'info')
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
.window-management {
  max-width: 800px;
  margin: 0 auto;
}

.demo-card {
  margin-bottom: 24px;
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