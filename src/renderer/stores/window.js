import { defineStore } from "pinia"
import { ref } from "vue"

export const useWindowStore = defineStore("window", () => {
  // 窗口状态
  const windowInfo = ref(null)
  const messageInput = ref("")

  // 创建子窗口
  const createChildWindow = async (type) => {
    try {
      const result = await window.electronAPI.window.createChildWindow(type)
      return { success: true, type }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 关闭所有子窗口
  const closeAllChildWindows = async () => {
    try {
      const result = await window.electronAPI.window.closeAllChildWindows()
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 发送消息到子窗口
  const sendToChildWindow = async (windowIndex = 0) => {
    if (!messageInput.value.trim()) {
      return { success: false, error: "请输入要发送的消息" }
    }

    try {
      const result = await window.electronAPI.window.sendToChildWindow(
        windowIndex,
        messageInput.value
      )
      if (result.success) {
        const message = messageInput.value
        messageInput.value = ""
        return { success: true, message }
      } else {
        return { success: false, error: result.error }
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 广播消息
  const broadcastMessage = async (message = "来自主窗口的广播消息") => {
    try {
      const result = await window.electronAPI.window.broadcastMessage(message)
      return { success: true, count: result.count }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 获取窗口信息
  const getWindowInfo = async () => {
    try {
      const info = await window.electronAPI.window.getWindowInfo()
      windowInfo.value = info
      return { success: true, info }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // 发送到指定子窗口
  const sendToSpecificChild = async (
    windowIndex = 0,
    message = "发送到指定子窗口的消息"
  ) => {
    try {
      const result = await window.electronAPI.window.sendToChildWindow(
        windowIndex,
        message
      )
      if (result.success) {
        return { success: true }
      } else {
        return { success: false, error: result.error }
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  return {
    windowInfo,
    messageInput,
    createChildWindow,
    closeAllChildWindows,
    sendToChildWindow,
    broadcastMessage,
    getWindowInfo,
    sendToSpecificChild,
  }
})
