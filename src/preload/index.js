const { ipcRenderer, contextBridge } = require("electron")

contextBridge.exposeInMainWorld("electronAPI", {
  // 暗黑模式相关
  theme: {
    isDarkMode: () => {
      return new Promise((resolve) => {
        // 使用单次事件监听器，避免重复注册
        const handleResponse = (event, isDark) => {
          ipcRenderer.removeListener("isDarkMode", handleResponse)
          resolve(isDark)
        }

        ipcRenderer.on("isDarkMode", handleResponse)
        ipcRenderer.send("isDarkMode")
      })
    },
  },
})
