# 窗口间通信功能说明

## 概述

窗口间通信是 Electron 应用中非常重要的功能，允许主窗口与子窗口之间进行安全、可靠的消息传递。本应用实现了完整的窗口间通信系统，支持多种通信模式。

## 通信架构

### 🏗️ 三层架构

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   主窗口        │    │   主进程        │    │   子窗口        │
│  (Renderer)     │◄──►│  (Main)         │◄──►│  (Renderer)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 📡 通信方式

1. **主进程中介模式** (推荐)

   - 主窗口 → 主进程 → 子窗口
   - 子窗口 → 主进程 → 主窗口
   - 最安全、最可靠的通信方式

2. **直接窗口引用**

   - 通过 BrowserWindow 实例直接通信
   - 适合简单场景

3. **广播模式**
   - 主进程向所有窗口广播消息
   - 适合全局通知

## 功能特性

### ✅ 核心功能

- **点对点通信** - 主窗口与特定子窗口通信
- **广播通信** - 向所有窗口发送消息
- **消息监听** - 实时接收和处理消息
- **窗口信息** - 获取所有窗口的状态信息
- **错误处理** - 完善的错误处理机制
- **消息队列** - 支持消息队列管理

### 🎯 通信模式

1. **主窗口 → 子窗口**

   - 发送消息到指定子窗口
   - 支持消息确认和错误处理

2. **子窗口 → 主窗口**

   - 子窗口向主窗口发送消息
   - 支持自定义消息内容

3. **广播通信**

   - 向所有窗口发送广播消息
   - 支持排除特定窗口

4. **窗口信息查询**
   - 获取所有窗口的详细信息
   - 包括窗口状态、标题等

## 使用方法

### 主窗口操作

#### 1. 发送消息到子窗口

```javascript
// 发送消息到第一个子窗口
const result = await window.electronAPI.window.sendToChildWindow(
  0,
  "Hello from main window"
)

// 发送消息到指定子窗口
const result = await window.electronAPI.window.sendToChildWindow(
  windowIndex,
  message
)
```

#### 2. 广播消息

```javascript
// 向所有窗口广播消息
const result = await window.electronAPI.window.broadcastMessage(
  "Broadcast message"
)
```

#### 3. 获取窗口信息

```javascript
// 获取所有窗口信息
const windowInfo = await window.electronAPI.window.getWindowInfo()
```

#### 4. 监听子窗口消息

```javascript
// 监听来自子窗口的消息
window.electronAPI.window.onChildWindowMessage((message) => {
  console.log("收到子窗口消息:", message)
})
```

### 子窗口操作

#### 1. 发送消息到主窗口

```javascript
// 发送消息到主窗口
await window.electronAPI.window.sendToMainWindow("Hello from child window")
```

#### 2. 广播消息

```javascript
// 广播消息到所有窗口
await window.electronAPI.window.broadcastMessage("Broadcast from child")
```

#### 3. 监听窗口消息

```javascript
// 监听来自主进程的消息
window.electronAPI.window.onMessage((data) => {
  console.log("收到消息:", data.message)
})
```

## 技术实现

### 主进程 (src/main/index.js)

```javascript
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

// IPC 处理器
ipcMain.handle("send-to-child-window", (event, windowIndex, message) => {
  if (childWindows[windowIndex] && !childWindows[windowIndex].isDestroyed()) {
    sendMessageToWindow(childWindows[windowIndex], "message-from-main", message)
    return { success: true }
  }
  return { success: false, error: "窗口不存在或已关闭" }
})
```

### 预加载脚本 (src/preload/index.js)

```javascript
// 窗口间通信API
window: {
  sendToMainWindow: (message) => ipcRenderer.invoke("send-to-main-window", message),
  sendToChildWindow: (windowIndex, message) => ipcRenderer.invoke("send-to-child-window", windowIndex, message),
  broadcastMessage: (message) => ipcRenderer.invoke("broadcast-message", message),
  getWindowInfo: () => ipcRenderer.invoke("get-window-info"),

  // 监听窗口消息
  onMessage: (callback) => {
    ipcRenderer.on("window-message", (event, data) => {
      callback(data)
    })
  },

  // 监听子窗口消息
  onChildWindowMessage: (callback) => {
    ipcRenderer.on("child-window-message", (event, message) => {
      callback(message)
    })
  },
}
```

### 渲染进程 (src/renderer/App.vue)

```javascript
// 发送消息到子窗口
const sendToChildWindow = async () => {
  if (window.electronAPI?.window?.sendToChildWindow) {
    try {
      const result = await window.electronAPI.window.sendToChildWindow(
        0,
        messageInput.value
      )
      if (result.success) {
        addLog(`发送消息到子窗口: ${messageInput.value}`, "success")
        messageInput.value = ""
      }
    } catch (error) {
      addLog(`发送失败: ${error.message}`, "error")
    }
  }
}

// 监听子窗口消息
if (window.electronAPI?.window?.onChildWindowMessage) {
  window.electronAPI.window.onChildWindowMessage((message) => {
    addLog(`收到子窗口消息: ${message}`, "info")
    showNotification("子窗口消息", message)
  })
}
```

## 消息格式

### 标准消息格式

```javascript
{
  from: "main-process" | "child-window" | "main-window",
  message: "消息内容",
  data: null | any, // 附加数据
  timestamp: 1234567890 // 时间戳
}
```

### 错误响应格式

```javascript
{
  success: false,
  error: "错误描述"
}
```

### 成功响应格式

```javascript
{
  success: true,
  data: any, // 响应数据
  count: number // 广播消息的发送数量
}
```

## 安全考虑

### 1. 上下文隔离

- 使用`contextIsolation: true`
- 通过预加载脚本暴露 API
- 避免直接暴露`ipcRenderer`

### 2. 消息验证

- 验证消息来源
- 检查窗口状态
- 处理异常情况

### 3. 错误处理

- 完善的错误处理机制
- 用户友好的错误提示
- 日志记录和调试

## 最佳实践

### 1. 消息设计

- 使用清晰的消息类型
- 包含必要的时间戳
- 提供错误处理机制

### 2. 性能优化

- 避免频繁的消息传递
- 合理使用广播消息
- 及时清理监听器

### 3. 用户体验

- 提供实时反馈
- 显示通信状态
- 支持消息历史

### 4. 调试支持

- 详细的操作日志
- 消息追踪功能
- 错误信息记录

## 应用场景

### 1. 多文档编辑

- 主窗口管理文档列表
- 子窗口显示文档内容
- 窗口间同步编辑状态

### 2. 工具面板

- 主窗口显示主要内容
- 子窗口显示工具面板
- 实时更新工具状态

### 3. 设置管理

- 主窗口显示设置列表
- 子窗口显示详细设置
- 设置变更实时同步

### 4. 数据展示

- 主窗口显示数据概览
- 子窗口显示详细数据
- 数据更新实时通知

## 扩展功能

### 1. 高级通信

- 支持复杂数据结构
- 异步操作处理
- 消息优先级

### 2. 窗口管理

- 窗口位置记忆
- 窗口大小同步
- 窗口状态保存

### 3. 消息路由

- 消息路由规则
- 消息过滤机制
- 消息转换器

这个窗口间通信系统为 Electron 应用提供了强大、安全、可靠的多窗口通信能力，是实现复杂桌面应用的重要基础。
