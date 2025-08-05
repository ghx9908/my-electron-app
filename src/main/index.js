const {
  app,
  BrowserWindow,
  Menu,
  MenuItem,
  Tray,
  nativeImage,
  ipcMain,
  dialog,
  shell,
  globalShortcut,
  session,
  clipboard,
  screen,
  powerMonitor,
  systemPreferences,
} = require("electron")
const path = require("path")
const NetworkInterceptor = require("./network-interceptor")

let mainWindow
let tray
let childWindows = [] // 存储子窗口的数组
let windowMessageQueue = new Map() // 存储窗口消息队列

// 创建网络拦截器实例
const networkInterceptor = new NetworkInterceptor()

// 创建主窗口
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "../preload/index.js"),
    },
  })

  // 开发模式：加载 Vite 开发服务器
  if (process.env.NODE_ENV === "development") {
    console.log("开发模式：加载 Vite 开发服务器")
    mainWindow.loadURL("http://localhost:3000")

    // 开发时打开开发者工具
    mainWindow.webContents.openDevTools()

    // 监听 Vite 开发服务器的热更新
    mainWindow.webContents.on("did-fail-load", () => {
      console.log("页面加载失败，等待 Vite 服务器启动...")
      setTimeout(() => {
        mainWindow.loadURL("http://localhost:3000")
      }, 1000)
    })
  } else {
    // 生产模式：检查是否存在构建后的文件，如果存在则加载构建后的文件，否则加载开发文件
    const builtPath = path.join(__dirname, "../renderer/dist/index.html")
    const devPath = path.join(__dirname, "../renderer/index.html")

    if (require("fs").existsSync(builtPath)) {
      console.log("加载构建后的文件", builtPath)
      mainWindow.loadFile(builtPath)
    } else {
      console.log("加载开发文件", devPath)
      mainWindow.loadFile(devPath)
    }
  }
}

// 创建子窗口
function createChildWindow(type = "default") {
  const childWindow = new BrowserWindow({
    width: 600,
    height: 400,
    parent: mainWindow, // 设置父窗口
    modal: false, // 非模态窗口
    show: false, // 初始不显示
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "../preload/index.js"),
    },
  })

  // 根据类型设置不同的标题和内容
  let title, content
  switch (type) {
    case "settings":
      title = "设置窗口"
      content = "settings"
      break
    case "help":
      title = "帮助窗口"
      content = "help"
      break
    case "about":
      title = "关于窗口"
      content = "about"
      break
    default:
      title = "子窗口"
      content = "default"
  }

  childWindow.setTitle(title)

  // 加载HTML内容
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${title}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          margin: 0;
          padding: 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          min-height: 100vh;
        }
        .container {
          max-width: 500px;
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 15px;
          padding: 30px;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        h1 {
          text-align: center;
          margin-bottom: 20px;
          color: #ffd700;
        }
        .content {
          line-height: 1.6;
        }
        .button {
          background: linear-gradient(45deg, #ff6b6b, #ee5a24);
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 25px;
          cursor: pointer;
          margin: 10px 5px;
          font-size: 14px;
          transition: all 0.3s ease;
        }
        .button:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        }
        .message-area {
          background: rgba(0, 0, 0, 0.2);
          padding: 15px;
          border-radius: 8px;
          margin: 15px 0;
          max-height: 200px;
          overflow-y: auto;
          font-family: 'Courier New', monospace;
          font-size: 12px;
        }
        .message-entry {
          margin-bottom: 5px;
          padding: 5px;
          border-radius: 4px;
          background: rgba(52, 152, 219, 0.3);
          border-left: 3px solid #3498db;
        }
        .input-group {
          margin: 10px 0;
        }
        .input-group input {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.3);
          color: white;
          padding: 8px 12px;
          border-radius: 4px;
          margin-right: 10px;
          width: 200px;
        }
        .input-group input::placeholder {
          color: rgba(255, 255, 255, 0.7);
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>${title}</h1>
        <div class="content">
          ${getChildWindowContent(content)}
        </div>
        
        <div class="message-area" id="messageArea">
          <div class="message-entry">等待消息...</div>
        </div>
        
        <div class="input-group">
          <input type="text" id="messageInput" placeholder="输入要发送的消息" />
          <button class="button" onclick="sendCustomMessage()">发送消息</button>
        </div>
        
        <div style="text-align: center; margin-top: 20px;">
          <button class="button" onclick="window.close()">关闭窗口</button>
          <button class="button" onclick="sendToMainWindow()">发送到主窗口</button>
          <button class="button" onclick="broadcastMessage()">广播消息</button>
          <button class="button" onclick="getWindowInfo()">获取窗口信息</button>
        </div>
      </div>
      
      <script>
        // 消息处理
        function addMessage(message, type = 'info') {
          const messageArea = document.getElementById('messageArea')
          const messageEntry = document.createElement('div')
          messageEntry.className = 'message-entry'
          messageEntry.textContent = \`[\${new Date().toLocaleTimeString()}] \${message}\`
          messageArea.appendChild(messageEntry)
          messageArea.scrollTop = messageArea.scrollHeight
        }
        
        // 发送自定义消息
        function sendCustomMessage() {
          const input = document.getElementById('messageInput')
          const message = input.value.trim()
          if (message) {
            if (window.electronAPI?.window?.sendMessage) {
              window.electronAPI.window.sendMessage(message)
              addMessage(\`发送消息: \${message}\`)
              input.value = ''
            }
          }
        }
        
        // 发送到主窗口
        function sendToMainWindow() {
          if (window.electronAPI?.window?.sendToMainWindow) {
            window.electronAPI.window.sendToMainWindow('来自子窗口的消息')
            addMessage('发送消息到主窗口')
          }
        }
        
        // 广播消息
        function broadcastMessage() {
          if (window.electronAPI?.window?.broadcastMessage) {
            window.electronAPI.window.broadcastMessage('广播消息')
            addMessage('广播消息到所有窗口')
          }
        }
        
        // 获取窗口信息
        function getWindowInfo() {
          if (window.electronAPI?.window?.getWindowInfo) {
            window.electronAPI.window.getWindowInfo()
            addMessage('请求获取窗口信息')
          }
        }
        
        // 监听来自主进程的消息
        if (window.electronAPI?.window?.onMessage) {
          window.electronAPI.window.onMessage((data) => {
            addMessage(\`收到消息: \${data.message}\`)
          })
        }
        
        // 回车发送消息
        document.getElementById('messageInput').addEventListener('keypress', function(e) {
          if (e.key === 'Enter') {
            sendCustomMessage()
          }
        })
      </script>
    </body>
    </html>
  `

  childWindow.loadURL(
    `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`
  )

  // 窗口准备好后显示
  childWindow.once("ready-to-show", () => {
    childWindow.show()
  })

  // 窗口关闭时从数组中移除
  childWindow.on("closed", () => {
    const index = childWindows.indexOf(childWindow)
    if (index > -1) {
      childWindows.splice(index, 0)
    }
  })

  // 添加到子窗口数组
  childWindows.push(childWindow)

  return childWindow
}

// 窗口间通信函数
function sendMessageToWindow(targetWindow, message, data = null) {
  if (targetWindow && !targetWindow.isDestroyed()) {
    targetWindow.webContents.send("window-message", {
      from: "main-process",
      message,
      data,
      timestamp: Date.now(),
    })
    return true
  }
  return false
}

// 广播消息到所有窗口
function broadcastMessage(message, data = null, excludeWindow = null) {
  const windows = [mainWindow, ...childWindows]
  let successCount = 0

  windows.forEach((window) => {
    if (window && !window.isDestroyed() && window !== excludeWindow) {
      if (sendMessageToWindow(window, message, data)) {
        successCount++
      }
    }
  })

  return successCount
}

// 获取窗口信息
function getWindowInfo() {
  return {
    mainWindow: {
      id: mainWindow?.id || null,
      title: mainWindow?.getTitle() || "主窗口",
      isVisible: mainWindow?.isVisible() || false,
      isDestroyed: mainWindow?.isDestroyed() || true,
    },
    childWindows: childWindows
      .map((window, index) => ({
        id: window?.id || null,
        title: window?.getTitle() || `子窗口 ${index + 1}`,
        isVisible: window?.isVisible() || false,
        isDestroyed: window?.isDestroyed() || true,
        index,
      }))
      .filter((window) => !window.isDestroyed),
  }
}

// 获取子窗口内容
function getChildWindowContent(type) {
  switch (type) {
    case "settings":
      return `
        <h3>应用设置</h3>
        <p>这里是应用的设置选项：</p>
        <ul>
          <li>主题设置</li>
          <li>语言设置</li>
          <li>快捷键设置</li>
          <li>通知设置</li>
        </ul>
        <p>设置窗口是子窗口的典型应用场景。</p>
      `
    case "help":
      return `
        <h3>帮助信息</h3>
        <p>欢迎使用Electron菜单示例应用！</p>
        <h4>主要功能：</h4>
        <ul>
          <li>窗口菜单 - 应用主菜单</li>
          <li>上下文菜单 - 右键菜单</li>
          <li>托盘菜单 - 系统托盘</li>
          <li>Dock菜单 - Mac特有</li>
        </ul>
        <p>这是一个展示Electron各种菜单功能的示例应用。</p>
      `
    case "about":
      return `
        <h3>关于应用</h3>
        <p><strong>Electron 菜单示例应用</strong></p>
        <p>版本：1.0.0</p>
        <p>技术栈：</p>
        <ul>
          <li>Electron</li>
          <li>Vue 3</li>
          <li>Vite</li>
        </ul>
        <p>这是一个使用现代技术栈构建的桌面应用示例。</p>
      `
    default:
      return `
        <h3>子窗口示例</h3>
        <p>这是一个子窗口，展示了主窗口如何创建和管理子窗口。</p>
        <p>子窗口的特点：</p>
        <ul>
          <li>独立于主窗口</li>
          <li>可以有自己的菜单</li>
          <li>可以独立关闭</li>
          <li>可以与主窗口通信</li>
        </ul>
      `
  }
}

// 1. 窗口菜单 (Application Menu)
function createApplicationMenu() {
  const template = [
    {
      label: "文件",
      submenu: [
        {
          label: "新建",
          accelerator: "CmdOrCtrl+N",
          click: () => {
            console.log("新建文件")
            mainWindow.webContents.send("menu-action", "new-file")
          },
        },
        {
          label: "打开",
          accelerator: "CmdOrCtrl+O",
          click: async () => {
            const result = await dialog.showOpenDialog(mainWindow, {
              properties: ["openFile"],
              filters: [
                { name: "文本文件", extensions: ["txt"] },
                { name: "所有文件", extensions: ["*"] },
              ],
            })
            if (!result.canceled) {
              console.log("打开文件:", result.filePaths[0])
              mainWindow.webContents.send(
                "menu-action",
                "open-file",
                result.filePaths[0]
              )
            }
          },
        },
        { type: "separator" },
        {
          label: "保存",
          accelerator: "CmdOrCtrl+S",
          click: () => {
            console.log("保存文件")
            mainWindow.webContents.send("menu-action", "save-file")
          },
        },
        { type: "separator" },
        {
          label: "退出",
          accelerator: process.platform === "darwin" ? "Cmd+Q" : "Ctrl+Q",
          click: () => {
            app.quit()
          },
        },
      ],
    },
    {
      label: "编辑",
      submenu: [
        { role: "undo", label: "撤销" },
        { role: "redo", label: "重做" },
        { type: "separator" },
        { role: "cut", label: "剪切" },
        { role: "copy", label: "复制" },
        { role: "paste", label: "粘贴" },
        { role: "selectall", label: "全选" },
      ],
    },
    {
      label: "窗口",
      submenu: [
        {
          label: "新建子窗口",
          accelerator: "CmdOrCtrl+Shift+N",
          click: () => {
            console.log("创建子窗口")
            createChildWindow("default")
            mainWindow.webContents.send("menu-action", "new-child-window")
          },
        },
        {
          label: "设置窗口",
          accelerator: "CmdOrCtrl+,",
          click: () => {
            console.log("创建设置窗口")
            createChildWindow("settings")
            mainWindow.webContents.send("menu-action", "open-settings")
          },
        },
        {
          label: "帮助窗口",
          accelerator: "F1",
          click: () => {
            console.log("创建帮助窗口")
            createChildWindow("help")
            mainWindow.webContents.send("menu-action", "open-help")
          },
        },
        {
          label: "关于窗口",
          click: () => {
            console.log("创建关于窗口")
            createChildWindow("about")
            mainWindow.webContents.send("menu-action", "open-about")
          },
        },
        { type: "separator" },
        {
          label: "关闭所有子窗口",
          accelerator: "CmdOrCtrl+Shift+W",
          click: () => {
            console.log("关闭所有子窗口")
            childWindows.forEach((window) => {
              if (!window.isDestroyed()) {
                window.close()
              }
            })
            childWindows = []
            mainWindow.webContents.send(
              "menu-action",
              "close-all-child-windows"
            )
          },
        },
        { type: "separator" },
        { role: "minimize", label: "最小化" },
        { role: "close", label: "关闭" },
      ],
    },
    {
      label: "视图",
      submenu: [
        { role: "reload", label: "重新加载" },
        { role: "forceReload", label: "强制重新加载" },
        { role: "toggleDevTools", label: "切换开发者工具" },
        { type: "separator" },
        { role: "resetZoom", label: "实际大小" },
        { role: "zoomIn", label: "放大" },
        { role: "zoomOut", label: "缩小" },
        { type: "separator" },
        { role: "togglefullscreen", label: "切换全屏" },
      ],
    },
    {
      label: "窗口",
      submenu: [
        { role: "minimize", label: "最小化" },
        { role: "close", label: "关闭" },
        { type: "separator" },
        {
          label: "显示托盘菜单",
          click: () => {
            tray?.popUp()
          },
        },
      ],
    },
    {
      label: "帮助",
      submenu: [
        {
          label: "关于",
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: "info",
              title: "关于",
              message: "Electron 菜单示例应用",
              detail: "演示四类原生菜单的实现",
            })
          },
        },
        {
          label: "访问官网",
          click: () => {
            shell.openExternal("https://www.electronjs.org")
          },
        },
      ],
    },
  ]

  // Mac 平台特有的应用菜单
  if (process.platform === "darwin") {
    template.unshift({
      label: app.getName(),
      submenu: [
        { role: "about", label: "关于" },
        { type: "separator" },
        { role: "services", label: "服务" },
        { type: "separator" },
        { role: "hide", label: "隐藏" },
        { role: "hideothers", label: "隐藏其他" },
        { role: "unhide", label: "显示全部" },
        { type: "separator" },
        { role: "quit", label: "退出" },
      ],
    })
  }

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

// 2. 上下文菜单 (Context Menu)
function createContextMenu() {
  ipcMain.on("show-context-menu", (event) => {
    const template = [
      {
        label: "复制",
        role: "copy",
      },
      {
        label: "粘贴",
        role: "paste",
      },
      { type: "separator" },
      {
        label: "自定义操作",
        submenu: [
          {
            label: "操作 1",
            click: () => {
              event.sender.send("context-menu-action", "action1")
            },
          },
          {
            label: "操作 2",
            click: () => {
              event.sender.send("context-menu-action", "action2")
            },
          },
        ],
      },
      { type: "separator" },
      {
        label: "检查元素",
        role: "inspect",
      },
    ]

    const menu = Menu.buildFromTemplate(template)
    menu.popup({ window: mainWindow })
  })
}

// 3. 托盘菜单 (Tray Menu)
function createTrayMenu() {
  // 创建托盘图标
  const iconPath = path.join(__dirname, "../assets/icon.png")
  tray = new Tray(nativeImage.createFromPath(iconPath))
  tray.setToolTip("Electron 菜单示例")

  const trayTemplate = [
    {
      label: "显示主窗口",
      click: () => {
        mainWindow.show()
      },
    },
    {
      label: "隐藏主窗口",
      click: () => {
        mainWindow.hide()
      },
    },
    { type: "separator" },
    {
      label: "托盘操作",
      submenu: [
        {
          label: "托盘操作 1",
          click: () => {
            dialog.showMessageBox({
              type: "info",
              message: "托盘操作 1",
              detail: "这是从托盘菜单触发的操作",
            })
          },
        },
        {
          label: "托盘操作 2",
          click: () => {
            mainWindow.webContents.send("tray-action", "tray-action-2")
          },
        },
      ],
    },
    { type: "separator" },
    {
      label: "退出",
      click: () => {
        app.quit()
      },
    },
  ]

  const trayMenu = Menu.buildFromTemplate(trayTemplate)
  tray.setContextMenu(trayMenu)

  // 托盘图标点击事件
  tray.on("click", () => {
    mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show()
  })

  // 托盘图标双击事件
  tray.on("double-click", () => {
    mainWindow.show()
  })
}

// 4. Dock 菜单 (Mac 平台特有)
function createDockMenu() {
  if (process.platform === "darwin") {
    const dockTemplate = [
      {
        label: "新建窗口",
        click: () => {
          createWindow()
        },
      },
      {
        label: "快速操作",
        submenu: [
          {
            label: "快速操作 1",
            click: () => {
              console.log("Dock 快速操作 1")
              mainWindow.webContents.send("dock-action", "dock-action-1")
            },
          },
          {
            label: "快速操作 2",
            click: () => {
              console.log("Dock 快速操作 2")
              mainWindow.webContents.send("dock-action", "dock-action-2")
            },
          },
        ],
      },
    ]

    const dockMenu = Menu.buildFromTemplate(dockTemplate)
    app.dock.setMenu(dockMenu)
  }
}

// 应用生命周期事件
// 当 Electron 完成初始化并准备创建浏览器窗口时调用此方法
app.whenReady().then(() => {
  // 启用网络拦截器
  networkInterceptor.enable()

  createWindow()

  // 注册全局快捷键
  globalShortcut.register("CommandOrControl+Shift+I", () => {
    if (mainWindow) {
      mainWindow.webContents.toggleDevTools()
    }
  })

  // 注册网络拦截器快捷键
  globalShortcut.register("CommandOrControl+Shift+N", () => {
    if (networkInterceptor.getStatus().enabled) {
      networkInterceptor.disable()
    } else {
      networkInterceptor.enable()
    }
    console.log("网络拦截器状态:", networkInterceptor.getStatus())
  })

  app.on("activate", function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit()
  }
})

// 清理托盘
app.on("before-quit", () => {
  if (tray) {
    tray.destroy()
  }
})

// 设置 IPC 处理器
ipcMain.handle("window-minimize", () => {
  mainWindow.minimize()
})

ipcMain.handle("window-maximize", () => {
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize()
  } else {
    mainWindow.maximize()
  }
})

ipcMain.handle("window-close", () => {
  mainWindow.close()
})

ipcMain.handle("window-show", () => {
  mainWindow.show()
})

ipcMain.handle("window-hide", () => {
  mainWindow.hide()
})

// 子窗口相关的 IPC 处理器
ipcMain.handle("create-child-window", (event, type) => {
  const childWindow = createChildWindow(type)
  return { success: true, type }
})

ipcMain.handle("close-all-child-windows", () => {
  childWindows.forEach((window) => {
    if (!window.isDestroyed()) {
      window.close()
    }
  })
  childWindows = []
  return { success: true }
})

ipcMain.handle("send-message", (event, message) => {
  console.log("收到来自子窗口的消息:", message)
  mainWindow.webContents.send("child-window-message", message)
  return { success: true }
})

// 窗口间通信相关的 IPC 处理器
ipcMain.handle("send-to-main-window", (event, message) => {
  console.log("子窗口发送消息到主窗口:", message)
  mainWindow.webContents.send("child-window-message", {
    from: "child-window",
    message,
    timestamp: Date.now(),
  })
  return { success: true }
})

ipcMain.handle("send-to-child-window", (event, windowIndex, message) => {
  console.log(`发送消息到子窗口 ${windowIndex}:`, message)
  if (childWindows[windowIndex] && !childWindows[windowIndex].isDestroyed()) {
    sendMessageToWindow(childWindows[windowIndex], "message-from-main", message)
    return { success: true }
  }
  return { success: false, error: "窗口不存在或已关闭" }
})

ipcMain.handle("broadcast-message", (event, message) => {
  console.log("广播消息:", message)
  const successCount = broadcastMessage("broadcast", message, event.sender)
  return { success: true, count: successCount }
})

ipcMain.handle("get-window-info", () => {
  console.log("获取窗口信息")
  return getWindowInfo()
})

// 网络拦截器相关 IPC 处理器
ipcMain.handle("network-interceptor-enable", () => {
  networkInterceptor.enable()
  return networkInterceptor.getStatus()
})

ipcMain.handle("network-interceptor-disable", () => {
  networkInterceptor.disable()
  return networkInterceptor.getStatus()
})

ipcMain.handle("network-interceptor-status", () => {
  return networkInterceptor.getStatus()
})

ipcMain.handle("network-interceptor-add", (event, type, handler) => {
  networkInterceptor.addInterceptor(type, handler)
  return networkInterceptor.getStatus()
})

ipcMain.handle("network-interceptor-remove", (event, type) => {
  networkInterceptor.removeInterceptor(type)
  return networkInterceptor.getStatus()
})

ipcMain.handle("network-interceptor-clear", () => {
  networkInterceptor.clearInterceptors()
  return networkInterceptor.getStatus()
})

ipcMain.handle("network-interceptor-simulate-delay", (event, delayMs) => {
  networkInterceptor.simulateDelay(delayMs)
  return networkInterceptor.getStatus()
})

ipcMain.handle(
  "network-interceptor-simulate-error",
  (event, urlPattern, errorCode) => {
    networkInterceptor.simulateError(urlPattern, errorCode)
    return networkInterceptor.getStatus()
  }
)

ipcMain.handle("network-interceptor-stats", () => {
  return networkInterceptor.getRequestStats()
})
