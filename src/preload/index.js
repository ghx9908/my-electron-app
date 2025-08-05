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

    // 子窗口相关
    createChildWindow: (type) =>
      ipcRenderer.invoke("create-child-window", type),
    closeAllChildWindows: () => ipcRenderer.invoke("close-all-child-windows"),
    sendMessage: (message) => ipcRenderer.invoke("send-message", message),

    // 窗口间通信
    sendToMainWindow: (message) =>
      ipcRenderer.invoke("send-to-main-window", message),
    sendToChildWindow: (windowIndex, message) =>
      ipcRenderer.invoke("send-to-child-window", windowIndex, message),
    broadcastMessage: (message) =>
      ipcRenderer.invoke("broadcast-message", message),
    getWindowInfo: () => ipcRenderer.invoke("get-window-info"),

    // 监听窗口消息
    onMessage: (callback) => {
      ipcRenderer.on("window-message", (event, data) => {
        callback(data)
      })
    },

    // 监听子窗口消息
    onChildWindowMessage: (callback) => {
      ipcRenderer.on("child-window-message", (event, message) => {
        callback(message)
      })
    },
  },

  // 网络拦截器相关 API
  networkInterceptor: {
    enable: () => ipcRenderer.invoke("network-interceptor-enable"),
    disable: () => ipcRenderer.invoke("network-interceptor-disable"),
    getStatus: () => ipcRenderer.invoke("network-interceptor-status"),
    addInterceptor: (type, handler) =>
      ipcRenderer.invoke("network-interceptor-add", type, handler),
    removeInterceptor: (type) =>
      ipcRenderer.invoke("network-interceptor-remove", type),
    clearInterceptors: () => ipcRenderer.invoke("network-interceptor-clear"),
    simulateDelay: (delayMs) =>
      ipcRenderer.invoke("network-interceptor-simulate-delay", delayMs),
    simulateError: (urlPattern, errorCode) =>
      ipcRenderer.invoke(
        "network-interceptor-simulate-error",
        urlPattern,
        errorCode
      ),
    getStats: () => ipcRenderer.invoke("network-interceptor-stats"),
  },
})
