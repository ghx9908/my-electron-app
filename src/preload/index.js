const { ipcRenderer, contextBridge } = require("electron")

contextBridge.exposeInMainWorld("electronAPI", {
  // 暗黑模式相关
  theme: {
    isDarkMode: () => ipcRenderer.invoke("isDarkMode"),
    setTheme: (theme) => ipcRenderer.invoke("setTheme", theme),
  },
})
