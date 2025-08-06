const { Menu, MenuItem, Tray, nativeImage, dialog, app } = require("electron")
const path = require("path")

class MenuManager {
  constructor(windowManager) {
    this.windowManager = windowManager
    this.tray = null
    this.mainWindow = null
  }

  // 设置主窗口引用
  setMainWindow(mainWindow) {
    this.mainWindow = mainWindow
  }

  // 创建应用菜单
  createApplicationMenu() {
    const template = [
      {
        label: "文件",
        submenu: [
          {
            label: "新建",
            accelerator: "CmdOrCtrl+N",
            click: () => {
              console.log("新建文件")
              this.mainWindow.webContents.send("menu-action", "new-file")
            },
          },
          {
            label: "打开",
            accelerator: "CmdOrCtrl+O",
            click: async () => {
              const result = await dialog.showOpenDialog(this.mainWindow, {
                properties: ["openFile"],
                filters: [
                  { name: "文本文件", extensions: ["txt"] },
                  { name: "所有文件", extensions: ["*"] },
                ],
              })
              if (!result.canceled) {
                console.log("打开文件:", result.filePaths[0])
                this.mainWindow.webContents.send(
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
              this.mainWindow.webContents.send("menu-action", "save-file")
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
              this.windowManager.createChildWindow("default")
              this.mainWindow.webContents.send(
                "menu-action",
                "new-child-window"
              )
            },
          },
          {
            label: "设置窗口",
            accelerator: "CmdOrCtrl+,",
            click: () => {
              console.log("创建设置窗口")
              this.windowManager.createChildWindow("settings")
              this.mainWindow.webContents.send("menu-action", "open-settings")
            },
          },
          {
            label: "帮助窗口",
            accelerator: "F1",
            click: () => {
              console.log("创建帮助窗口")
              this.windowManager.createChildWindow("help")
              this.mainWindow.webContents.send("menu-action", "open-help")
            },
          },
          {
            label: "关于窗口",
            accelerator: "CmdOrCtrl+Shift+A",
            click: () => {
              console.log("创建关于窗口")
              this.windowManager.createChildWindow("about")
              this.mainWindow.webContents.send("menu-action", "open-about")
            },
          },
          { type: "separator" },
          {
            label: "关闭所有子窗口",
            accelerator: "CmdOrCtrl+Shift+W",
            click: () => {
              console.log("关闭所有子窗口")
              this.windowManager.closeAllChildWindows()
              this.mainWindow.webContents.send(
                "menu-action",
                "close-all-child-windows"
              )
            },
          },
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
          { role: "front", label: "前置" },
          { type: "separator" },
          { role: "window", label: "窗口" },
        ],
      },
      {
        label: "帮助",
        submenu: [
          {
            label: "关于",
            click: () => {
              dialog.showMessageBox({
                type: "info",
                title: "关于",
                message: "Electron 菜单示例",
                detail: "这是一个演示各种菜单功能的 Electron 应用。",
              })
            },
          },
        ],
      },
    ]

    // macOS 特有的菜单项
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

  // 创建上下文菜单
  createContextMenu() {
    const { ipcMain } = require("electron")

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
      menu.popup({ window: this.mainWindow })
    })
  }

  // 创建托盘菜单
  createTrayMenu() {
    // 创建托盘图标
    const iconPath = path.join(__dirname, "../assets/icon.png")
    this.tray = new Tray(nativeImage.createFromPath(iconPath))
    this.tray.setToolTip("Electron 菜单示例")

    const trayTemplate = [
      {
        label: "显示主窗口",
        click: () => {
          this.mainWindow.show()
        },
      },
      {
        label: "隐藏主窗口",
        click: () => {
          this.mainWindow.hide()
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
              this.mainWindow.webContents.send("tray-action", "tray-action-2")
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
    this.tray.setContextMenu(trayMenu)
  }

  // 创建 Dock 菜单 (macOS 特有)
  createDockMenu() {
    if (process.platform === "darwin") {
      const dockTemplate = [
        {
          label: "新建窗口",
          click: () => {
            this.windowManager.createChildWindow("default")
          },
        },
        {
          label: "设置",
          click: () => {
            this.windowManager.createChildWindow("settings")
          },
        },
        { type: "separator" },
        {
          label: "帮助",
          click: () => {
            this.windowManager.createChildWindow("help")
          },
        },
      ]

      const dockMenu = Menu.buildFromTemplate(dockTemplate)
      app.dock.setMenu(dockMenu)
    }
  }

  // 显示上下文菜单
  showContextMenu(window, x, y) {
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
        label: "检查元素",
        role: "inspect",
      },
    ]

    const menu = Menu.buildFromTemplate(template)
    menu.popup({ window, x, y })
  }

  // 获取托盘实例
  getTray() {
    return this.tray
  }

  // 销毁托盘
  destroyTray() {
    if (this.tray) {
      this.tray.destroy()
      this.tray = null
    }
  }
}

module.exports = MenuManager
