const { app, BrowserWindow, ipcMain } = require("electron")
const path = require("path")

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    titleBarStyle: "hiddenInset",
    webPreferences: {
      nodeIntegration: true, //开启 node.js 环境集成
      contextIsolation: false, // 关闭上下文隔离
      // preload: path.join(__dirname, "preload.js"),
    },
  })
  win.loadFile(path.join(__dirname, "../renderer/index.html"))

  // 打开开发者控制台
  win.webContents.openDevTools()
}

app.whenReady().then(() => {
  ipcMain.handle("ping", () => "pong")
  createWindow()
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit()
})
