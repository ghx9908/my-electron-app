const { contextBridge, ipcRenderer } = require("electron")

// 暴露安全的 API 到渲染进程
contextBridge.exposeInMainWorld("electronAPI", {
  // 菜单相关
  menu: {
    // 显示上下文菜单
    showContextMenu: () => ipcRenderer.send("show-context-menu"),

    // 监听菜单操作
    onMenuAction: (callback) => {
      ipcRenderer.on("menu-action", (event, action, data) => {
        callback(action, data)
      })
    },

    // 监听上下文菜单操作
    onContextMenuAction: (callback) => {
      ipcRenderer.on("context-menu-action", (event, action) => {
        callback(action)
      })
    },

    // 监听托盘操作
    onTrayAction: (callback) => {
      ipcRenderer.on("tray-action", (event, action) => {
        callback(action)
      })
    },

    // 监听 Dock 操作 (Mac 特有)
    onDockAction: (callback) => {
      ipcRenderer.on("dock-action", (event, action) => {
        callback(action)
      })
    },
  },

  // 窗口控制
  window: {
    minimize: () => ipcRenderer.invoke("window-minimize"),
    maximize: () => ipcRenderer.invoke("window-maximize"),
    close: () => ipcRenderer.invoke("window-close"),
    show: () => ipcRenderer.invoke("window-show"),
    hide: () => ipcRenderer.invoke("window-hide"),
  },
})
