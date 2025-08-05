import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useNetworkStore = defineStore('network', () => {
  // 网络拦截器状态
  const networkStatus = ref({ enabled: false, interceptors: [] })
  const networkResponse = ref('')
  const testUrl = ref('https://httpbin.org/get')
  const customInterceptorType = ref('beforeRequest')

  // 启用网络拦截器
  const enableNetworkInterceptor = async () => {
    try {
      const status = await window.electronAPI.networkInterceptor.enable()
      networkStatus.value = status
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 禁用网络拦截器
  const disableNetworkInterceptor = async () => {
    try {
      const status = await window.electronAPI.networkInterceptor.disable()
      networkStatus.value = status
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 清空拦截器
  const clearNetworkInterceptors = async () => {
    try {
      const status = await window.electronAPI.networkInterceptor.clearInterceptors()
      networkStatus.value = status
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 添加自定义拦截器
  const addCustomInterceptor = async () => {
    try {
      const status = await window.electronAPI.networkInterceptor.addInterceptor('beforeRequest', (details) => {
        console.log('自定义拦截器:', details.url)
        return {}
      })
      networkStatus.value = status
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 模拟网络延迟
  const simulateNetworkDelay = async (delayMs = 2000) => {
    try {
      const status = await window.electronAPI.networkInterceptor.simulateDelay(delayMs)
      networkStatus.value = status
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 模拟网络错误
  const simulateNetworkError = async (urlPattern = 'error.example.com') => {
    try {
      const status = await window.electronAPI.networkInterceptor.simulateError(urlPattern)
      networkStatus.value = status
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 添加指定类型拦截器
  const addTypedInterceptor = async () => {
    if (!customInterceptorType.value) {
      return { success: false, error: '请输入拦截器类型' }
    }
    
    try {
      const status = await window.electronAPI.networkInterceptor.addInterceptor(customInterceptorType.value, (details) => {
        console.log(`${customInterceptorType.value} 拦截器:`, details.url)
        return {}
      })
      networkStatus.value = status
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 初始化网络拦截器状态
  const initNetworkInterceptor = async () => {
    try {
      const status = await window.electronAPI.networkInterceptor.getStatus()
      networkStatus.value = status
      return { success: true }
    } catch (error) {
      console.error('获取网络拦截器状态失败:', error)
      return { success: false, error: error.message }
    }
  }

  return {
    networkStatus,
    networkResponse,
    testUrl,
    customInterceptorType,
    enableNetworkInterceptor,
    disableNetworkInterceptor,
    clearNetworkInterceptors,
    addCustomInterceptor,
    simulateNetworkDelay,
    simulateNetworkError,
    addTypedInterceptor,
    initNetworkInterceptor
  }
}) 