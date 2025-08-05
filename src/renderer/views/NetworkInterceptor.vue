<template>
  <div class="network-interceptor">
    <n-card title="🌐 网络拦截器" class="demo-card">
      <n-space vertical size="large">
        <!-- 拦截器管理 -->
        <n-card title="拦截器管理" size="small">
          <n-space vertical>
            <n-space>
              <n-button 
                @click="enableNetworkInterceptor" 
                :disabled="networkStatus.enabled"
                type="success"
              >
                启用拦截器
              </n-button>
              <n-button 
                @click="disableNetworkInterceptor" 
                :disabled="!networkStatus.enabled"
                type="error"
              >
                禁用拦截器
              </n-button>
              <n-button @click="clearNetworkInterceptors" type="warning">
                清空拦截器
              </n-button>
            </n-space>
            
            <n-space>
              <n-tag :type="networkStatus.enabled ? 'success' : 'error'">
                状态: {{ networkStatus.enabled ? '已启用' : '已禁用' }}
              </n-tag>
              <n-tag type="info">
                拦截器数量: {{ networkStatus.interceptors.length }}
              </n-tag>
            </n-space>
          </n-space>
        </n-card>

        <!-- 网络请求测试 -->
        <n-card title="网络请求测试" size="small">
          <n-space vertical>
            <n-space>
              <n-button @click="testNormalRequest">普通请求</n-button>
              <n-button @click="testInterceptedRequest">被拦截请求</n-button>
              <n-button @click="testErrorRequest">错误请求</n-button>
              <n-button @click="testDelayRequest">延迟请求</n-button>
            </n-space>
            
            <n-input-group>
              <n-input 
                v-model:value="testUrl" 
                placeholder="输入测试 URL" 
              />
              <n-button @click="testCustomRequest" type="primary">
                测试自定义 URL
              </n-button>
            </n-input-group>
            
            <n-card title="响应结果" size="small">
              <pre class="response-area">{{ networkResponse }}</pre>
            </n-card>
          </n-space>
        </n-card>

        <!-- 拦截器配置 -->
        <n-card title="拦截器配置" size="small">
          <n-space vertical>
            <n-space>
              <n-button @click="addCustomInterceptor">添加自定义拦截器</n-button>
              <n-button @click="simulateNetworkDelay">模拟网络延迟</n-button>
              <n-button @click="simulateNetworkError">模拟网络错误</n-button>
            </n-space>
            
            <n-input-group>
              <n-input 
                v-model:value="customInterceptorType" 
                placeholder="拦截器类型 (beforeRequest, beforeSendHeaders, etc.)" 
              />
              <n-button @click="addTypedInterceptor" type="primary">
                添加指定类型拦截器
              </n-button>
            </n-input-group>
          </n-space>
        </n-card>

        <!-- 拦截器状态 -->
        <n-card title="拦截器状态" size="small">
          <n-space vertical>
            <n-descriptions bordered>
              <n-descriptions-item label="启用状态">
                <n-tag :type="networkStatus.enabled ? 'success' : 'error'">
                  {{ networkStatus.enabled ? '已启用' : '已禁用' }}
                </n-tag>
              </n-descriptions-item>
              <n-descriptions-item label="拦截器数量">
                <n-tag type="info">{{ networkStatus.interceptors.length }}</n-tag>
              </n-descriptions-item>
              <n-descriptions-item label="拦截器类型">
                <n-space>
                  <n-tag 
                    v-for="type in networkStatus.interceptors" 
                    :key="type"
                    type="warning"
                    size="small"
                  >
                    {{ type }}
                  </n-tag>
                </n-space>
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
import { useNetworkStore } from '../stores/network'
import { testApi, networkApi } from '../api'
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
const networkStore = useNetworkStore()

// 计算属性
const logs = computed(() => appStore.logs)
const networkStatus = computed(() => networkStore.networkStatus)
const networkResponse = computed(() => networkStore.networkResponse)
const testUrl = computed(() => networkStore.testUrl)
const customInterceptorType = computed(() => networkStore.customInterceptorType)

// 方法
const enableNetworkInterceptor = async () => {
  const result = await networkStore.enableNetworkInterceptor()
  if (result.success) {
    appStore.addLog('网络拦截器已启用', 'success')
    appStore.showNotification('网络拦截器', '已启用', 'success')
  } else {
    appStore.addLog(`启用网络拦截器失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `启用网络拦截器失败: ${result.error}`, 'error')
  }
}

const disableNetworkInterceptor = async () => {
  const result = await networkStore.disableNetworkInterceptor()
  if (result.success) {
    appStore.addLog('网络拦截器已禁用', 'warning')
    appStore.showNotification('网络拦截器', '已禁用', 'warning')
  } else {
    appStore.addLog(`禁用网络拦截器失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `禁用网络拦截器失败: ${result.error}`, 'error')
  }
}

const clearNetworkInterceptors = async () => {
  const result = await networkStore.clearNetworkInterceptors()
  if (result.success) {
    appStore.addLog('已清空所有拦截器', 'info')
    appStore.showNotification('拦截器', '已清空所有拦截器')
  } else {
    appStore.addLog(`清空拦截器失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `清空拦截器失败: ${result.error}`, 'error')
  }
}

const testNormalRequest = async () => {
  try {
    const response = await testApi.getUser()
    networkStore.networkResponse = JSON.stringify(response, null, 2)
    appStore.addLog('普通请求测试完成', 'success')
  } catch (error) {
    networkStore.networkResponse = `错误: ${error.message}`
    appStore.addLog(`普通请求测试失败: ${error.message}`, 'error')
  }
}

const testInterceptedRequest = async () => {
  try {
    const response = await networkApi.testIntercepted()
    networkStore.networkResponse = JSON.stringify(response, null, 2)
    appStore.addLog('被拦截请求测试完成', 'success')
  } catch (error) {
    networkStore.networkResponse = `错误: ${error.message}`
    appStore.addLog(`被拦截请求测试失败: ${error.message}`, 'error')
  }
}

const testErrorRequest = async () => {
  try {
    const response = await networkApi.testError()
    networkStore.networkResponse = JSON.stringify(response, null, 2)
    appStore.addLog('错误请求测试完成', 'success')
  } catch (error) {
    networkStore.networkResponse = `错误: ${error.message}`
    appStore.addLog(`错误请求测试失败: ${error.message}`, 'error')
  }
}

const testDelayRequest = async () => {
  try {
    const startTime = Date.now()
    const response = await testApi.testDelay(2)
    const endTime = Date.now()
    networkStore.networkResponse = JSON.stringify({
      ...response,
      requestTime: `${endTime - startTime}ms`
    }, null, 2)
    appStore.addLog('延迟请求测试完成', 'success')
  } catch (error) {
    networkStore.networkResponse = `错误: ${error.message}`
    appStore.addLog(`延迟请求测试失败: ${error.message}`, 'error')
  }
}

const testCustomRequest = async () => {
  if (!testUrl.value) {
    appStore.addLog('请输入测试 URL', 'warning')
    return
  }
  
  try {
    const response = await networkApi.testCustom(testUrl.value)
    networkStore.networkResponse = JSON.stringify(response, null, 2)
    appStore.addLog(`自定义请求测试完成: ${testUrl.value}`, 'success')
  } catch (error) {
    networkStore.networkResponse = `错误: ${error.message}`
    appStore.addLog(`自定义请求测试失败: ${error.message}`, 'error')
  }
}

const addCustomInterceptor = async () => {
  const result = await networkStore.addCustomInterceptor()
  if (result.success) {
    appStore.addLog('已添加自定义拦截器', 'success')
    appStore.showNotification('拦截器', '已添加自定义拦截器')
  } else {
    appStore.addLog(`添加自定义拦截器失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `添加自定义拦截器失败: ${result.error}`, 'error')
  }
}

const simulateNetworkDelay = async () => {
  const result = await networkStore.simulateNetworkDelay(2000)
  if (result.success) {
    appStore.addLog('已添加网络延迟模拟 (2秒)', 'success')
    appStore.showNotification('拦截器', '已添加网络延迟模拟 (2秒)')
  } else {
    appStore.addLog(`添加网络延迟模拟失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `添加网络延迟模拟失败: ${result.error}`, 'error')
  }
}

const simulateNetworkError = async () => {
  const result = await networkStore.simulateNetworkError('error.example.com')
  if (result.success) {
    appStore.addLog('已添加网络错误模拟', 'success')
    appStore.showNotification('拦截器', '已添加网络错误模拟')
  } else {
    appStore.addLog(`添加网络错误模拟失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `添加网络错误模拟失败: ${result.error}`, 'error')
  }
}

const addTypedInterceptor = async () => {
  const result = await networkStore.addTypedInterceptor()
  if (result.success) {
    appStore.addLog(`已添加 ${customInterceptorType.value} 类型拦截器`, 'success')
    appStore.showNotification('拦截器', `已添加 ${customInterceptorType.value} 类型拦截器`)
  } else {
    appStore.addLog(`添加指定类型拦截器失败: ${result.error}`, 'error')
    appStore.showNotification('错误', `添加指定类型拦截器失败: ${result.error}`, 'error')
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
.network-interceptor {
  max-width: 800px;
  margin: 0 auto;
}

.demo-card {
  margin-bottom: 24px;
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
