<template>
  <div class="window-communication">
    <n-card title="📡 窗口通信" class="demo-card">
      <n-space vertical size="large">
        <!-- 通信说明 -->
        <n-card title="窗口通信说明" size="small">
          <n-space vertical>
            <n-p>主窗口与子窗口之间可以通过多种方式进行通信。</n-p>
            <n-alert type="info" title="通信方式">
              <ul>
                <li>直接消息传递 - 主窗口向特定子窗口发送消息</li>
                <li>广播消息 - 主窗口向所有子窗口发送消息</li>
                <li>子窗口响应 - 子窗口向主窗口发送消息</li>
                <li>窗口信息查询 - 获取所有窗口的状态信息</li>
              </ul>
            </n-alert>
          </n-space>
        </n-card>

        <!-- 消息发送 -->
        <n-card title="消息发送" size="small">
          <n-space vertical>
            <n-input-group>
              <n-input 
                v-model:value="messageInput" 
                placeholder="输入要发送到子窗口的消息"
                @keyup.enter="sendToChildWindow"
              />
              <n-button @click="sendToChildWindow" type="primary">
                发送到子窗口
              </n-button>
            </n-input-group>
            
            <n-space>
              <n-button @click="broadcastMessage">广播消息</n-button>
              <n-button @click="sendToSpecificChild">发送到指定子窗口</n-button>
              <n-button @click="getWindowInfo">获取窗口信息</n-button>
            </n-space>
          </n-space>
        </n-card>

        <!-- 窗口信息 -->
        <n-card title="窗口信息" size="small">
          <n-space vertical>
            <n-descriptions v-if="windowInfo" bordered>
              <n-descriptions-item label="主窗口">
                <n-tag :type="windowInfo.mainWindow.isDestroyed ? 'error' : 'success'">
                  {{ windowInfo.mainWindow.title }}
                </n-tag>
              </n-descriptions-item>
              <n-descriptions-item label="子窗口数量">
                <n-tag type="info">{{ windowInfo.childWindows.length }}</n-tag>
              </n-descriptions-item>
              <n-descriptions-item label="通信状态">
                <n-tag type="success">正常</n-tag>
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
                      <n-text depth="3">索引: {{ child.index }}, ID: {{ child.id }}</n-text>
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

        <!-- 通信测试 -->
        <n-card title="通信测试" size="small">
          <n-space vertical>
            <n-alert type="info" title="测试说明">
              请先创建一些子窗口，然后测试各种通信功能。
            </n-alert>
            
            <n-space>
              <n-button @click="testDirectMessage">测试直接消息</n-button>
              <n-button @click="testBroadcastMessage">测试广播消息</n-button>
              <n-button @click="testWindowInfo">测试窗口信息</n-button>
            </n-space>
          </n-space>
        </n-card>

        <!-- 消息历史 -->
        <n-card title="消息历史" size="small">
          <n-space vertical>
            <div class="message-container">
              <div 
                v-for="(message, index) in messageHistory" 
                :key="index"
                :class="['message-entry', `message-${message.type}`]"
              >
                <div class="message-header">
                  <span class="message-time">{{ message.timestamp }}</span>
                  <span class="message-type">{{ message.type }}</span>
                </div>
                <div class="message-content">{{ message.content }}</div>
              </div>
            </div>
            <n-space>
              <n-button @click="clearMessages">清空消息</n-button>
              <n-button @click="addTestMessage">添加测试消息</n-button>
            </n-space>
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
import { computed, ref } from 'vue'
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
  NH4,
  NInput,
  NInputGroup
} from 'naive-ui'

const appStore = useAppStore()
const windowStore = useWindowStore()

// 响应式数据
const messageInput = ref('')
const messageHistory = ref([])

// 计算属性
const logs = computed(() => appStore.logs)
const windowInfo = computed(() => windowStore.windowInfo)

// 方法
const sendToChildWindow = async () => {
  if (!messageInput.value.trim()) {
    appStore.addLog('请输入要发送的消息', 'warning')
    return
  }
  
  const result = await windowStore.sendToChildWindow(0)
  if (result.success) {
    addMessage('发送', `发送消息到子窗口: ${result.message}`)
    appStore.addLog(`发送消息到子窗口: ${result.message}`, 'success')
    appStore.showNotification('通信', '消息已发送到子窗口')
  } else {
    appStore.addLog(`发送失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `发送失败: ${result.error}`, 'error')
  }
}

const broadcastMessage = async () => {
  const result = await windowStore.broadcastMessage('来自主窗口的广播消息')
  if (result.success) {
    addMessage('广播', `广播消息成功，发送到 ${result.count} 个窗口`)
    appStore.addLog(`广播消息成功，发送到 ${result.count} 个窗口`, 'success')
    appStore.showNotification('广播', `消息已发送到 ${result.count} 个窗口`)
  } else {
    appStore.addLog(`广播失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `广播失败: ${result.error}`, 'error')
  }
}

const sendToSpecificChild = async () => {
  const result = await windowStore.sendToSpecificChild(0, '发送到指定子窗口的消息')
  if (result.success) {
    addMessage('指定', '发送消息到指定子窗口成功')
    appStore.addLog('发送消息到指定子窗口成功', 'success')
    appStore.showNotification('通信', '消息已发送到指定子窗口')
  } else {
    appStore.addLog(`发送失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `发送失败: ${result.error}`, 'error')
  }
}

const getWindowInfo = async () => {
  const result = await windowStore.getWindowInfo()
  if (result.success) {
    addMessage('查询', `获取窗口信息成功，主窗口: ${result.info.mainWindow.title}, 子窗口: ${result.info.childWindows.length} 个`)
    appStore.addLog('获取窗口信息成功', 'success')
    appStore.showNotification('窗口信息', `主窗口: ${result.info.mainWindow.title}, 子窗口: ${result.info.childWindows.length} 个`)
  } else {
    appStore.addLog(`获取窗口信息失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `获取窗口信息失败: ${result.error}`, 'error')
  }
}

const testDirectMessage = async () => {
  const result = await windowStore.sendToSpecificChild(0, '这是一条测试直接消息')
  if (result.success) {
    addMessage('测试', '测试直接消息发送成功')
    appStore.addLog('测试直接消息发送成功', 'success')
  } else {
    addMessage('测试', `测试直接消息发送失败: ${result.error}`)
    appStore.addLog(`测试直接消息发送失败: ${result.error}`, 'error')
  }
}

const testBroadcastMessage = async () => {
  const result = await windowStore.broadcastMessage('这是一条测试广播消息')
  if (result.success) {
    addMessage('测试', `测试广播消息发送成功，发送到 ${result.count} 个窗口`)
    appStore.addLog(`测试广播消息发送成功，发送到 ${result.count} 个窗口`, 'success')
  } else {
    addMessage('测试', `测试广播消息发送失败: ${result.error}`)
    appStore.addLog(`测试广播消息发送失败: ${result.error}`, 'error')
  }
}

const testWindowInfo = async () => {
  const result = await windowStore.getWindowInfo()
  if (result.success) {
    addMessage('测试', `测试窗口信息查询成功，子窗口数量: ${result.info.childWindows.length}`)
    appStore.addLog('测试窗口信息查询成功', 'success')
  } else {
    addMessage('测试', `测试窗口信息查询失败: ${result.error}`)
    appStore.addLog(`测试窗口信息查询失败: ${result.error}`, 'error')
  }
}

const addMessage = (type, content) => {
  const timestamp = new Date().toLocaleTimeString()
  messageHistory.value.push({ type, content, timestamp })
  
  // 限制消息历史数量
  if (messageHistory.value.length > 50) {
    messageHistory.value = messageHistory.value.slice(-25)
  }
}

const clearMessages = () => {
  messageHistory.value = []
  appStore.addLog('消息历史已清空', 'info')
}

const addTestMessage = () => {
  addMessage('测试', '这是一条测试消息')
  appStore.addLog('添加测试消息', 'info')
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
.window-communication {
  max-width: 800px;
  margin: 0 auto;
}

.demo-card {
  margin-bottom: 24px;
}

.message-container {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 16px;
  background: #f9f9f9;
}

.message-entry {
  padding: 8px;
  margin-bottom: 8px;
  border-radius: 6px;
  background: white;
  border-left: 4px solid #3498db;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
  font-size: 12px;
}

.message-time {
  color: #666;
}

.message-type {
  background: #3498db;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
}

.message-content {
  font-size: 14px;
  line-height: 1.4;
}

.message-发送 {
  border-left-color: #2ecc71;
}

.message-广播 {
  border-left-color: #f39c12;
}

.message-指定 {
  border-left-color: #9b59b6;
}

.message-查询 {
  border-left-color: #3498db;
}

.message-测试 {
  border-left-color: #e74c3c;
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
