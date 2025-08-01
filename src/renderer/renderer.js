// 日志功能
function addLog(message, type = "info") {
  const logArea = document.getElementById("log-area")
  const logEntry = document.createElement("div")
  logEntry.className = `log-entry log-${type}`

  const timestamp = new Date().toLocaleTimeString()
  logEntry.textContent = `[${timestamp}] ${message}`

  logArea.appendChild(logEntry)
  logArea.scrollTop = logArea.scrollHeight
}

// 初始化
document.addEventListener("DOMContentLoaded", () => {
  addLog("应用已启动，等待菜单操作...", "success")

  // 设置上下文菜单
  setupContextMenu()

  // 监听菜单操作
  setupMenuListeners()
})

// 设置上下文菜单
function setupContextMenu() {
  const contextMenuArea = document.getElementById("context-menu-area")

  contextMenuArea.addEventListener("contextmenu", (e) => {
    e.preventDefault()
    window.electronAPI.menu.showContextMenu()
    addLog("显示上下文菜单", "info")
  })
}

// 设置菜单监听器
function setupMenuListeners() {
  // 监听主菜单操作
  window.electronAPI.menu.onMenuAction((action, data) => {
    switch (action) {
      case "new-file":
        addLog("菜单操作: 新建文件", "success")
        showNotification("新建文件", "已触发新建文件操作")
        break
      case "open-file":
        addLog(`菜单操作: 打开文件 - ${data}`, "success")
        showNotification("打开文件", `已选择文件: ${data}`)
        break
      case "save-file":
        addLog("菜单操作: 保存文件", "success")
        showNotification("保存文件", "已触发保存文件操作")
        break
      default:
        addLog(`菜单操作: ${action}`, "info")
    }
  })

  // 监听上下文菜单操作
  window.electronAPI.menu.onContextMenuAction((action) => {
    switch (action) {
      case "action1":
        addLog("上下文菜单操作: 操作 1", "success")
        showNotification("上下文菜单", "执行了操作 1")
        break
      case "action2":
        addLog("上下文菜单操作: 操作 2", "success")
        showNotification("上下文菜单", "执行了操作 2")
        break
      default:
        addLog(`上下文菜单操作: ${action}`, "info")
    }
  })

  // 监听托盘操作
  window.electronAPI.menu.onTrayAction((action) => {
    switch (action) {
      case "tray-action-2":
        addLog("托盘操作: 托盘操作 2", "success")
        showNotification("托盘菜单", "执行了托盘操作 2")
        break
      default:
        addLog(`托盘操作: ${action}`, "info")
    }
  })

  // 监听 Dock 操作 (Mac 特有)
  window.electronAPI.menu.onDockAction((action) => {
    switch (action) {
      case "dock-action-1":
        addLog("Dock 操作: 快速操作 1", "success")
        showNotification("Dock 菜单", "执行了快速操作 1")
        break
      case "dock-action-2":
        addLog("Dock 操作: 快速操作 2", "success")
        showNotification("Dock 菜单", "执行了快速操作 2")
        break
      default:
        addLog(`Dock 操作: ${action}`, "info")
    }
  })
}

// 显示通知
function showNotification(title, message) {
  // 创建通知元素
  const notification = document.createElement("div")
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(45deg, #2ecc71, #27ae60);
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        max-width: 300px;
        animation: slideIn 0.3s ease-out;
    `

  notification.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 5px;">${title}</div>
        <div style="font-size: 14px;">${message}</div>
    `

  document.body.appendChild(notification)

  // 3秒后自动移除
  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease-in"
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification)
      }
    }, 300)
  }, 3000)
}

// 添加 CSS 动画
const style = document.createElement("style")
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`
document.head.appendChild(style)

// 托盘相关函数
function showTrayInfo() {
  addLog("显示托盘信息", "info")
  showNotification("托盘信息", "托盘图标位于系统托盘区域，右键点击可查看菜单")
}

function hideWindow() {
  addLog("隐藏窗口", "warning")
  window.electronAPI.window.hide()
  showNotification("窗口操作", "窗口已隐藏，点击托盘图标可重新显示")
}

function showWindow() {
  addLog("显示窗口", "info")
  window.electronAPI.window.show()
  showNotification("窗口操作", "窗口已显示")
}

// 键盘快捷键演示
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey) {
    switch (e.key) {
      case "n":
        e.preventDefault()
        addLog("快捷键: Ctrl+N (新建文件)", "success")
        break
      case "o":
        e.preventDefault()
        addLog("快捷键: Ctrl+O (打开文件)", "success")
        break
      case "s":
        e.preventDefault()
        addLog("快捷键: Ctrl+S (保存文件)", "success")
        break
    }
  }
})

// 平台检测
function detectPlatform() {
  const platform = navigator.platform.toLowerCase()
  if (platform.includes("mac")) {
    addLog("检测到 Mac 平台，支持 Dock 菜单", "info")
  } else if (platform.includes("win")) {
    addLog("检测到 Windows 平台", "info")
  } else if (platform.includes("linux")) {
    addLog("检测到 Linux 平台", "info")
  }
}

// 页面加载完成后检测平台
window.addEventListener("load", detectPlatform)
