const { ipcRenderer, contextBridge } = require("electron")

contextBridge.exposeInMainWorld("electronAPI", {
  // 暗黑模式相关
  theme: {
    isDarkMode: () => ipcRenderer.sendSync("isDarkMode"),
  },
})
