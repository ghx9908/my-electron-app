const { app, shell, dialog } = require("electron")
const path = require("path")

class ProtocolManager {
  constructor(windowManager) {
    this.windowManager = windowManager
    this.protocolName = "electron-demo"
    this.isProtocolRegistered = false
    this.pendingUrls = []
  }

  // 注册自定义协议
  registerProtocol() {
    try {
      // 注册协议
      if (process.platform === "win32") {
        app.setAsDefaultProtocolClient(this.protocolName)
      } else {
        app.setAsDefaultProtocolClient(this.protocolName, process.execPath, [
          path.resolve(process.argv[1]),
        ])
      }

      this.isProtocolRegistered = true
      console.log(`✅ 协议 ${this.protocolName}:// 注册成功`)

      // 设置协议处理
      this.setupProtocolHandlers()

      return true
    } catch (error) {
      console.error("❌ 协议注册失败:", error.message)
      return false
    }
  }

  // 设置协议处理器
  setupProtocolHandlers() {
    // 处理协议URL打开
    app.on("open-url", (event, url) => {
      event.preventDefault()
      this.handleProtocolUrl(url)
    })

    // 处理第二个实例启动（Windows）
    app.on("second-instance", (event, commandLine, workingDirectory) => {
      event.preventDefault()

      const mainWindow = this.windowManager.getMainWindow()
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore()
        mainWindow.focus()
      }

      // 处理命令行参数中的协议URL
      const protocolUrl = commandLine.find((arg) =>
        arg.startsWith(`${this.protocolName}://`)
      )
      if (protocolUrl) {
        this.handleProtocolUrl(protocolUrl)
      }
    })

    // 处理激活事件（macOS）
    app.on("activate", () => {
      const mainWindow = this.windowManager.getMainWindow()
      if (!mainWindow) {
        this.windowManager.createMainWindow()
      }
    })
  }

  // 处理协议URL
  handleProtocolUrl(url) {
    console.log(`🔗 收到协议URL: ${url}`)

    try {
      const urlObj = new URL(url)
      console.log("urlObj", urlObj)
      const action = urlObj.pathname.slice(0) // 移除开头的 '/'
      const params = urlObj.searchParams

      console.log(`📋 协议解析:`, {
        action,
        params: Object.fromEntries(params.entries()),
      })

      // 根据action执行不同操作
      this.executeProtocolAction(action, params)
    } catch (error) {
      console.error("❌ 协议URL解析失败:", error.message)
      this.showErrorDialog("协议URL格式错误", error.message)
    }
  }

  // 执行协议动作
  executeProtocolAction(action, params) {
    console.log("executeProtocolAction", action, params)
    const mainWindow = this.windowManager.getMainWindow()

    switch (action) {
      case "open-window":
        this.handleOpenWindow(params)
        break

      case "send-message":
        this.handleSendMessage(params)
        break

      case "navigate":
        this.handleNavigate(params)
        break

      case "system-action":
        this.handleSystemAction(params)
        break

      case "test":
        this.handleTestAction(params)
        break

      default:
        this.handleUnknownAction(action, params)
    }
  }

  // 处理打开窗口
  handleOpenWindow(params) {
    const windowType = params.get("type") || "default"
    const title = params.get("title") || "新窗口"

    console.log(`🪟 通过协议打开窗口: ${windowType}`)

    const childWindow = this.windowManager.createChildWindow(windowType)
    if (childWindow) {
      childWindow.setTitle(title)

      // 发送消息到渲染进程
      setTimeout(() => {
        childWindow.webContents.send("protocol-action", {
          type: "window-opened",
          windowType,
          title,
        })
      }, 1000)
    }
  }

  // 处理发送消息
  handleSendMessage(params) {
    const message = params.get("message") || "来自协议的消息"
    const target = params.get("target") || "all"

    console.log(`📨 通过协议发送消息: ${message} 到 ${target}`)

    if (target === "all") {
      this.windowManager.broadcastMessage("protocol-message", {
        message,
        source: "protocol",
        timestamp: Date.now(),
      })
    } else {
      // 发送到特定窗口
      const windows = this.windowManager.getChildWindows()
      const targetWindow = windows[parseInt(target)]
      if (targetWindow) {
        this.windowManager.sendMessageToWindow(
          targetWindow,
          "protocol-message",
          {
            message,
            source: "protocol",
            timestamp: Date.now(),
          }
        )
      }
    }
  }

  // 处理导航
  handleNavigate(params) {
    const route = params.get("route") || "/"
    const mainWindow = this.windowManager.getMainWindow()

    console.log(`🧭 通过协议导航到: ${route}`)

    if (mainWindow) {
      mainWindow.webContents.send("protocol-navigate", { route })
    }
  }

  // 处理系统操作
  handleSystemAction(params) {
    const action = params.get("action")

    console.log(`⚙️ 通过协议执行系统操作: ${action}`)

    switch (action) {
      case "minimize":
        this.windowManager.getMainWindow()?.minimize()
        break

      case "maximize":
        this.windowManager.getMainWindow()?.maximize()
        break

      case "show":
        this.windowManager.getMainWindow()?.show()
        break

      case "hide":
        this.windowManager.getMainWindow()?.hide()
        break

      case "devtools":
        this.windowManager.getMainWindow()?.webContents.toggleDevTools()
        break

      default:
        console.log(`❓ 未知的系统操作: ${action}`)
    }
  }

  // 处理测试操作
  handleTestAction(params) {
    const testType = params.get("type") || "basic"
    const data = params.get("data") || "test data"

    console.log(`🧪 通过协议执行测试: ${testType}`)

    const mainWindow = this.windowManager.getMainWindow()
    if (mainWindow) {
      mainWindow.webContents.send("protocol-test", {
        type: testType,
        data,
        timestamp: Date.now(),
      })
    }
  }

  // 处理未知操作
  handleUnknownAction(action, params) {
    console.log(`❓ 未知的协议操作: ${action}`)

    const mainWindow = this.windowManager.getMainWindow()
    if (mainWindow) {
      mainWindow.webContents.send("protocol-unknown", {
        action,
        params: Object.fromEntries(params.entries()),
        timestamp: Date.now(),
      })
    }
  }

  // 显示错误对话框
  showErrorDialog(title, message) {
    dialog.showErrorBox(title, message)
  }

  // 生成协议URL示例
  generateProtocolExamples() {
    return [
      {
        name: "打开新窗口",
        url: `${this.protocolName}://open-window?type=settings&title=设置窗口`,
        description: "打开一个设置类型的子窗口",
      },
      {
        name: "发送消息",
        url: `${this.protocolName}://send-message?message=Hello from protocol&target=all`,
        description: "向所有窗口发送消息",
      },
      {
        name: "导航到页面",
        url: `${this.protocolName}://navigate?route=/window-management`,
        description: "导航到窗口管理页面",
      },
      {
        name: "系统操作",
        url: `${this.protocolName}://system-action?action=devtools`,
        description: "打开开发者工具",
      },
      {
        name: "测试操作",
        url: `${this.protocolName}://test?type=protocol&data=test123`,
        description: "执行测试操作",
      },
    ]
  }

  // 获取协议状态
  getProtocolStatus() {
    return {
      registered: this.isProtocolRegistered,
      protocolName: this.protocolName,
      examples: this.generateProtocolExamples(),
    }
  }

  // 清理协议
  cleanup() {
    // 在应用退出时清理协议注册
    if (this.isProtocolRegistered) {
      console.log(`🧹 清理协议注册: ${this.protocolName}`)
    }
  }
}

module.exports = ProtocolManager
