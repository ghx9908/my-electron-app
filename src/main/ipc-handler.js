const { ipcMain } = require("electron")

class IpcHandler {
  constructor(
    windowManager,
    menuManager,
    systemManager,
    networkInterceptor,
    protocolManager
  ) {
    this.windowManager = windowManager
    this.menuManager = menuManager
    this.systemManager = systemManager
    this.networkInterceptor = networkInterceptor
    this.protocolManager = protocolManager
  }

  // 设置所有IPC处理器
  setupHandlers() {
    this.setupWindowHandlers()
    this.setupMenuHandlers()
    this.setupSystemHandlers()
    this.setupNetworkHandlers()
    this.setupProtocolHandlers()
  }

  // 设置窗口相关的IPC处理器
  setupWindowHandlers() {
    // 窗口控制
    ipcMain.handle("window-minimize", () => {
      const mainWindow = this.windowManager.getMainWindow()
      if (mainWindow) {
        mainWindow.minimize()
      }
    })

    ipcMain.handle("window-maximize", () => {
      const mainWindow = this.windowManager.getMainWindow()
      if (mainWindow) {
        if (mainWindow.isMaximized()) {
          mainWindow.unmaximize()
        } else {
          mainWindow.maximize()
        }
      }
    })

    ipcMain.handle("window-close", () => {
      const mainWindow = this.windowManager.getMainWindow()
      if (mainWindow) {
        mainWindow.close()
      }
    })

    ipcMain.handle("window-show", () => {
      const mainWindow = this.windowManager.getMainWindow()
      if (mainWindow) {
        mainWindow.show()
      }
    })

    ipcMain.handle("window-hide", () => {
      const mainWindow = this.windowManager.getMainWindow()
      if (mainWindow) {
        mainWindow.hide()
      }
    })

    // 子窗口相关
    ipcMain.handle("create-child-window", (event, type) => {
      const childWindow = this.windowManager.createChildWindow(type)
      return { success: true, type, windowId: childWindow.id }
    })

    ipcMain.handle("close-all-child-windows", () => {
      this.windowManager.closeAllChildWindows()
      return { success: true }
    })

    ipcMain.handle("send-message", (event, message) => {
      console.log("收到来自子窗口的消息:", message)
      const mainWindow = this.windowManager.getMainWindow()
      if (mainWindow) {
        mainWindow.webContents.send("child-window-message", message)
      }
      return { success: true }
    })

    // 窗口间通信
    ipcMain.handle("send-to-main-window", (event, message) => {
      console.log("子窗口发送消息到主窗口:", message)
      const mainWindow = this.windowManager.getMainWindow()
      if (mainWindow) {
        mainWindow.webContents.send("child-window-message", {
          from: "child-window",
          message,
          timestamp: Date.now(),
        })
      }
      return { success: true }
    })

    ipcMain.handle("send-to-child-window", (event, windowIndex, message) => {
      console.log(`发送消息到子窗口 ${windowIndex}:`, message)
      const childWindows = this.windowManager.getChildWindows()
      if (
        childWindows[windowIndex] &&
        !childWindows[windowIndex].isDestroyed()
      ) {
        this.windowManager.sendMessageToWindow(
          childWindows[windowIndex],
          "message-from-main",
          message
        )
        return { success: true }
      }
      return { success: false, error: "窗口不存在或已关闭" }
    })

    ipcMain.handle("broadcast-message", (event, message) => {
      console.log("广播消息:", message)
      const successCount = this.windowManager.broadcastMessage(
        "broadcast",
        message,
        event.sender
      )
      return { success: true, count: successCount }
    })

    ipcMain.handle("get-window-info", () => {
      console.log("获取窗口信息")
      return this.windowManager.getWindowInfo()
    })
  }

  // 设置菜单相关的IPC处理器
  setupMenuHandlers() {
    ipcMain.handle("show-context-menu", (event) => {
      const mainWindow = this.windowManager.getMainWindow()
      if (mainWindow) {
        this.menuManager.showContextMenu(mainWindow)
      }
    })

    ipcMain.handle("get-menu-info", () => {
      return {
        hasTray: this.menuManager.getTray() !== null,
        platform: process.platform,
      }
    })
  }

  // 设置系统相关的IPC处理器
  setupSystemHandlers() {
    // 剪贴板操作
    ipcMain.handle("clipboard-read-text", () => {
      return this.systemManager.clipboardOperations().readText()
    })

    ipcMain.handle("clipboard-write-text", (event, text) => {
      this.systemManager.clipboardOperations().writeText(text)
      return { success: true }
    })

    ipcMain.handle("clipboard-read-html", () => {
      return this.systemManager.clipboardOperations().readHTML()
    })

    ipcMain.handle("clipboard-write-html", (event, html) => {
      this.systemManager.clipboardOperations().writeHTML(html)
      return { success: true }
    })

    ipcMain.handle("clipboard-clear", () => {
      this.systemManager.clipboardOperations().clear()
      return { success: true }
    })

    ipcMain.handle("clipboard-available-formats", () => {
      return this.systemManager.clipboardOperations().availableFormats()
    })

    // 屏幕操作
    ipcMain.handle("screen-get-primary-display", () => {
      return this.systemManager.screenOperations().getPrimaryDisplay()
    })

    ipcMain.handle("screen-get-all-displays", () => {
      return this.systemManager.screenOperations().getAllDisplays()
    })

    ipcMain.handle("screen-get-cursor-screen-point", () => {
      return this.systemManager.screenOperations().getCursorScreenPoint()
    })

    // 电源操作
    ipcMain.handle("power-is-on-battery", () => {
      return this.systemManager.powerOperations().isOnBattery()
    })

    ipcMain.handle("power-is-charging", () => {
      return this.systemManager.powerOperations().isCharging()
    })

    ipcMain.handle("power-get-battery-level", () => {
      return this.systemManager.powerOperations().getBatteryLevel()
    })

    ipcMain.handle("power-get-time-remaining", () => {
      return this.systemManager.powerOperations().getTimeRemaining()
    })

    ipcMain.handle("power-get-system-idle-time", () => {
      return this.systemManager.powerOperations().getSystemIdleTime()
    })

    // 系统偏好设置
    ipcMain.handle("system-is-dark-mode", () => {
      return this.systemManager.systemPreferencesOperations().isDarkMode()
    })

    ipcMain.handle("system-is-high-contrast", () => {
      return this.systemManager.systemPreferencesOperations().isHighContrast()
    })

    ipcMain.handle("system-is-inverted-colors", () => {
      return this.systemManager.systemPreferencesOperations().isInvertedColors()
    })

    ipcMain.handle("system-get-color", (event, color) => {
      return this.systemManager.systemPreferencesOperations().getColor(color)
    })

    ipcMain.handle("system-get-system-color", (event, color) => {
      return this.systemManager
        .systemPreferencesOperations()
        .getSystemColor(color)
    })

    ipcMain.handle("system-get-app-level-appearance", () => {
      return this.systemManager
        .systemPreferencesOperations()
        .getAppLevelAppearance()
    })

    ipcMain.handle("system-set-app-level-appearance", (event, appearance) => {
      return this.systemManager
        .systemPreferencesOperations()
        .setAppLevelAppearance(appearance)
    })

    // 获取系统信息
    ipcMain.handle("get-system-info", () => {
      return this.systemManager.getSystemInfo()
    })

    ipcMain.handle("get-power-state", () => {
      return this.systemManager.getPowerState()
    })

    ipcMain.handle("get-screen-info", () => {
      return this.systemManager.getScreenInfo()
    })

    ipcMain.handle("get-system-info-only", () => {
      return this.systemManager.getSystemInfoOnly()
    })
  }

  // 设置网络拦截器相关的IPC处理器
  setupNetworkHandlers() {
    ipcMain.handle("network-interceptor-enable", () => {
      this.networkInterceptor.enable()
      return this.networkInterceptor.getStatus()
    })

    ipcMain.handle("network-interceptor-disable", () => {
      this.networkInterceptor.disable()
      return this.networkInterceptor.getStatus()
    })

    ipcMain.handle("network-interceptor-status", () => {
      return this.networkInterceptor.getStatus()
    })

    ipcMain.handle("network-interceptor-add", (event, type, handler) => {
      this.networkInterceptor.addInterceptor(type, handler)
      return this.networkInterceptor.getStatus()
    })

    ipcMain.handle("network-interceptor-remove", (event, type) => {
      this.networkInterceptor.removeInterceptor(type)
      return this.networkInterceptor.getStatus()
    })

    ipcMain.handle("network-interceptor-clear", () => {
      this.networkInterceptor.clearInterceptors()
      return this.networkInterceptor.getStatus()
    })

    ipcMain.handle("network-interceptor-simulate-delay", (event, delayMs) => {
      this.networkInterceptor.simulateDelay(delayMs)
      return this.networkInterceptor.getStatus()
    })

    ipcMain.handle(
      "network-interceptor-simulate-error",
      (event, urlPattern, errorCode) => {
        this.networkInterceptor.simulateError(urlPattern, errorCode)
        return this.networkInterceptor.getStatus()
      }
    )

    ipcMain.handle("network-interceptor-stats", () => {
      return this.networkInterceptor.getRequestStats()
    })
  }

  // 设置协议相关的IPC处理器
  setupProtocolHandlers() {
    // 获取协议状态
    ipcMain.handle("protocol-get-status", () => {
      return this.protocolManager.getProtocolStatus()
    })

    // 测试协议URL
    ipcMain.handle("protocol-test-url", (event, url) => {
      try {
        this.protocolManager.handleProtocolUrl(url)
        return { success: true, message: "协议URL处理成功" }
      } catch (error) {
        return { success: false, error: error.message }
      }
    })

    // 生成协议URL
    ipcMain.handle("protocol-generate-url", (event, action, params) => {
      const protocolName = this.protocolManager.protocolName
      const url = new URL(`${protocolName}://${action}`)

      // 添加参数
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value)
      })

      return { success: true, url: url.toString() }
    })

    // 复制协议URL到剪贴板
    ipcMain.handle("protocol-copy-url", (event, url) => {
      try {
        this.systemManager.clipboardOperations().writeText(url)
        return { success: true, message: "协议URL已复制到剪贴板" }
      } catch (error) {
        return { success: false, error: error.message }
      }
    })

    // 打开协议URL（在浏览器中）
    ipcMain.handle("protocol-open-url", (event, url) => {
      try {
        require("electron").shell.openExternal(url)
        return { success: true, message: "协议URL已在浏览器中打开" }
      } catch (error) {
        return { success: false, error: error.message }
      }
    })
  }

  // 清理所有IPC处理器
  cleanup() {
    // 移除所有IPC处理器
    ipcMain.removeHandler("window-minimize")
    ipcMain.removeHandler("window-maximize")
    ipcMain.removeHandler("window-close")
    ipcMain.removeHandler("window-show")
    ipcMain.removeHandler("window-hide")
    ipcMain.removeHandler("create-child-window")
    ipcMain.removeHandler("close-all-child-windows")
    ipcMain.removeHandler("send-message")
    ipcMain.removeHandler("send-to-main-window")
    ipcMain.removeHandler("send-to-child-window")
    ipcMain.removeHandler("broadcast-message")
    ipcMain.removeHandler("get-window-info")
    ipcMain.removeHandler("show-context-menu")
    ipcMain.removeHandler("get-menu-info")
    ipcMain.removeHandler("clipboard-read-text")
    ipcMain.removeHandler("clipboard-write-text")
    ipcMain.removeHandler("clipboard-read-html")
    ipcMain.removeHandler("clipboard-write-html")
    ipcMain.removeHandler("clipboard-clear")
    ipcMain.removeHandler("clipboard-available-formats")
    ipcMain.removeHandler("screen-get-primary-display")
    ipcMain.removeHandler("screen-get-all-displays")
    ipcMain.removeHandler("screen-get-cursor-screen-point")
    ipcMain.removeHandler("power-is-on-battery")
    ipcMain.removeHandler("power-is-charging")
    ipcMain.removeHandler("power-get-battery-level")
    ipcMain.removeHandler("power-get-time-remaining")
    ipcMain.removeHandler("power-get-system-idle-time")
    ipcMain.removeHandler("system-is-dark-mode")
    ipcMain.removeHandler("system-is-high-contrast")
    ipcMain.removeHandler("system-is-inverted-colors")
    ipcMain.removeHandler("system-get-color")
    ipcMain.removeHandler("system-get-system-color")
    ipcMain.removeHandler("system-get-app-level-appearance")
    ipcMain.removeHandler("system-set-app-level-appearance")
    ipcMain.removeHandler("get-system-info")
    ipcMain.removeHandler("get-power-state")
    ipcMain.removeHandler("get-screen-info")
    ipcMain.removeHandler("get-system-info-only")
    ipcMain.removeHandler("network-interceptor-enable")
    ipcMain.removeHandler("network-interceptor-disable")
    ipcMain.removeHandler("network-interceptor-status")
    ipcMain.removeHandler("network-interceptor-add")
    ipcMain.removeHandler("network-interceptor-remove")
    ipcMain.removeHandler("network-interceptor-clear")
    ipcMain.removeHandler("network-interceptor-simulate-delay")
    ipcMain.removeHandler("network-interceptor-simulate-error")
    ipcMain.removeHandler("network-interceptor-stats")
    ipcMain.removeHandler("protocol-get-status")
    ipcMain.removeHandler("protocol-test-url")
    ipcMain.removeHandler("protocol-generate-url")
    ipcMain.removeHandler("protocol-copy-url")
    ipcMain.removeHandler("protocol-open-url")
  }
}

module.exports = IpcHandler
