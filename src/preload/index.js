const { contextBridge, ipcRenderer } = require("electron")

// 暴露安全的 API 到渲染进程
contextBridge.exposeInMainWorld("electronAPI", {
  // 窗口相关API
  window: {
    // 基本窗口控制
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

    // 移除消息监听器
    removeMessageListener: (channel) => {
      ipcRenderer.removeAllListeners(channel)
    },
  },

  // 菜单相关API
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

    // 获取菜单信息
    getMenuInfo: () => ipcRenderer.invoke("get-menu-info"),

    // 移除菜单监听器
    removeMenuListeners: () => {
      ipcRenderer.removeAllListeners("menu-action")
      ipcRenderer.removeAllListeners("context-menu-action")
      ipcRenderer.removeAllListeners("tray-action")
      ipcRenderer.removeAllListeners("dock-action")
    },
  },

  // 系统相关API
  system: {
    // 剪贴板操作
    clipboard: {
      readText: () => ipcRenderer.invoke("clipboard-read-text"),
      writeText: (text) => ipcRenderer.invoke("clipboard-write-text", text),
      readHTML: () => ipcRenderer.invoke("clipboard-read-html"),
      writeHTML: (html) => ipcRenderer.invoke("clipboard-write-html", html),
      clear: () => ipcRenderer.invoke("clipboard-clear"),
      availableFormats: () => ipcRenderer.invoke("clipboard-available-formats"),
    },

    // 屏幕操作
    screen: {
      getPrimaryDisplay: () => ipcRenderer.invoke("screen-get-primary-display"),
      getAllDisplays: () => ipcRenderer.invoke("screen-get-all-displays"),
      getCursorScreenPoint: () =>
        ipcRenderer.invoke("screen-get-cursor-screen-point"),
    },

    // 电源操作
    power: {
      isOnBattery: () => ipcRenderer.invoke("power-is-on-battery"),
      isCharging: () => ipcRenderer.invoke("power-is-charging"),
      getBatteryLevel: () => ipcRenderer.invoke("power-get-battery-level"),
      getTimeRemaining: () => ipcRenderer.invoke("power-get-time-remaining"),
      getSystemIdleTime: () => ipcRenderer.invoke("power-get-system-idle-time"),
    },

    // 系统偏好设置
    preferences: {
      isDarkMode: () => ipcRenderer.invoke("system-is-dark-mode"),
      isHighContrast: () => ipcRenderer.invoke("system-is-high-contrast"),
      isInvertedColors: () => ipcRenderer.invoke("system-is-inverted-colors"),
      getColor: (color) => ipcRenderer.invoke("system-get-color", color),
      getSystemColor: (color) =>
        ipcRenderer.invoke("system-get-system-color", color),
      getAppLevelAppearance: () =>
        ipcRenderer.invoke("system-get-app-level-appearance"),
      setAppLevelAppearance: (appearance) =>
        ipcRenderer.invoke("system-set-app-level-appearance", appearance),
    },

    // 获取系统信息
    getSystemInfo: () => ipcRenderer.invoke("get-system-info"),
    getPowerState: () => ipcRenderer.invoke("get-power-state"),
    getScreenInfo: () => ipcRenderer.invoke("get-screen-info"),
    getSystemInfoOnly: () => ipcRenderer.invoke("get-system-info-only"),
  },

  // 网络拦截器相关API
  networkInterceptor: {
    // 基本控制
    enable: () => ipcRenderer.invoke("network-interceptor-enable"),
    disable: () => ipcRenderer.invoke("network-interceptor-disable"),
    getStatus: () => ipcRenderer.invoke("network-interceptor-status"),

    // 拦截器管理
    addInterceptor: (type, handler) =>
      ipcRenderer.invoke("network-interceptor-add", type, handler),
    removeInterceptor: (type) =>
      ipcRenderer.invoke("network-interceptor-remove", type),
    clearInterceptors: () => ipcRenderer.invoke("network-interceptor-clear"),

    // 模拟功能
    simulateDelay: (delayMs) =>
      ipcRenderer.invoke("network-interceptor-simulate-delay", delayMs),
    simulateError: (urlPattern, errorCode) =>
      ipcRenderer.invoke(
        "network-interceptor-simulate-error",
        urlPattern,
        errorCode
      ),

    // 统计信息
    getStats: () => ipcRenderer.invoke("network-interceptor-stats"),
  },

  // 协议相关API
  protocol: {
    // 获取协议状态
    getStatus: () => ipcRenderer.invoke("protocol-get-status"),

    // 测试协议URL
    testUrl: (url) => ipcRenderer.invoke("protocol-test-url", url),

    // 生成协议URL
    generateUrl: (action, params) =>
      ipcRenderer.invoke("protocol-generate-url", action, params),

    // 复制协议URL到剪贴板
    copyUrl: (url) => ipcRenderer.invoke("protocol-copy-url", url),

    // 在浏览器中打开协议URL
    openUrl: (url) => ipcRenderer.invoke("protocol-open-url", url),

    // 监听协议相关事件
    onProtocolAction: (callback) => {
      ipcRenderer.on("protocol-action", (event, data) => {
        callback(data)
      })
    },

    onProtocolNavigate: (callback) => {
      ipcRenderer.on("protocol-navigate", (event, data) => {
        callback(data)
      })
    },

    onProtocolTest: (callback) => {
      ipcRenderer.on("protocol-test", (event, data) => {
        callback(data)
      })
    },

    onProtocolMessage: (callback) => {
      ipcRenderer.on("protocol-message", (event, data) => {
        callback(data)
      })
    },

    onProtocolUnknown: (callback) => {
      ipcRenderer.on("protocol-unknown", (event, data) => {
        callback(data)
      })
    },

    // 移除协议监听器
    removeProtocolListeners: () => {
      ipcRenderer.removeAllListeners("protocol-action")
      ipcRenderer.removeAllListeners("protocol-navigate")
      ipcRenderer.removeAllListeners("protocol-test")
      ipcRenderer.removeAllListeners("protocol-message")
      ipcRenderer.removeAllListeners("protocol-unknown")
    },
  },
})
