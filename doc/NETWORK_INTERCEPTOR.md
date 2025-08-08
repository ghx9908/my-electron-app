# Electron 网络拦截器详细文档

## 概述

Electron 网络拦截器是一个强大的功能，允许应用拦截和修改网络请求。本 demo 展示了如何使用 Electron 的 `webRequest` API 实现各种网络拦截功能。

## 核心概念

### 1. 网络拦截的生命周期

```
请求发起 → onBeforeRequest → onBeforeSendHeaders → onSendHeaders →
网络传输 → onHeadersReceived → onResponseStarted → onCompleted/onErrorOccurred
```

### 2. 拦截器类型

- **onBeforeRequest**: 在请求发送前拦截，可以取消请求或重定向
- **onBeforeSendHeaders**: 在发送请求头前拦截，可以修改请求头
- **onSendHeaders**: 在请求头发送时拦截，用于监控
- **onHeadersReceived**: 在接收响应头时拦截，可以修改响应头
- **onResponseStarted**: 在响应开始时拦截，用于监控
- **onBeforeRedirect**: 在重定向前拦截，用于监控
- **onCompleted**: 在请求完成时拦截，用于监控
- **onErrorOccurred**: 在请求出错时拦截，用于错误处理

## 功能特性

### 1. 基础拦截功能

- ✅ 启用/禁用网络拦截器
- ✅ 拦截所有 HTTP/HTTPS 请求
- ✅ 修改请求头和响应头
- ✅ 重定向请求到本地文件
- ✅ 取消特定请求

### 2. 高级功能

- ✅ 自定义拦截器
- ✅ 网络延迟模拟
- ✅ 网络错误模拟
- ✅ 请求统计
- ✅ 实时监控

### 3. 开发工具

- ✅ 快捷键控制 (Cmd+Shift+N)
- ✅ 开发者工具集成
- ✅ 详细的日志输出
- ✅ 状态监控

## 使用方法

### 1. 启动应用

```bash
npm run dev:hot
```

### 2. 快捷键

- `Cmd+Shift+N`: 切换网络拦截器状态
- `Cmd+Shift+I`: 打开/关闭开发者工具

### 3. UI 操作

- 点击"启用拦截器"按钮启用网络拦截
- 使用各种测试按钮验证拦截功能
- 查看响应结果和状态信息

## 技术实现

### 1. 主进程实现 (`src/main/network-interceptor.js`)

```javascript
class NetworkInterceptor {
  constructor() {
    this.interceptors = new Map()
    this.isEnabled = false
  }

  enable() {
    // 启用网络拦截器
    this.setupInterceptors(session.defaultSession)
  }

  setupInterceptors(sessionInstance) {
    // 设置各种拦截器
    sessionInstance.webRequest.onBeforeRequest((details, callback) => {
      // 请求拦截逻辑
    })

    sessionInstance.webRequest.onBeforeSendHeaders((details, callback) => {
      // 请求头拦截逻辑
    })

    // ... 其他拦截器
  }
}
```

### 2. IPC 通信

```javascript
// 主进程 IPC 处理器
ipcMain.handle('network-interceptor-enable', () => {
  networkInterceptor.enable()
  return networkInterceptor.getStatus()
})

// 预加载脚本 API 暴露
networkInterceptor: {
  enable: () => ipcRenderer.invoke('network-interceptor-enable'),
  disable: () => ipcRenderer.invoke('network-interceptor-disable'),
  // ... 其他方法
}
```

### 3. 渲染进程集成

```javascript
// Vue 组件中的使用
const enableNetworkInterceptor = async () => {
  const status = await window.electronAPI.networkInterceptor.enable()
  networkStatus.value = status
}
```

## 应用场景

### 1. 开发调试

- 本地 API 代理
- 请求/响应数据修改
- 网络请求监控
- 错误模拟测试

### 2. 生产环境

- 离线模式支持
- 安全测试
- 性能监控
- 数据拦截

### 3. 测试场景

- 网络延迟测试
- 错误处理测试
- 重定向测试
- 请求头修改测试

## 最佳实践

### 1. 性能优化

```javascript
// 避免在拦截器中执行耗时操作
sessionInstance.webRequest.onBeforeRequest((details, callback) => {
  // 快速处理，避免阻塞
  callback({})
})
```

### 2. 错误处理

```javascript
// 添加错误处理
sessionInstance.webRequest.onErrorOccurred((details) => {
  console.error("网络请求错误:", details.error)
  // 记录错误日志
})
```

### 3. 内存管理

```javascript
// 及时清理拦截器
disable() {
  session.defaultSession.webRequest.onBeforeRequest(null)
  session.defaultSession.webRequest.onBeforeSendHeaders(null)
  // ... 清理所有拦截器
}
```

### 4. 安全考虑

```javascript
// 只拦截必要的请求
if (details.url.includes("api.example.com")) {
  // 只处理特定域名的请求
  callback({ redirectURL: localFile })
}
```

## 常见问题

### 1. 拦截器不生效

- 检查是否已启用拦截器
- 确认 URL 匹配规则
- 查看控制台错误信息

### 2. 性能问题

- 避免在拦截器中执行复杂逻辑
- 使用异步处理
- 定期清理无用的拦截器

### 3. 内存泄漏

- 及时清理拦截器
- 避免闭包引用
- 监控内存使用

## 扩展功能

### 1. 添加更多拦截器类型

```javascript
// 添加自定义拦截器
addCustomInterceptor(type, handler) {
  this.interceptors.set(type, handler)
}
```

### 2. 请求统计

```javascript
// 统计请求信息
getRequestStats() {
  return {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0
  }
}
```

### 3. 配置持久化

```javascript
// 保存拦截器配置
saveConfiguration() {
  // 保存到本地文件
}
```

## 总结

Electron 网络拦截器是一个强大的功能，可以用于开发调试、测试和生产环境。通过合理使用，可以大大提高开发效率和用户体验。

本 demo 提供了完整的实现示例，包括基础功能、高级特性、UI 界面和详细文档，可以作为学习和实际项目开发的参考。
