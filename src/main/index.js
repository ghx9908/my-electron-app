const { app, globalShortcut } = require("electron")
const path = require("path")

// 导入模块化的管理器
const WindowManager = require("./window-manager")
const MenuManager = require("./menu-manager")
const SystemManager = require("./system-manager")
const NetworkInterceptor = require("./network-interceptor")
const ProtocolManager = require("./protocol-manager")
const IpcHandler = require("./ipc-handler")

// 创建管理器实例
const windowManager = new WindowManager()
const menuManager = new MenuManager(windowManager)
const systemManager = new SystemManager()
const networkInterceptor = new NetworkInterceptor()
const protocolManager = new ProtocolManager(windowManager)
const ipcHandler = new IpcHandler(
  windowManager,
  menuManager,
  systemManager,
  networkInterceptor,
  protocolManager
)

// 应用生命周期管理
app.whenReady().then(() => {
  console.log("应用启动中...")

  // 初始化屏幕信息（在app ready后）
  systemManager.initScreenInfo()

  // 注册自定义协议
  protocolManager.registerProtocol()

  // 创建主窗口
  const mainWindow = windowManager.createMainWindow()
  menuManager.setMainWindow(mainWindow)

  // 创建菜单
  menuManager.createApplicationMenu()
  menuManager.createContextMenu()
  menuManager.createTrayMenu()
  menuManager.createDockMenu()

  // 启用网络拦截器
  networkInterceptor.enable()

  // 设置IPC处理器
  ipcHandler.setupHandlers()

  // 注册全局快捷键
  registerGlobalShortcuts()

  // 应用激活事件
  app.on("activate", () => {
    if (windowManager.getMainWindow() === null) {
      windowManager.createMainWindow()
    }
  })
})

// 注册全局快捷键
function registerGlobalShortcuts() {
  // 开发者工具快捷键
  globalShortcut.register("CmdOrCtrl+Shift+I", () => {
    const mainWindow = windowManager.getMainWindow()
    if (mainWindow) {
      mainWindow.webContents.toggleDevTools()
    }
  })

  // 网络拦截器开关
  globalShortcut.register("CmdOrCtrl+Shift+N", () => {
    const status = networkInterceptor.getStatus()
    if (status.enabled) {
      networkInterceptor.disable()
      console.log("网络拦截器已禁用")
    } else {
      networkInterceptor.enable()
      console.log("网络拦截器已启用")
    }
  })

  // 创建子窗口快捷键
  globalShortcut.register("CmdOrCtrl+Shift+W", () => {
    windowManager.createChildWindow("default")
    console.log("创建子窗口")
  })

  // 关闭所有子窗口快捷键
  globalShortcut.register("CmdOrCtrl+Shift+Q", () => {
    windowManager.closeAllChildWindows()
    console.log("关闭所有子窗口")
  })

  // 协议测试快捷键
  globalShortcut.register("CmdOrCtrl+Shift+P", () => {
    console.log("🔗 协议状态:", protocolManager.getProtocolStatus())
  })
}

// 应用关闭事件
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit()
  }
})

// 应用退出前清理
app.on("before-quit", () => {
  console.log("应用即将退出，开始清理...")

  // 注销全局快捷键
  globalShortcut.unregisterAll()

  // 清理协议管理器
  protocolManager.cleanup()

  // 清理IPC处理器
  ipcHandler.cleanup()

  // 销毁托盘
  menuManager.destroyTray()

  // 关闭所有窗口
  windowManager.closeAllChildWindows()

  console.log("清理完成")
})

// 错误处理
process.on("uncaughtException", (error) => {
  console.error("未捕获的异常:", error)
})

process.on("unhandledRejection", (reason, promise) => {
  console.error("未处理的Promise拒绝:", reason)
})

// 导出模块供测试使用
module.exports = {
  windowManager,
  menuManager,
  systemManager,
  networkInterceptor,
  protocolManager,
  ipcHandler,
}
