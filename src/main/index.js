const { app, BrowserWindow, ipcMain } = require("electron")
const path = require("path")

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    titleBarStyle: "hiddenInset",
    webPreferences: {
      contextIsolation: true, // 默认就是 true
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false,
    },
  })
  win.loadFile(path.join(__dirname, "../renderer/index.html"))

  // 打开开发者控制台
  win.webContents.openDevTools()
}

app.whenReady().then(() => {
  ipcMain.handle("ping", () => "pong")
  createWindow()
  createWindow()
  createWindow()
  // app.on("activate", () => {
  //   if (BrowserWindow.getAllWindows().length === 0) createWindow()
  // })
})

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit()
})
