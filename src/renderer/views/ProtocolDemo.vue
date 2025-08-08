<template>
  <div class="protocol-demo">
    <n-card title="🔗 应用内协议演示">
      <n-space vertical size="large">
        <!-- 协议状态 -->
        <n-card title="协议状态" size="small">
          <n-descriptions :column="2" bordered>
            <n-descriptions-item label="协议名称">
              <n-tag :type="protocolStatus.registered ? 'success' : 'error'">
                {{ protocolStatus.protocolName }}://
              </n-tag>
            </n-descriptions-item>
            <n-descriptions-item label="注册状态">
              <n-tag :type="protocolStatus.registered ? 'success' : 'error'">
                {{ protocolStatus.registered ? '已注册' : '未注册' }}
              </n-tag>
            </n-descriptions-item>
          </n-descriptions>
        </n-card>

        <!-- 协议示例 -->
        <n-card title="协议URL示例" size="small">
          <n-space vertical>
            <div v-for="(example, index) in protocolStatus.examples" :key="index" class="protocol-example">
              <n-space align="center" justify="space-between">
                <div>
                  <n-text strong>{{ example.name }}</n-text>
                  <br>
                  <n-text type="secondary" size="small">{{ example.description }}</n-text>
                </div>
                <n-space>
                  <n-button size="small" @click="copyUrl(example.url)">
                    复制URL
                  </n-button>
                  <n-button size="small" @click="testUrl(example.url)">
                    测试
                  </n-button>
                </n-space>
              </n-space>
              <n-input :value="example.url" readonly size="small" class="url-input" />
            </div>
          </n-space>
        </n-card>

        <!-- 自定义协议测试 -->
        <n-card title="自定义协议测试" size="small">
          <n-space vertical>
            <n-space>
              <n-select v-model:value="selectedAction" :options="actionOptions" placeholder="选择操作" />
              <n-input v-model:value="customParams" placeholder="参数 (JSON格式)" />
              <n-button @click="generateCustomUrl">生成URL</n-button>
            </n-space>
            
            <div v-if="customUrl" class="custom-url">
              <n-text>生成的URL:</n-text>
              <n-input :value="customUrl" readonly />
              <n-space>
                <n-button size="small" @click="copyUrl(customUrl)">复制</n-button>
                <n-button size="small" @click="testUrl(customUrl)">测试</n-button>
                <n-button size="small" @click="openUrl(customUrl)">在浏览器中打开</n-button>
              </n-space>
            </div>
          </n-space>
        </n-card>

        <!-- 协议事件监听 -->
        <n-card title="协议事件监听" size="small">
          <n-space vertical>
            <n-button @click="startListening">开始监听协议事件</n-button>
            <n-button @click="stopListening">停止监听</n-button>
            
            <div v-if="protocolEvents.length > 0" class="events-list">
              <n-text strong>最近的事件:</n-text>
              <n-list>
                <n-list-item v-for="(event, index) in protocolEvents.slice(-5)" :key="index">
                  <n-space vertical>
                    <n-text type="primary">{{ event.type }}</n-text>
                    <n-text size="small">{{ formatTime(event.timestamp) }}</n-text>
                    <n-text size="small" type="secondary">{{ JSON.stringify(event.data) }}</n-text>
                  </n-space>
                </n-list-item>
              </n-list>
            </div>
          </n-space>
        </n-card>

        <!-- 快速测试按钮 -->
        <n-card title="快速测试" size="small">
          <n-space>
            <n-button @click="quickTest('open-window', { type: 'settings', title: '设置窗口' })">
              打开设置窗口
            </n-button>
            <n-button @click="quickTest('send-message', { message: 'Hello from quick test!', target: 'all' })">
              发送消息
            </n-button>
            <n-button @click="quickTest('navigate', { route: '/window-management' })">
              导航到窗口管理
            </n-button>
            <n-button @click="quickTest('system-action', { action: 'devtools' })">
              打开开发者工具
            </n-button>
            <n-button @click="quickTest('test', { type: 'quick', data: 'test data' })">
              执行测试
            </n-button>
          </n-space>
        </n-card>

        <!-- 使用说明 -->
        <n-card title="使用说明" size="small">
          <n-alert type="info" title="协议使用说明">
            <template #default>
              <n-space vertical>
                <n-text>1. 协议格式: <code>electron-demo://action?param1=value1&param2=value2</code></n-text>
                <n-text>2. 支持的操作: open-window, send-message, navigate, system-action, test</n-text>
                <n-text>3. 可以在浏览器地址栏输入协议URL来测试</n-text>
                <n-text>4. 也可以在其他应用中通过链接调用协议</n-text>
                <n-text>5. 使用快捷键 CmdOrCtrl+Shift+P 查看协议状态</n-text>
              </n-space>
            </template>
          </n-alert>
        </n-card>
      </n-space>
    </n-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'
import { 
  NCard, NSpace, NButton, NText, NTag, NDescriptions, NDescriptionsItem, 
  NInput, NSelect, NList, NListItem, NAlert 
} from 'naive-ui'

const router = useRouter()
const appStore = useAppStore()

// 响应式数据
const protocolStatus = ref({
  registered: false,
  protocolName: 'electron-demo',
  examples: []
})

const selectedAction = ref('open-window')
const customParams = ref('{}')
const customUrl = ref('')
const protocolEvents = ref([])
const isListening = ref(false)

// 操作选项
const actionOptions = [
  { label: '打开窗口', value: 'open-window' },
  { label: '发送消息', value: 'send-message' },
  { label: '导航', value: 'navigate' },
  { label: '系统操作', value: 'system-action' },
  { label: '测试', value: 'test' }
]

// 获取协议状态
const getProtocolStatus = async () => {
  try {
    const status = await window.electronAPI.protocol.getStatus()
    protocolStatus.value = status
    appStore.addLog(`协议状态获取成功: ${status.registered ? '已注册' : '未注册'}`, 'success')
  } catch (error) {
    appStore.addLog(`协议状态获取失败: ${error.message}`, 'error')
  }
}

// 复制URL到剪贴板
const copyUrl = async (url) => {
  try {
    await window.electronAPI.protocol.copyUrl(url)
    appStore.showNotification('成功', '协议URL已复制到剪贴板', 'success')
  } catch (error) {
    appStore.showNotification('错误', `复制失败: ${error.message}`, 'error')
  }
}

// 测试协议URL
const testUrl = async (url) => {
  try {
    const result = await window.electronAPI.protocol.testUrl(url)
    if (result.success) {
      appStore.showNotification('成功', result.message, 'success')
      appStore.addLog(`协议URL测试成功: ${url}`, 'success')
    } else {
      appStore.showNotification('错误', result.error, 'error')
      appStore.addLog(`协议URL测试失败: ${result.error}`, 'error')
    }
  } catch (error) {
    appStore.showNotification('错误', `测试失败: ${error.message}`, 'error')
  }
}

// 在浏览器中打开URL
const openUrl = async (url) => {
  try {
    await window.electronAPI.protocol.openUrl(url)
    appStore.showNotification('成功', '协议URL已在浏览器中打开', 'success')
  } catch (error) {
    appStore.showNotification('错误', `打开失败: ${error.message}`, 'error')
  }
}

// 生成自定义URL
const generateCustomUrl = async () => {
  try {
    let params = {}
    try {
      params = JSON.parse(customParams.value)
    } catch (e) {
      appStore.showNotification('错误', '参数格式错误，请使用有效的JSON', 'error')
      return
    }

    const result = await window.electronAPI.protocol.generateUrl(selectedAction.value, params)
    if (result.success) {
      customUrl.value = result.url
      appStore.addLog(`生成协议URL: ${result.url}`, 'info')
    } else {
      appStore.showNotification('错误', 'URL生成失败', 'error')
    }
  } catch (error) {
    appStore.showNotification('错误', `生成失败: ${error.message}`, 'error')
  }
}

// 快速测试
const quickTest = async (action, params) => {
  try {
    const result = await window.electronAPI.protocol.generateUrl(action, params)
    if (result.success) {
      await testUrl(result.url)
    }
  } catch (error) {
    appStore.showNotification('错误', `快速测试失败: ${error.message}`, 'error')
  }
}

// 开始监听协议事件
const startListening = () => {
  if (isListening.value) return

  isListening.value = true
  
  // 监听各种协议事件
  window.electronAPI.protocol.onProtocolAction((data) => {
    protocolEvents.value.push({
      type: 'protocol-action',
      data,
      timestamp: Date.now()
    })
    appStore.addLog(`收到协议动作: ${JSON.stringify(data)}`, 'info')
  })

  window.electronAPI.protocol.onProtocolNavigate((data) => {
    protocolEvents.value.push({
      type: 'protocol-navigate',
      data,
      timestamp: Date.now()
    })
    appStore.addLog(`收到协议导航: ${JSON.stringify(data)}`, 'info')
    
    // 自动导航
    if (data.route) {
      router.push(data.route)
    }
  })

  window.electronAPI.protocol.onProtocolTest((data) => {
    protocolEvents.value.push({
      type: 'protocol-test',
      data,
      timestamp: Date.now()
    })
    appStore.addLog(`收到协议测试: ${JSON.stringify(data)}`, 'info')
  })

  window.electronAPI.protocol.onProtocolMessage((data) => {
    protocolEvents.value.push({
      type: 'protocol-message',
      data,
      timestamp: Date.now()
    })
    appStore.addLog(`收到协议消息: ${JSON.stringify(data)}`, 'info')
  })

  window.electronAPI.protocol.onProtocolUnknown((data) => {
    protocolEvents.value.push({
      type: 'protocol-unknown',
      data,
      timestamp: Date.now()
    })
    appStore.addLog(`收到未知协议: ${JSON.stringify(data)}`, 'warning')
  })

  appStore.showNotification('成功', '开始监听协议事件', 'success')
}

// 停止监听协议事件
const stopListening = () => {
  if (!isListening.value) return

  isListening.value = false
  window.electronAPI.protocol.removeProtocolListeners()
  appStore.showNotification('成功', '停止监听协议事件', 'success')
}

// 格式化时间
const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleTimeString()
}

// 组件挂载时获取协议状态
onMounted(() => {
  getProtocolStatus()
})

// 组件卸载时停止监听
onUnmounted(() => {
  if (isListening.value) {
    stopListening()
  }
})
</script>

<style scoped>
.protocol-demo {
  padding: 20px;
}

.protocol-example {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
}

.url-input {
  margin-top: 8px;
}

.custom-url {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 12px;
  margin-top: 12px;
}

.events-list {
  margin-top: 12px;
}

code {
  background-color: #f5f5f5;
  padding: 2px 4px;
  border-radius: 4px;
  font-family: 'Fira Code', monospace;
}
</style> 
