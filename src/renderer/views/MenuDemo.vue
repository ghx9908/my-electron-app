<template>
  <div class="menu-demo">
    <n-card title="📋 菜单演示" class="demo-card">
      <n-space vertical size="large">
        <!-- 窗口菜单 -->
        <n-card title="窗口菜单 (Application Menu)" size="small">
          <n-space vertical>
            <n-p>这是应用的主菜单，位于窗口顶部。包含文件、编辑、视图、窗口、帮助等标准菜单项。</n-p>
            <n-alert type="info" title="操作提示">
              请尝试使用菜单栏中的各种功能：
              <ul>
                <li>文件 → 新建 (Ctrl+N)</li>
                <li>文件 → 打开 (Ctrl+O)</li>
                <li>视图 → 切换开发者工具</li>
                <li>窗口 → 显示托盘菜单</li>
              </ul>
            </n-alert>
          </n-space>
        </n-card>

        <!-- 上下文菜单 -->
        <n-card title="上下文菜单 (Context Menu)" size="small">
          <n-space vertical>
            <n-p>右键点击时显示的上下文菜单，提供与当前内容相关的操作。</n-p>
            <n-alert type="info" title="操作提示">
              在下面的区域右键点击，查看上下文菜单：
            </n-alert>
            <div 
              class="context-menu-area"
              @contextmenu="handleContextMenu"
            >
              <n-space vertical>
                <n-text>🖱️ 右键点击这里查看上下文菜单</n-text>
                <n-text>这个区域支持复制、粘贴等操作</n-text>
                <n-text>你可以选择文本，然后右键查看菜单选项</n-text>
              </n-space>
            </div>
          </n-space>
        </n-card>

        <!-- 托盘菜单 -->
        <n-card title="托盘菜单 (Tray Menu)" size="small">
          <n-space vertical>
            <n-p>系统托盘区域的菜单，即使窗口最小化也能访问。</n-p>
            <n-space>
              <n-button @click="showTrayInfo">显示托盘信息</n-button>
              <n-button @click="hideWindow">隐藏窗口</n-button>
              <n-button @click="showWindow">显示窗口</n-button>
            </n-space>
            <n-alert type="warning" title="托盘操作">
              点击托盘图标或使用托盘菜单进行各种操作。托盘图标位于系统托盘区域。
            </n-alert>
          </n-space>
        </n-card>

        <!-- Dock 菜单 -->
        <n-card title="Dock 菜单 (Dock Menu)" size="small">
          <n-space vertical>
            <n-p>在 Mac 平台上，右键点击 Dock 中的应用图标时显示的菜单。</n-p>
            <n-alert type="info" title="Mac 特有功能">
              在 Mac 上，右键点击 Dock 中的应用图标查看菜单：
              <ul>
                <li>新建窗口</li>
                <li>快速操作 1</li>
                <li>快速操作 2</li>
              </ul>
            </n-alert>
          </n-space>
        </n-card>

        <!-- 平台信息 -->
        <n-card title="平台特性" size="small">
          <n-space vertical>
            <n-tag v-for="feature in platformFeatures" :key="feature.name" :type="feature.type">
              {{ feature.name }}
            </n-tag>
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
import {
  NCard,
  NSpace,
  NP,
  NButton,
  NAlert,
  NText,
  NTag
} from 'naive-ui'

const appStore = useAppStore()

// 平台特性
const platformFeatures = [
  { name: '✅ 窗口菜单 - 所有平台', type: 'success' },
  { name: '✅ 上下文菜单 - 所有平台', type: 'success' },
  { name: '✅ 托盘菜单 - 所有平台', type: 'success' },
  { name: '🍎 Dock 菜单 - 仅 Mac 平台', type: 'warning' }
]

// 计算属性
const logs = computed(() => appStore.logs)

// 方法
const handleContextMenu = (e) => {
  e.preventDefault()
  if (window.electronAPI?.menu?.showContextMenu) {
    window.electronAPI.menu.showContextMenu()
    appStore.addLog('显示上下文菜单', 'info')
  }
}

const showTrayInfo = () => {
  appStore.addLog('显示托盘信息', 'info')
  appStore.showNotification('托盘信息', '托盘图标位于系统托盘区域，右键点击可查看菜单')
}

const hideWindow = () => {
  appStore.addLog('隐藏窗口', 'warning')
  if (window.electronAPI?.window?.hide) {
    window.electronAPI.window.hide()
    appStore.showNotification('窗口操作', '窗口已隐藏，点击托盘图标可重新显示')
  }
}

const showWindow = () => {
  appStore.addLog('显示窗口', 'info')
  if (window.electronAPI?.window?.show) {
    window.electronAPI.window.show()
    appStore.showNotification('窗口操作', '窗口已显示')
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
.menu-demo {
  max-width: 800px;
  margin: 0 auto;
}

.demo-card {
  margin-bottom: 24px;
}

.context-menu-area {
  border: 2px dashed #ddd;
  border-radius: 8px;
  padding: 20px;
  background: #f9f9f9;
  cursor: pointer;
  transition: all 0.2s ease;
}

.context-menu-area:hover {
  border-color: #3498db;
  background: #f0f8ff;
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
