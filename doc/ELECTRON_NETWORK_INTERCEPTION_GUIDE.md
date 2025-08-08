# Electron 网络拦截详细讲解

## 目录

1. [概述](#概述)
2. [核心概念](#核心概念)
3. [拦截器类型详解](#拦截器类型详解)
4. [实际应用场景](#实际应用场景)
5. [技术实现](#技术实现)
6. [最佳实践](#最佳实践)
7. [常见问题与解决方案](#常见问题与解决方案)
8. [高级功能](#高级功能)
9. [安全考虑](#安全考虑)
10. [总结](#总结)

---

## 概述

Electron 网络拦截是 Electron 框架提供的一个强大功能，允许应用在请求发送前和响应接收后拦截网络请求。这个功能基于 Chromium 的 `webRequest` API，为开发者提供了对网络请求的完全控制能力。

### 什么是网络拦截？

网络拦截允许 Electron 应用：

- 拦截所有 HTTP/HTTPS 请求
- 修改请求头和请求体
- 修改响应头和响应体
- 重定向请求到其他 URL
- 取消特定请求
- 监控网络活动
- 模拟网络条件

### 为什么需要网络拦截？

1. **开发调试**：本地 API 代理、请求监控
2. **测试场景**：模拟网络延迟、错误测试
3. **生产环境**：安全监控、性能优化
4. **离线支持**：本地数据缓存、离线模式

---

## 核心概念

### 网络请求生命周期

```
用户发起请求 → onBeforeRequest → onBeforeSendHeaders → onSendHeaders →
网络传输 → onHeadersReceived → onResponseStarted → onCompleted/onErrorOccurred
```

### 拦截器执行顺序

1. **onBeforeRequest**：请求发送前，可以取消或重定向
2. **onBeforeSendHeaders**：请求头发送前，可以修改请求头
3. **onSendHeaders**：请求头发送时，仅用于监控
4. **onHeadersReceived**：响应头接收时，可以修改响应头
5. **onResponseStarted**：响应开始时，用于监控
6. **onBeforeRedirect**：重定向前，用于监控
7. **onCompleted**：请求完成时，用于监控
8. **onErrorOccurred**：请求出错时，用于错误处理

### 回调函数机制

每个拦截器都使用回调函数模式：

```javascript
session.webRequest.onBeforeRequest((details, callback) => {
  // 处理逻辑
  callback(result) // 必须调用回调函数
})
```

---

## 拦截器类型详解

### 1. onBeforeRequest - 请求拦截

这是最常用的拦截器，在请求发送前执行。

```javascript
session.webRequest.onBeforeRequest((details, callback) => {
  console.log("拦截请求:", details.url)

  // 取消请求
  if (details.url.includes("blocked.com")) {
    callback({ cancel: true })
    return
  }

  // 重定向请求
  if (details.url.includes("old-api.com")) {
    callback({
      redirectURL: "https://new-api.com",
    })
    return
  }

  // 修改请求体
  if (details.url.includes("modify-data.com")) {
    callback({
      requestBody: {
        raw: [
          {
            bytes: Buffer.from(
              JSON.stringify({
                modified: true,
                timestamp: Date.now(),
              })
            ),
          },
        ],
      },
    })
    return
  }

  // 继续正常请求
  callback({})
})
```

**details 对象包含的信息：**

- `url`: 请求的 URL
- `method`: HTTP 方法 (GET, POST 等)
- `resourceType`: 资源类型 (main_frame, sub_frame, stylesheet, script, image, font, object, xhr, ping, csp_report, media, websocket, other)
- `webContentsId`: 发起请求的 webContents ID
- `frameId`: 发起请求的 frame ID
- `requestBody`: 请求体信息

### 2. onBeforeSendHeaders - 请求头拦截

在请求头发送前拦截，可以修改请求头。

```javascript
session.webRequest.onBeforeSendHeaders((details, callback) => {
  console.log("修改请求头:", details.url)

  // 添加自定义请求头
  details.requestHeaders["X-Custom-Header"] = "Electron-App"
  details.requestHeaders["Authorization"] = "Bearer your-token"
  details.requestHeaders["User-Agent"] = "Electron-App/1.0"

  // 删除特定请求头
  delete details.requestHeaders["Referer"]

  callback({ requestHeaders: details.requestHeaders })
})
```

**注意事项：**

- 某些请求头（如 `Host`）可能无法修改
- 修改 `User-Agent` 可能影响某些网站的功能
- 添加 `Authorization` 头时要注意安全

### 3. onHeadersReceived - 响应头拦截

在接收响应头时拦截，可以修改响应头。

```javascript
session.webRequest.onHeadersReceived((details, callback) => {
  console.log("修改响应头:", details.url)

  // 添加 CORS 头
  details.responseHeaders["Access-Control-Allow-Origin"] = "*"
  details.responseHeaders["Access-Control-Allow-Methods"] =
    "GET, POST, PUT, DELETE, OPTIONS"
  details.responseHeaders["Access-Control-Allow-Headers"] =
    "Content-Type, Authorization"

  // 添加自定义响应头
  details.responseHeaders["X-Intercepted"] = "true"
  details.responseHeaders["X-Response-Time"] = Date.now().toString()

  callback({ responseHeaders: details.responseHeaders })
})
```

### 4. onCompleted - 请求完成拦截

在请求完成时拦截，用于监控和统计。

```javascript
session.webRequest.onCompleted((details) => {
  console.log("请求完成:", {
    url: details.url,
    statusCode: details.statusCode,
    statusLine: details.statusLine,
    responseHeaders: details.responseHeaders,
    fromCache: details.fromCache,
    responseTime: Date.now(),
  })

  // 记录请求统计
  recordRequestStats(details)

  // 检查响应状态
  if (details.statusCode >= 400) {
    handleErrorResponse(details)
  }
})
```

### 5. onErrorOccurred - 错误拦截

在请求出错时拦截，用于错误处理。

```javascript
session.webRequest.onErrorOccurred((details) => {
  console.error("请求错误:", {
    url: details.url,
    error: details.error,
    fromCache: details.fromCache,
    resourceType: details.resourceType,
  })

  // 错误分类处理
  switch (details.error) {
    case "net::ERR_CONNECTION_REFUSED":
      handleConnectionError(details)
      break
    case "net::ERR_NAME_NOT_RESOLVED":
      handleDNSError(details)
      break
    case "net::ERR_TIMED_OUT":
      handleTimeoutError(details)
      break
    default:
      handleGenericError(details)
  }
})
```

---

## 实际应用场景

### 场景一：本地开发 API 代理

```javascript
// 将远程 API 请求重定向到本地文件
session.webRequest.onBeforeRequest((details, callback) => {
  // 用户 API 代理
  if (details.url.includes("api.example.com/users")) {
    callback({
      redirectURL: `file://${path.join(__dirname, "mock/users.json")}`,
    })
    return
  }

  // 产品 API 代理
  if (details.url.includes("api.example.com/products")) {
    callback({
      redirectURL: `file://${path.join(__dirname, "mock/products.json")}`,
    })
    return
  }

  // 认证 API 代理
  if (details.url.includes("api.example.com/auth")) {
    callback({
      redirectURL: `file://${path.join(__dirname, "mock/auth.json")}`,
    })
    return
  }

  callback({})
})
```

### 场景二：请求监控和调试

```javascript
// 监控所有网络请求
const requestLog = []

session.webRequest.onCompleted((details) => {
  const logEntry = {
    timestamp: new Date().toISOString(),
    url: details.url,
    method: details.method,
    statusCode: details.statusCode,
    responseTime: Date.now(),
    resourceType: details.resourceType,
  }

  requestLog.push(logEntry)

  // 限制日志大小
  if (requestLog.length > 1000) {
    requestLog.shift()
  }

  // 实时显示请求信息
  console.log(
    `[${logEntry.timestamp}] ${details.method} ${details.url} - ${details.statusCode}`
  )
})

// 获取请求统计
function getRequestStats() {
  const stats = {
    total: requestLog.length,
    byStatus: {},
    byType: {},
    averageResponseTime: 0,
  }

  requestLog.forEach((log) => {
    // 按状态码统计
    stats.byStatus[log.statusCode] = (stats.byStatus[log.statusCode] || 0) + 1

    // 按资源类型统计
    stats.byType[log.resourceType] = (stats.byType[log.resourceType] || 0) + 1
  })

  return stats
}
```

### 场景三：安全测试和错误模拟

```javascript
// 模拟网络错误进行测试
session.webRequest.onBeforeRequest((details, callback) => {
  // 模拟连接失败
  if (details.url.includes("test-connection-error.com")) {
    callback({ cancel: true })
    return
  }

  // 模拟 DNS 解析失败
  if (details.url.includes("test-dns-error.com")) {
    callback({ cancel: true })
    return
  }

  // 模拟超时
  if (details.url.includes("test-timeout.com")) {
    // 延迟响应模拟超时
    setTimeout(() => {
      callback({ cancel: true })
    }, 5000)
    return
  }

  callback({})
})

// 模拟网络延迟
session.webRequest.onBeforeRequest((details, callback) => {
  if (details.url.includes("test-delay.com")) {
    // 添加随机延迟
    const delay = Math.random() * 3000 + 1000 // 1-4秒
    setTimeout(() => {
      callback({})
    }, delay)
    return
  }

  callback({})
})
```

### 场景四：离线模式支持

```javascript
// 离线模式拦截器
let isOfflineMode = false

session.webRequest.onBeforeRequest((details, callback) => {
  if (isOfflineMode) {
    // 检查是否有本地缓存
    const cachedResponse = getCachedResponse(details.url)
    if (cachedResponse) {
      callback({
        redirectURL: `file://${cachedResponse.path}`,
      })
      return
    }

    // 对于 API 请求，返回离线数据
    if (details.url.includes("api.example.com")) {
      callback({
        redirectURL: `file://${path.join(__dirname, "offline/default.json")}`,
      })
      return
    }

    // 其他请求取消
    callback({ cancel: true })
    return
  }

  callback({})
})

// 切换离线模式
function toggleOfflineMode() {
  isOfflineMode = !isOfflineMode
  console.log(`离线模式: ${isOfflineMode ? "开启" : "关闭"}`)
}
```

---

## 技术实现

### 1. 基础拦截器类

```javascript
class NetworkInterceptor {
  constructor() {
    this.interceptors = new Map()
    this.isEnabled = false
    this.stats = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      interceptedRequests: 0,
    }
  }

  // 启用拦截器
  enable() {
    if (this.isEnabled) return

    console.log("启用网络拦截器...")
    this.isEnabled = true

    this.setupInterceptors(session.defaultSession)
  }

  // 禁用拦截器
  disable() {
    if (!this.isEnabled) return

    console.log("禁用网络拦截器...")
    this.isEnabled = false

    // 清理所有拦截器
    this.clearAllInterceptors()
  }

  // 设置拦截器
  setupInterceptors(sessionInstance) {
    // 请求拦截
    sessionInstance.webRequest.onBeforeRequest((details, callback) => {
      this.stats.totalRequests++

      // 执行自定义拦截器
      const interceptor = this.interceptors.get("beforeRequest")
      if (interceptor && typeof interceptor === "function") {
        const result = interceptor(details)
        if (result) {
          this.stats.interceptedRequests++
          callback(result)
          return
        }
      }

      callback({})
    })

    // 请求头拦截
    sessionInstance.webRequest.onBeforeSendHeaders((details, callback) => {
      const interceptor = this.interceptors.get("beforeSendHeaders")
      if (interceptor && typeof interceptor === "function") {
        const result = interceptor(details)
        if (result) {
          callback(result)
          return
        }
      }

      callback({ requestHeaders: details.requestHeaders })
    })

    // 响应头拦截
    sessionInstance.webRequest.onHeadersReceived((details, callback) => {
      const interceptor = this.interceptors.get("headersReceived")
      if (interceptor && typeof interceptor === "function") {
        const result = interceptor(details)
        if (result) {
          callback(result)
          return
        }
      }

      callback({ responseHeaders: details.responseHeaders })
    })

    // 请求完成拦截
    sessionInstance.webRequest.onCompleted((details) => {
      this.stats.successfulRequests++

      const interceptor = this.interceptors.get("completed")
      if (interceptor && typeof interceptor === "function") {
        interceptor(details)
      }
    })

    // 错误拦截
    sessionInstance.webRequest.onErrorOccurred((details) => {
      this.stats.failedRequests++

      const interceptor = this.interceptors.get("errorOccurred")
      if (interceptor && typeof interceptor === "function") {
        interceptor(details)
      }
    })
  }

  // 清理所有拦截器
  clearAllInterceptors() {
    session.defaultSession.webRequest.onBeforeRequest(null)
    session.defaultSession.webRequest.onBeforeSendHeaders(null)
    session.defaultSession.webRequest.onHeadersReceived(null)
    session.defaultSession.webRequest.onCompleted(null)
    session.defaultSession.webRequest.onErrorOccurred(null)
  }

  // 添加自定义拦截器
  addInterceptor(type, handler) {
    this.interceptors.set(type, handler)
    console.log(`添加拦截器: ${type}`)
  }

  // 移除拦截器
  removeInterceptor(type) {
    this.interceptors.delete(type)
    console.log(`移除拦截器: ${type}`)
  }

  // 获取状态
  getStatus() {
    return {
      enabled: this.isEnabled,
      interceptors: Array.from(this.interceptors.keys()),
      stats: this.stats,
    }
  }
}
```

### 2. 高级功能实现

```javascript
// 网络延迟模拟
simulateDelay(delayMs = 1000) {
  this.addInterceptor('beforeRequest', (details) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({})
      }, delayMs)
    })
  })
}

// 网络错误模拟
simulateError(urlPattern, errorCode = 'net::ERR_CONNECTION_REFUSED') {
  this.addInterceptor('beforeRequest', (details) => {
    if (details.url.includes(urlPattern)) {
      console.log(`模拟错误: ${details.url}`)
      return { cancel: true }
    }
    return {}
  })
}

// 请求重定向
addRedirect(fromPattern, toUrl) {
  this.addInterceptor('beforeRequest', (details) => {
    if (details.url.includes(fromPattern)) {
      console.log(`重定向: ${details.url} -> ${toUrl}`)
      return { redirectURL: toUrl }
    }
    return {}
  })
}

// 请求头修改
addHeaderModifier(urlPattern, headers) {
  this.addInterceptor('beforeSendHeaders', (details) => {
    if (details.url.includes(urlPattern)) {
      Object.assign(details.requestHeaders, headers)
      return { requestHeaders: details.requestHeaders }
    }
    return {}
  })
}
```

### 3. IPC 通信集成

```javascript
// 主进程 IPC 处理器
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

// 预加载脚本 API 暴露
contextBridge.exposeInMainWorld("electronAPI", {
  networkInterceptor: {
    enable: () => ipcRenderer.invoke("network-interceptor-enable"),
    disable: () => ipcRenderer.invoke("network-interceptor-disable"),
    getStatus: () => ipcRenderer.invoke("network-interceptor-status"),
    addInterceptor: (type, handler) =>
      ipcRenderer.invoke("network-interceptor-add", type, handler),
    simulateDelay: (delayMs) =>
      ipcRenderer.invoke("network-interceptor-simulate-delay", delayMs),
    simulateError: (urlPattern, errorCode) =>
      ipcRenderer.invoke(
        "network-interceptor-simulate-error",
        urlPattern,
        errorCode
      ),
  },
})
```

---

## 最佳实践

### 1. 性能优化

```javascript
// ❌ 错误：在拦截器中执行耗时操作
session.webRequest.onBeforeRequest((details, callback) => {
  const result = heavyOperation(details.url) // 阻塞主线程
  callback(result)
})

// ✅ 正确：快速处理，异步执行耗时操作
session.webRequest.onBeforeRequest((details, callback) => {
  // 快速处理
  callback({})

  // 异步执行耗时操作
  setImmediate(() => {
    heavyOperation(details.url)
  })
})
```

### 2. 错误处理

```javascript
// 完善的错误处理
session.webRequest.onErrorOccurred((details) => {
  console.error("网络请求错误:", {
    url: details.url,
    error: details.error,
    resourceType: details.resourceType,
    timestamp: new Date().toISOString(),
  })

  // 记录错误日志
  logError(details)

  // 重试逻辑
  if (shouldRetry(details.error)) {
    retryRequest(details.url)
  }

  // 用户通知
  notifyUser(details.error)
})

function shouldRetry(error) {
  const retryableErrors = [
    "net::ERR_CONNECTION_REFUSED",
    "net::ERR_NETWORK_CHANGED",
    "net::ERR_INTERNET_DISCONNECTED",
  ]
  return retryableErrors.includes(error)
}
```

### 3. 内存管理

```javascript
class NetworkInterceptor {
  constructor() {
    this.interceptors = new Map()
    this.requestLog = []
    this.maxLogSize = 1000
  }

  // 清理旧日志
  cleanupOldLogs() {
    if (this.requestLog.length > this.maxLogSize) {
      this.requestLog = this.requestLog.slice(-this.maxLogSize)
    }
  }

  // 禁用时清理资源
  disable() {
    this.isEnabled = false
    this.clearAllInterceptors()
    this.interceptors.clear()
    this.requestLog = []
  }
}
```

### 4. 安全考虑

```javascript
// 只拦截必要的请求
session.webRequest.onBeforeRequest((details, callback) => {
  // 白名单检查
  if (!isAllowedDomain(details.url)) {
    callback({})
    return
  }

  // 安全检查
  if (isBlockedContent(details.url)) {
    callback({ cancel: true })
    return
  }

  callback({})
})

function isAllowedDomain(url) {
  const allowedDomains = ["api.example.com", "cdn.example.com", "localhost"]

  return allowedDomains.some((domain) => url.includes(domain))
}

function isBlockedContent(url) {
  const blockedPatterns = ["malware.com", "phishing.com", "ads.tracking.com"]

  return blockedPatterns.some((pattern) => url.includes(pattern))
}
```

### 5. 配置管理

```javascript
// 拦截器配置管理
class InterceptorConfig {
  constructor() {
    this.config = {
      enabled: false,
      rules: [],
      whitelist: [],
      blacklist: [],
      delay: 0,
      errorSimulation: false,
    }
  }

  // 加载配置
  loadConfig() {
    try {
      const configPath = path.join(__dirname, "interceptor-config.json")
      if (fs.existsSync(configPath)) {
        this.config = JSON.parse(fs.readFileSync(configPath, "utf8"))
      }
    } catch (error) {
      console.error("加载配置失败:", error)
    }
  }

  // 保存配置
  saveConfig() {
    try {
      const configPath = path.join(__dirname, "interceptor-config.json")
      fs.writeFileSync(configPath, JSON.stringify(this.config, null, 2))
    } catch (error) {
      console.error("保存配置失败:", error)
    }
  }

  // 应用配置
  applyConfig(interceptor) {
    if (this.config.enabled) {
      interceptor.enable()
    }

    // 应用规则
    this.config.rules.forEach((rule) => {
      switch (rule.type) {
        case "redirect":
          interceptor.addRedirect(rule.pattern, rule.target)
          break
        case "header":
          interceptor.addHeaderModifier(rule.pattern, rule.headers)
          break
        case "delay":
          interceptor.simulateDelay(rule.delay)
          break
        case "error":
          interceptor.simulateError(rule.pattern, rule.error)
          break
      }
    })
  }
}
```

---

## 常见问题与解决方案

### 1. 拦截器不生效

**问题描述：** 设置了拦截器但没有看到效果

**可能原因：**

- 拦截器没有正确启用
- URL 匹配规则不正确
- 回调函数没有正确调用

**解决方案：**

```javascript
// 检查拦截器状态
console.log("拦截器状态:", networkInterceptor.getStatus())

// 添加调试日志
session.webRequest.onBeforeRequest((details, callback) => {
  console.log("拦截请求:", details.url)
  // 确保调用回调函数
  callback({})
})

// 验证 URL 匹配
if (details.url.includes("api.example.com")) {
  console.log("匹配成功:", details.url)
  callback({ redirectURL: "new-url" })
  return
}
```

### 2. 性能问题

**问题描述：** 拦截器导致应用变慢

**可能原因：**

- 拦截器中执行了耗时操作
- 拦截器数量过多
- 没有及时清理拦截器

**解决方案：**

```javascript
// 优化拦截器性能
session.webRequest.onBeforeRequest((details, callback) => {
  // 快速检查
  if (!shouldIntercept(details.url)) {
    callback({})
    return
  }

  // 异步处理耗时操作
  callback({})

  setImmediate(() => {
    processRequestAsync(details)
  })
})

// 定期清理拦截器
setInterval(() => {
  cleanupUnusedInterceptors()
}, 60000) // 每分钟清理一次
```

### 3. 内存泄漏

**问题描述：** 长时间运行后内存占用过高

**可能原因：**

- 拦截器没有正确清理
- 闭包引用导致内存无法释放
- 日志数据过多

**解决方案：**

```javascript
// 正确清理拦截器
disable() {
  this.isEnabled = false

  // 清理所有拦截器
  session.defaultSession.webRequest.onBeforeRequest(null)
  session.defaultSession.webRequest.onBeforeSendHeaders(null)
  session.defaultSession.webRequest.onHeadersReceived(null)
  session.defaultSession.webRequest.onCompleted(null)
  session.defaultSession.webRequest.onErrorOccurred(null)

  // 清理内部数据
  this.interceptors.clear()
  this.requestLog = []
}

// 限制日志大小
addLogEntry(entry) {
  this.requestLog.push(entry)

  if (this.requestLog.length > 1000) {
    this.requestLog = this.requestLog.slice(-500)
  }
}
```

### 4. 跨域问题

**问题描述：** 拦截器修改了请求但遇到跨域问题

**解决方案：**

```javascript
// 添加 CORS 头
session.webRequest.onHeadersReceived((details, callback) => {
  details.responseHeaders["Access-Control-Allow-Origin"] = "*"
  details.responseHeaders["Access-Control-Allow-Methods"] =
    "GET, POST, PUT, DELETE, OPTIONS"
  details.responseHeaders["Access-Control-Allow-Headers"] =
    "Content-Type, Authorization"

  callback({ responseHeaders: details.responseHeaders })
})
```

---

## 高级功能

### 1. 动态拦截器

```javascript
// 动态添加和移除拦截器
class DynamicInterceptor {
  constructor() {
    this.interceptors = new Map()
    this.rules = []
  }

  // 添加动态规则
  addRule(rule) {
    this.rules.push(rule)
    this.applyRules()
  }

  // 移除规则
  removeRule(ruleId) {
    this.rules = this.rules.filter((rule) => rule.id !== ruleId)
    this.applyRules()
  }

  // 应用规则
  applyRules() {
    // 清理现有拦截器
    this.clearInterceptors()

    // 重新应用规则
    this.rules.forEach((rule) => {
      this.applyRule(rule)
    })
  }

  // 应用单个规则
  applyRule(rule) {
    switch (rule.type) {
      case "redirect":
        this.addRedirect(rule.pattern, rule.target)
        break
      case "header":
        this.addHeaderModifier(rule.pattern, rule.headers)
        break
      case "delay":
        this.addDelay(rule.pattern, rule.delay)
        break
    }
  }
}
```

### 2. 请求链式处理

```javascript
// 链式拦截器处理
class ChainInterceptor {
  constructor() {
    this.chains = new Map()
  }

  // 添加处理链
  addChain(name, handlers) {
    this.chains.set(name, handlers)
  }

  // 执行处理链
  executeChain(name, details) {
    const chain = this.chains.get(name)
    if (!chain) return details

    let result = details
    for (const handler of chain) {
      result = handler(result)
      if (!result) break
    }

    return result
  }

  // 应用链式处理
  applyChain(name, urlPattern) {
    this.addInterceptor("beforeRequest", (details) => {
      if (details.url.includes(urlPattern)) {
        return this.executeChain(name, details)
      }
      return {}
    })
  }
}
```

### 3. 智能缓存

```javascript
// 智能缓存拦截器
class SmartCache {
  constructor() {
    this.cache = new Map()
    this.maxAge = 5 * 60 * 1000 // 5分钟
  }

  // 检查缓存
  checkCache(url) {
    const cached = this.cache.get(url)
    if (cached && Date.now() - cached.timestamp < this.maxAge) {
      return cached.data
    }
    return null
  }

  // 设置缓存
  setCache(url, data) {
    this.cache.set(url, {
      data,
      timestamp: Date.now(),
    })
  }

  // 缓存拦截器
  addCacheInterceptor(urlPattern) {
    this.addInterceptor("beforeRequest", (details) => {
      if (details.url.includes(urlPattern)) {
        const cached = this.checkCache(details.url)
        if (cached) {
          return {
            redirectURL: `data:application/json;base64,${btoa(
              JSON.stringify(cached)
            )}`,
          }
        }
      }
      return {}
    })

    this.addInterceptor("completed", (details) => {
      if (details.url.includes(urlPattern) && details.statusCode === 200) {
        // 缓存成功响应
        this.setCache(details.url, details.responseHeaders)
      }
    })
  }
}
```

---

## 安全考虑

### 1. 输入验证

```javascript
// 验证 URL 输入
function validateUrl(url) {
  try {
    const urlObj = new URL(url)
    return urlObj.protocol === "http:" || urlObj.protocol === "https:"
  } catch {
    return false
  }
}

// 验证重定向 URL
function validateRedirectUrl(url) {
  if (!validateUrl(url)) {
    throw new Error("无效的重定向 URL")
  }

  // 检查是否重定向到本地文件
  if (url.startsWith("file://")) {
    // 验证文件路径安全性
    const filePath = url.replace("file://", "")
    if (!isSafeFilePath(filePath)) {
      throw new Error("不安全的文件路径")
    }
  }
}
```

### 2. 权限控制

```javascript
// 权限控制拦截器
class PermissionInterceptor {
  constructor() {
    this.permissions = new Map()
  }

  // 设置权限
  setPermission(domain, permissions) {
    this.permissions.set(domain, permissions)
  }

  // 检查权限
  checkPermission(url, action) {
    const domain = new URL(url).hostname
    const domainPermissions = this.permissions.get(domain)

    if (!domainPermissions) {
      return false
    }

    return domainPermissions.includes(action)
  }

  // 应用权限控制
  applyPermissionControl() {
    this.addInterceptor("beforeRequest", (details) => {
      if (!this.checkPermission(details.url, "read")) {
        return { cancel: true }
      }
      return {}
    })
  }
}
```

### 3. 数据保护

```javascript
// 敏感数据过滤
class DataProtectionInterceptor {
  constructor() {
    this.sensitivePatterns = [/password/i, /token/i, /secret/i, /key/i]
  }

  // 过滤敏感数据
  filterSensitiveData(data) {
    let filtered = JSON.stringify(data)

    this.sensitivePatterns.forEach((pattern) => {
      filtered = filtered.replace(pattern, "[REDACTED]")
    })

    return JSON.parse(filtered)
  }

  // 应用数据保护
  applyDataProtection() {
    this.addInterceptor("completed", (details) => {
      // 过滤日志中的敏感数据
      const filteredDetails = this.filterSensitiveData(details)
      console.log("请求完成:", filteredDetails)
    })
  }
}
```

---

## 总结

Electron 网络拦截是一个功能强大且灵活的特性，为开发者提供了对网络请求的完全控制能力。通过合理使用网络拦截，可以实现：

### 主要优势

1. **开发效率提升**：本地 API 代理、请求监控、调试工具
2. **测试能力增强**：网络条件模拟、错误测试、性能测试
3. **用户体验改善**：离线模式、缓存优化、错误处理
4. **安全性增强**：请求过滤、数据保护、权限控制

### 关键要点

1. **性能优先**：避免在拦截器中执行耗时操作
2. **错误处理**：完善的错误处理和日志记录
3. **内存管理**：及时清理拦截器和相关资源
4. **安全考虑**：输入验证、权限控制、数据保护
5. **配置管理**：灵活的配置系统和规则管理

### 最佳实践

1. **渐进式开发**：从简单拦截器开始，逐步添加复杂功能
2. **模块化设计**：将拦截器功能模块化，便于维护和扩展
3. **测试驱动**：为拦截器编写完整的测试用例
4. **文档完善**：详细记录拦截器的配置和使用方法
5. **监控告警**：实时监控拦截器性能和错误情况

通过深入理解 Electron 网络拦截的原理和实践，开发者可以构建出更加强大、安全和用户友好的桌面应用。网络拦截不仅是一个技术特性，更是提升应用质量和用户体验的重要工具。
