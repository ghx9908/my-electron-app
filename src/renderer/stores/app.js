import { defineStore } from "pinia"
import { ref } from "vue"

export const useAppStore = defineStore("app", () => {
  // 应用状态
  const logs = ref([])
  const notification = ref({
    show: false,
    title: "",
    message: "",
    style: {},
  })

  // 添加日志
  const addLog = (message, type = "info") => {
    const timestamp = new Date().toLocaleTimeString()
    logs.value.push({ message, type, timestamp })

    // 限制日志数量
    if (logs.value.length > 100) {
      logs.value = logs.value.slice(-50)
    }
  }

  // 显示通知
  const showNotification = (title, message, type = "success") => {
    const colors = {
      success: "linear-gradient(45deg, #2ecc71, #27ae60)",
      error: "linear-gradient(45deg, #e74c3c, #c0392b)",
      warning: "linear-gradient(45deg, #f39c12, #e67e22)",
      info: "linear-gradient(45deg, #3498db, #2980b9)",
    }

    notification.value = {
      show: true,
      title,
      message,
      style: {
        position: "fixed",
        top: "20px",
        right: "20px",
        background: colors[type] || colors.info,
        color: "white",
        padding: "15px 20px",
        borderRadius: "8px",
        boxShadow: "0 4px 15px rgba(0, 0, 0, 0.3)",
        zIndex: "1000",
        maxWidth: "300px",
        animation: "slideIn 0.3s ease-out",
      },
    }

    // 3秒后自动移除
    setTimeout(() => {
      notification.value.style.animation = "slideOut 0.3s ease-in"
      setTimeout(() => {
        notification.value.show = false
      }, 300)
    }, 3000)
  }

  // 清空日志
  const clearLogs = () => {
    logs.value = []
  }

  return {
    logs,
    notification,
    addLog,
    showNotification,
    clearLogs,
  }
})
