<template>
  <div class="api-test">
    <n-card title="🧪 API 测试" class="demo-card">
      <n-space vertical size="large">
        <!-- API 测试说明 -->
        <n-card title="API 测试说明" size="small">
          <n-space vertical>
            <n-p>使用 Alova 进行网络请求测试，展示各种 HTTP 方法和响应处理。</n-p>
            <n-alert type="info" title="测试功能">
              <ul>
                <li>GET 请求测试</li>
                <li>POST 请求测试</li>
                <li>延迟请求测试</li>
                <li>错误请求测试</li>
                <li>自定义请求测试</li>
              </ul>
            </n-alert>
          </n-space>
        </n-card>

        <!-- 基础 API 测试 -->
        <n-card title="基础 API 测试" size="small">
          <n-space vertical>
            <n-space>
              <n-button @click="testGetUser">获取用户信息</n-button>
              <n-button @click="testPostData">发送 POST 数据</n-button>
              <n-button @click="testJson">测试 JSON</n-button>
              <n-button @click="testXml">测试 XML</n-button>
            </n-space>
            
            <n-space>
              <n-button @click="testHtml">测试 HTML</n-button>
              <n-button @click="testRedirect">测试重定向</n-button>
              <n-button @click="testStream">测试流式响应</n-button>
            </n-space>
          </n-space>
        </n-card>

        <!-- 高级测试 -->
        <n-card title="高级测试" size="small">
          <n-space vertical>
            <n-space>
              <n-button @click="testDelay">测试延迟 (2秒)</n-button>
              <n-button @click="testError">测试错误 (404)</n-button>
              <n-button @click="testCustomDelay">测试自定义延迟</n-button>
            </n-space>
            
            <n-input-group>
              <n-input 
                v-model:value="customDelay" 
                placeholder="延迟秒数" 
                type="number"
              />
              <n-button @click="testCustomDelay" type="primary">
                测试自定义延迟
              </n-button>
            </n-input-group>
          </n-space>
        </n-card>

        <!-- 请求历史 -->
        <n-card title="请求历史" size="small">
          <n-space vertical>
            <n-space>
              <n-button @click="clearHistory">清空历史</n-button>
              <n-button @click="exportHistory">导出历史</n-button>
            </n-space>
            
            <div class="history-container">
              <div 
                v-for="(item, index) in requestHistory" 
                :key="index"
                :class="['history-entry', `history-${item.status}`]"
              >
                <div class="history-header">
                  <span class="history-time">{{ item.timestamp }}</span>
                  <span class="history-status">{{ item.status }}</span>
                  <span class="history-duration">{{ item.duration }}ms</span>
                </div>
                <div class="history-url">{{ item.url }}</div>
                <div class="history-response">{{ item.response }}</div>
              </div>
            </div>
          </n-space>
        </n-card>

        <!-- 响应结果 -->
        <n-card title="最新响应结果" size="small">
          <n-space vertical>
            <n-space>
              <n-tag :type="lastResponse.status === 'success' ? 'success' : 'error'">
                {{ lastResponse.status }}
              </n-tag>
              <n-tag type="info">{{ lastResponse.duration }}ms</n-tag>
              <n-tag type="warning">{{ lastResponse.url }}</n-tag>
            </n-space>
            
            <n-card title="响应数据" size="small">
              <pre class="response-area">{{ lastResponse.data }}</pre>
            </n-card>
          </n-space>
        </n-card>

        <!-- 统计信息 -->
        <n-card title="统计信息" size="small">
          <n-space vertical>
            <n-descriptions bordered>
              <n-descriptions-item label="总请求数">
                <n-tag type="info">{{ stats.total }}</n-tag>
              </n-descriptions-item>
              <n-descriptions-item label="成功请求">
                <n-tag type="success">{{ stats.success }}</n-tag>
              </n-descriptions-item>
              <n-descriptions-item label="失败请求">
                <n-tag type="error">{{ stats.error }}</n-tag>
              </n-descriptions-item>
              <n-descriptions-item label="平均响应时间">
                <n-tag type="warning">{{ stats.avgDuration }}ms</n-tag>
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
import { computed, ref } from 'vue'
import { useAppStore } from '../stores/app'
import { testApi } from '../api'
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
  NInput,
  NInputGroup
} from 'naive-ui'

const appStore = useAppStore()

// 响应式数据
const requestHistory = ref([])
const lastResponse = ref({
  status: 'idle',
  duration: 0,
  url: '',
  data: ''
})
const customDelay = ref(3)

// 计算属性
const logs = computed(() => appStore.logs)

const stats = computed(() => {
  const total = requestHistory.value.length
  const success = requestHistory.value.filter(item => item.status === 'success').length
  const error = requestHistory.value.filter(item => item.status === 'error').length
  const avgDuration = total > 0 
    ? Math.round(requestHistory.value.reduce((sum, item) => sum + item.duration, 0) / total)
    : 0

  return { total, success, error, avgDuration }
})

// 方法
const addToHistory = (url, status, duration, response) => {
  const timestamp = new Date().toLocaleTimeString()
  requestHistory.value.unshift({
    timestamp,
    url,
    status,
    duration,
    response: typeof response === 'string' ? response : JSON.stringify(response, null, 2)
  })

  // 限制历史记录数量
  if (requestHistory.value.length > 50) {
    requestHistory.value = requestHistory.value.slice(0, 25)
  }

  // 更新最新响应
  lastResponse.value = {
    status,
    duration,
    url,
    data: typeof response === 'string' ? response : JSON.stringify(response, null, 2)
  }
}

const testGetUser = async () => {
  const startTime = Date.now()
  try {
    const response = await testApi.getUser()
    const duration = Date.now() - startTime
    addToHistory('GET /get', 'success', duration, response)
    appStore.addLog('获取用户信息成功', 'success')
  } catch (error) {
    const duration = Date.now() - startTime
    addToHistory('GET /get', 'error', duration, error.message)
    appStore.addLog(`获取用户信息失败: ${error.message}`, 'error')
  }
}

const testPostData = async () => {
  const startTime = Date.now()
  try {
    const data = { message: 'Hello from Electron!', timestamp: Date.now() }
    const response = await testApi.postData(data)
    const duration = Date.now() - startTime
    addToHistory('POST /post', 'success', duration, response)
    appStore.addLog('发送 POST 数据成功', 'success')
  } catch (error) {
    const duration = Date.now() - startTime
    addToHistory('POST /post', 'error', duration, error.message)
    appStore.addLog(`发送 POST 数据失败: ${error.message}`, 'error')
  }
}

const testJson = async () => {
  const startTime = Date.now()
  try {
    const response = await testApi.testJson()
    const duration = Date.now() - startTime
    addToHistory('GET /json', 'success', duration, response)
    appStore.addLog('测试 JSON 成功', 'success')
  } catch (error) {
    const duration = Date.now() - startTime
    addToHistory('GET /json', 'error', duration, error.message)
    appStore.addLog(`测试 JSON 失败: ${error.message}`, 'error')
  }
}

const testXml = async () => {
  const startTime = Date.now()
  try {
    const response = await testApi.testXml()
    const duration = Date.now() - startTime
    addToHistory('GET /xml', 'success', duration, response)
    appStore.addLog('测试 XML 成功', 'success')
  } catch (error) {
    const duration = Date.now() - startTime
    addToHistory('GET /xml', 'error', duration, error.message)
    appStore.addLog(`测试 XML 失败: ${error.message}`, 'error')
  }
}

const testHtml = async () => {
  const startTime = Date.now()
  try {
    const response = await testApi.testHtml()
    const duration = Date.now() - startTime
    addToHistory('GET /html', 'success', duration, response)
    appStore.addLog('测试 HTML 成功', 'success')
  } catch (error) {
    const duration = Date.now() - startTime
    addToHistory('GET /html', 'error', duration, error.message)
    appStore.addLog(`测试 HTML 失败: ${error.message}`, 'error')
  }
}

const testRedirect = async () => {
  const startTime = Date.now()
  try {
    const response = await testApi.testRedirect(1)
    const duration = Date.now() - startTime
    addToHistory('GET /redirect/1', 'success', duration, response)
    appStore.addLog('测试重定向成功', 'success')
  } catch (error) {
    const duration = Date.now() - startTime
    addToHistory('GET /redirect/1', 'error', duration, error.message)
    appStore.addLog(`测试重定向失败: ${error.message}`, 'error')
  }
}

const testStream = async () => {
  const startTime = Date.now()
  try {
    const response = await testApi.testStream(10)
    const duration = Date.now() - startTime
    addToHistory('GET /stream/10', 'success', duration, response)
    appStore.addLog('测试流式响应成功', 'success')
  } catch (error) {
    const duration = Date.now() - startTime
    addToHistory('GET /stream/10', 'error', duration, error.message)
    appStore.addLog(`测试流式响应失败: ${error.message}`, 'error')
  }
}

const testDelay = async () => {
  const startTime = Date.now()
  try {
    const response = await testApi.testDelay(2)
    const duration = Date.now() - startTime
    addToHistory('GET /delay/2', 'success', duration, response)
    appStore.addLog('测试延迟 (2秒) 成功', 'success')
  } catch (error) {
    const duration = Date.now() - startTime
    addToHistory('GET /delay/2', 'error', duration, error.message)
    appStore.addLog(`测试延迟 (2秒) 失败: ${error.message}`, 'error')
  }
}

const testError = async () => {
  const startTime = Date.now()
  try {
    const response = await testApi.testError(404)
    const duration = Date.now() - startTime
    addToHistory('GET /status/404', 'success', duration, response)
    appStore.addLog('测试错误 (404) 成功', 'success')
  } catch (error) {
    const duration = Date.now() - startTime
    addToHistory('GET /status/404', 'error', duration, error.message)
    appStore.addLog(`测试错误 (404) 失败: ${error.message}`, 'error')
  }
}

const testCustomDelay = async () => {
  const delay = customDelay.value || 3
  const startTime = Date.now()
  try {
    const response = await testApi.testDelay(delay)
    const duration = Date.now() - startTime
    addToHistory(`GET /delay/${delay}`, 'success', duration, response)
    appStore.addLog(`测试自定义延迟 (${delay}秒) 成功`, 'success')
  } catch (error) {
    const duration = Date.now() - startTime
    addToHistory(`GET /delay/${delay}`, 'error', duration, error.message)
    appStore.addLog(`测试自定义延迟 (${delay}秒) 失败: ${error.message}`, 'error')
  }
}

const clearHistory = () => {
  requestHistory.value = []
  lastResponse.value = {
    status: 'idle',
    duration: 0,
    url: '',
    data: ''
  }
  appStore.addLog('请求历史已清空', 'info')
}

const exportHistory = () => {
  const data = JSON.stringify(requestHistory.value, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `api-test-history-${new Date().toISOString().slice(0, 19)}.json`
  a.click()
  URL.revokeObjectURL(url)
  appStore.addLog('请求历史已导出', 'success')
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
.api-test {
  max-width: 800px;
  margin: 0 auto;
}

.demo-card {
  margin-bottom: 24px;
}

.history-container {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 16px;
  background: #f9f9f9;
}

.history-entry {
  padding: 12px;
  margin-bottom: 12px;
  border-radius: 6px;
  background: white;
  border-left: 4px solid #3498db;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
}

.history-time {
  color: #666;
}

.history-status {
  background: #3498db;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
}

.history-duration {
  color: #666;
  font-size: 11px;
}

.history-url {
  font-family: 'Courier New', monospace;
  font-size: 12px;
  color: #2c3e50;
  margin-bottom: 4px;
}

.history-response {
  font-family: 'Courier New', monospace;
  font-size: 11px;
  color: #7f8c8d;
  max-height: 100px;
  overflow-y: auto;
  background: #f8f9fa;
  padding: 4px;
  border-radius: 2px;
}

.history-success {
  border-left-color: #2ecc71;
}

.history-error {
  border-left-color: #e74c3c;
}

.response-area {
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 12px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  max-height: 300px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-all;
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
