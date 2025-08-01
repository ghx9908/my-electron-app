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
} = require("electron")
const path = require("path")

let mainWindow
let tray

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

  mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"))

  // 开发时打开开发者工具
  if (process.env.NODE_ENV === "development") {
    mainWindow.webContents.openDevTools()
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
app.whenReady().then(() => {
  createWindow()
  createApplicationMenu()
  createContextMenu()
  createTrayMenu()
  createDockMenu()

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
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
