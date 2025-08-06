const { BrowserWindow, screen } = require("electron")
const path = require("path")

class WindowManager {
  constructor() {
    this.mainWindow = null
    this.childWindows = []
    this.windowMessageQueue = new Map() // 存储窗口消息队列
  }

  // 创建主窗口
  createMainWindow() {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize

    this.mainWindow = new BrowserWindow({
      width: Math.min(1200, width * 0.8),
      height: Math.min(800, height * 0.8),
      x: (width - Math.min(1200, width * 0.8)) / 2,
      y: (height - Math.min(800, height * 0.8)) / 2,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        enableRemoteModule: false,
        preload: path.join(__dirname, "../preload/index.js"),
      },
      show: false,
      icon: path.join(__dirname, "../assets/icon.png"),
    })

    // 加载页面
    if (process.env.NODE_ENV === "development") {
      this.mainWindow.loadURL("http://localhost:3000")
      this.mainWindow.webContents.openDevTools()
    } else {
      this.mainWindow.loadFile(
        path.join(__dirname, "../renderer/dist/index.html")
      )
    }

    // 窗口事件
    this.mainWindow.once("ready-to-show", () => {
      this.mainWindow.show()
    })

    this.mainWindow.on("closed", () => {
      this.mainWindow = null
    })

    return this.mainWindow
  }

  // 创建子窗口
  createChildWindow(type = "default") {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize
    const childWindow = new BrowserWindow({
      width: 800,
      height: 600,
      x: Math.random() * (width - 800),
      y: Math.random() * (height - 600),
      parent: this.mainWindow,
      modal: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        enableRemoteModule: false,
        preload: path.join(__dirname, "../preload/index.js"),
      },
      show: false,
      title: `子窗口 - ${type}`,
    })

    // 根据类型设置不同的内容
    const content = this.getChildWindowContent(type)
    childWindow.loadURL(
      `data:text/html;charset=utf-8,${encodeURIComponent(content)}`
    )

    // 窗口事件
    childWindow.once("ready-to-show", () => {
      childWindow.show()
    })

    childWindow.on("closed", () => {
      const index = this.childWindows.findIndex((w) => w.id === childWindow.id)
      if (index > -1) {
        this.childWindows.splice(index, 1)
      }
    })

    this.childWindows.push(childWindow)
    return childWindow
  }

  // 获取子窗口内容
  getChildWindowContent(type) {
    switch (type) {
      case "settings":
        return `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <title>设置窗口</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; min-height: 100vh; }
              .container { max-width: 500px; margin: 0 auto; background: rgba(255, 255, 255, 0.1); border-radius: 15px; padding: 30px; backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.2); }
              h1 { text-align: center; margin-bottom: 20px; color: #ffd700; }
              .content { line-height: 1.6; }
              .button { background: linear-gradient(45deg, #ff6b6b, #ee5a24); color: white; border: none; padding: 10px 20px; border-radius: 25px; cursor: pointer; margin: 10px 5px; font-size: 14px; transition: all 0.3s ease; }
              .button:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3); }
              .message-area { background: rgba(0, 0, 0, 0.2); padding: 15px; border-radius: 8px; margin: 15px 0; max-height: 200px; overflow-y: auto; font-family: 'Courier New', monospace; font-size: 12px; }
              .message-entry { margin-bottom: 5px; padding: 5px; border-radius: 4px; background: rgba(52, 152, 219, 0.3); border-left: 3px solid #3498db; }
              .input-group { margin: 10px 0; }
              .input-group input { background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.3); color: white; padding: 8px 12px; border-radius: 4px; margin-right: 10px; width: 200px; }
              .input-group input::placeholder { color: rgba(255, 255, 255, 0.7); }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>设置窗口</h1>
              <div class="content">
                <h3>应用设置</h3>
                <ul>
                  <li>主题设置</li>
                  <li>语言设置</li>
                  <li>快捷键设置</li>
                  <li>网络设置</li>
                </ul>
              </div>
              <div class="message-area" id="messageArea">
                <div class="message-entry">等待消息...</div>
              </div>
              <div class="input-group">
                <input type="text" id="messageInput" placeholder="输入消息...">
                <button class="button" onclick="sendMessage()">发送消息</button>
              </div>
            </div>
            <script>
              const { ipcRenderer } = require('electron');
              
              function sendMessage() {
                const input = document.getElementById('messageInput');
                const message = input.value;
                if (message) {
                  ipcRenderer.invoke('send-message', message);
                  input.value = '';
                }
              }
              
              ipcRenderer.on('window-message', (event, data) => {
                const messageArea = document.getElementById('messageArea');
                const messageEntry = document.createElement('div');
                messageEntry.className = 'message-entry';
                messageEntry.textContent = \`[\${new Date().toLocaleTimeString()}] \${data.message}\`;
                messageArea.appendChild(messageEntry);
                messageArea.scrollTop = messageArea.scrollHeight;
              });
            </script>
          </body>
          </html>
        `
      case "help":
        return `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <title>帮助窗口</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; min-height: 100vh; }
              .container { max-width: 500px; margin: 0 auto; background: rgba(255, 255, 255, 0.1); border-radius: 15px; padding: 30px; backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.2); }
              h1 { text-align: center; margin-bottom: 20px; color: #ffd700; }
              .content { line-height: 1.6; }
              .button { background: linear-gradient(45deg, #ff6b6b, #ee5a24); color: white; border: none; padding: 10px 20px; border-radius: 25px; cursor: pointer; margin: 10px 5px; font-size: 14px; transition: all 0.3s ease; }
              .button:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3); }
              .message-area { background: rgba(0, 0, 0, 0.2); padding: 15px; border-radius: 8px; margin: 15px 0; max-height: 200px; overflow-y: auto; font-family: 'Courier New', monospace; font-size: 12px; }
              .message-entry { margin-bottom: 5px; padding: 5px; border-radius: 4px; background: rgba(52, 152, 219, 0.3); border-left: 3px solid #3498db; }
              .input-group { margin: 10px 0; }
              .input-group input { background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.3); color: white; padding: 8px 12px; border-radius: 4px; margin-right: 10px; width: 200px; }
              .input-group input::placeholder { color: rgba(255, 255, 255, 0.7); }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>帮助窗口</h1>
              <div class="content">
                <h3>使用帮助</h3>
                <ul>
                  <li>快捷键：Cmd/Ctrl+N 新建窗口</li>
                  <li>快捷键：Cmd/Ctrl+, 打开设置</li>
                  <li>快捷键：F1 打开帮助</li>
                  <li>右键菜单：显示上下文菜单</li>
                </ul>
              </div>
              <div class="message-area" id="messageArea">
                <div class="message-entry">等待消息...</div>
              </div>
              <div class="input-group">
                <input type="text" id="messageInput" placeholder="输入消息...">
                <button class="button" onclick="sendMessage()">发送消息</button>
              </div>
            </div>
            <script>
              const { ipcRenderer } = require('electron');
              
              function sendMessage() {
                const input = document.getElementById('messageInput');
                const message = input.value;
                if (message) {
                  ipcRenderer.invoke('send-message', message);
                  input.value = '';
                }
              }
              
              ipcRenderer.on('window-message', (event, data) => {
                const messageArea = document.getElementById('messageArea');
                const messageEntry = document.createElement('div');
                messageEntry.className = 'message-entry';
                messageEntry.textContent = \`[\${new Date().toLocaleTimeString()}] \${data.message}\`;
                messageArea.appendChild(messageEntry);
                messageArea.scrollTop = messageArea.scrollHeight;
              });
            </script>
          </body>
          </html>
        `
      case "about":
        return `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <title>关于窗口</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; min-height: 100vh; }
              .container { max-width: 500px; margin: 0 auto; background: rgba(255, 255, 255, 0.1); border-radius: 15px; padding: 30px; backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.2); }
              h1 { text-align: center; margin-bottom: 20px; color: #ffd700; }
              .content { line-height: 1.6; }
              .button { background: linear-gradient(45deg, #ff6b6b, #ee5a24); color: white; border: none; padding: 10px 20px; border-radius: 25px; cursor: pointer; margin: 10px 5px; font-size: 14px; transition: all 0.3s ease; }
              .button:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3); }
              .message-area { background: rgba(0, 0, 0, 0.2); padding: 15px; border-radius: 8px; margin: 15px 0; max-height: 200px; overflow-y: auto; font-family: 'Courier New', monospace; font-size: 12px; }
              .message-entry { margin-bottom: 5px; padding: 5px; border-radius: 4px; background: rgba(52, 152, 219, 0.3); border-left: 3px solid #3498db; }
              .input-group { margin: 10px 0; }
              .input-group input { background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.3); color: white; padding: 8px 12px; border-radius: 4px; margin-right: 10px; width: 200px; }
              .input-group input::placeholder { color: rgba(255, 255, 255, 0.7); }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>关于窗口</h1>
              <div class="content">
                <h3>应用信息</h3>
                <ul>
                  <li>版本：1.0.0</li>
                  <li>基于：Electron + Vue3</li>
                  <li>功能：窗口管理、菜单系统、网络拦截</li>
                  <li>作者：快乐程序员</li>
                </ul>
              </div>
              <div class="message-area" id="messageArea">
                <div class="message-entry">等待消息...</div>
              </div>
              <div class="input-group">
                <input type="text" id="messageInput" placeholder="输入消息...">
                <button class="button" onclick="sendMessage()">发送消息</button>
              </div>
            </div>
            <script>
              const { ipcRenderer } = require('electron');
              
              function sendMessage() {
                const input = document.getElementById('messageInput');
                const message = input.value;
                if (message) {
                  ipcRenderer.invoke('send-message', message);
                  input.value = '';
                }
              }
              
              ipcRenderer.on('window-message', (event, data) => {
                const messageArea = document.getElementById('messageArea');
                const messageEntry = document.createElement('div');
                messageEntry.className = 'message-entry';
                messageEntry.textContent = \`[\${new Date().toLocaleTimeString()}] \${data.message}\`;
                messageArea.appendChild(messageEntry);
                messageArea.scrollTop = messageArea.scrollHeight;
              });
            </script>
          </body>
          </html>
        `
      default:
        return `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <title>子窗口</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; min-height: 100vh; }
              .container { max-width: 500px; margin: 0 auto; background: rgba(255, 255, 255, 0.1); border-radius: 15px; padding: 30px; backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.2); }
              h1 { text-align: center; margin-bottom: 20px; color: #ffd700; }
              .content { line-height: 1.6; }
              .button { background: linear-gradient(45deg, #ff6b6b, #ee5a24); color: white; border: none; padding: 10px 20px; border-radius: 25px; cursor: pointer; margin: 10px 5px; font-size: 14px; transition: all 0.3s ease; }
              .button:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3); }
              .message-area { background: rgba(0, 0, 0, 0.2); padding: 15px; border-radius: 8px; margin: 15px 0; max-height: 200px; overflow-y: auto; font-family: 'Courier New', monospace; font-size: 12px; }
              .message-entry { margin-bottom: 5px; padding: 5px; border-radius: 4px; background: rgba(52, 152, 219, 0.3); border-left: 3px solid #3498db; }
              .input-group { margin: 10px 0; }
              .input-group input { background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.3); color: white; padding: 8px 12px; border-radius: 4px; margin-right: 10px; width: 200px; }
              .input-group input::placeholder { color: rgba(255, 255, 255, 0.7); }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>子窗口</h1>
              <div class="content">
                <h3>窗口特性</h3>
                <ul>
                  <li>独立于主窗口</li>
                  <li>可以有自己的菜单</li>
                  <li>可以独立关闭</li>
                  <li>可以与主窗口通信</li>
                </ul>
              </div>
              <div class="message-area" id="messageArea">
                <div class="message-entry">等待消息...</div>
              </div>
              <div class="input-group">
                <input type="text" id="messageInput" placeholder="输入消息...">
                <button class="button" onclick="sendMessage()">发送消息</button>
              </div>
            </div>
            <script>
              const { ipcRenderer } = require('electron');
              
              function sendMessage() {
                const input = document.getElementById('messageInput');
                const message = input.value;
                if (message) {
                  ipcRenderer.invoke('send-message', message);
                  input.value = '';
                }
              }
              
              ipcRenderer.on('window-message', (event, data) => {
                const messageArea = document.getElementById('messageArea');
                const messageEntry = document.createElement('div');
                messageEntry.className = 'message-entry';
                messageEntry.textContent = \`[\${new Date().toLocaleTimeString()}] \${data.message}\`;
                messageArea.appendChild(messageEntry);
                messageArea.scrollTop = messageArea.scrollHeight;
              });
            </script>
          </body>
          </html>
        `
    }
  }

  // 关闭所有子窗口
  closeAllChildWindows() {
    this.childWindows.forEach((window) => {
      if (!window.isDestroyed()) {
        window.close()
      }
    })
    this.childWindows = []
  }

  // 向指定窗口发送消息
  sendMessageToWindow(targetWindow, message, data = null) {
    if (targetWindow && !targetWindow.isDestroyed()) {
      targetWindow.webContents.send("window-message", {
        from: "main",
        to: targetWindow.id,
        message,
        data,
        timestamp: Date.now(),
      })
      return true
    }
    return false
  }

  // 广播消息到所有窗口
  broadcastMessage(message, data = null, excludeWindow = null) {
    const windows = [this.mainWindow, ...this.childWindows]
    let successCount = 0

    windows.forEach((window) => {
      if (window && !window.isDestroyed() && window !== excludeWindow) {
        window.webContents.send("window-message", {
          from: "main",
          to: "broadcast",
          message,
          data,
          timestamp: Date.now(),
        })
        successCount++
      }
    })

    return successCount
  }

  // 获取窗口信息
  getWindowInfo() {
    return {
      mainWindow: this.mainWindow
        ? {
            id: this.mainWindow.id,
            title: this.mainWindow.getTitle(),
            isVisible: this.mainWindow.isVisible(),
            isMinimized: this.mainWindow.isMinimized(),
            isMaximized: this.mainWindow.isMaximized(),
          }
        : null,
      childWindows: this.childWindows.map((window) => ({
        id: window.id,
        title: window.getTitle(),
        isVisible: window.isVisible(),
        isMinimized: window.isMinimized(),
        isMaximized: window.isMaximized(),
      })),
    }
  }

  // 获取主窗口
  getMainWindow() {
    return this.mainWindow
  }

  // 获取子窗口列表
  getChildWindows() {
    return this.childWindows
  }
}

module.exports = WindowManager
