const { session } = require("electron")
const path = require("path")

class NetworkInterceptor {
  constructor() {
    this.interceptors = new Map()
    this.isEnabled = false
  }

  // 启用网络拦截
  enable() {
    if (this.isEnabled) return

    console.log("启用网络拦截...")
    this.isEnabled = true

    // 设置默认会话的拦截器
    this.setupInterceptors(session.defaultSession)
  }

  // 禁用网络拦截
  disable() {
    if (!this.isEnabled) return

    console.log("禁用网络拦截...")
    this.isEnabled = false

    // 清除所有拦截器
    session.defaultSession.webRequest.onBeforeRequest(null)
    session.defaultSession.webRequest.onBeforeSendHeaders(null)
    session.defaultSession.webRequest.onSendHeaders(null)
    session.defaultSession.webRequest.onHeadersReceived(null)
    session.defaultSession.webRequest.onResponseStarted(null)
    session.defaultSession.webRequest.onBeforeRedirect(null)
    session.defaultSession.webRequest.onCompleted(null)
    session.defaultSession.webRequest.onErrorOccurred(null)
  }

  // 设置拦截器
  setupInterceptors(sessionInstance) {
    // 1. 请求拦截 - 在发送请求前拦截
    sessionInstance.webRequest.onBeforeRequest((details, callback) => {
      // console.log("🔍 拦截请求:", details.url)

      // 检查是否有自定义拦截器
      const interceptor = this.interceptors.get("beforeRequest")
      if (interceptor && typeof interceptor === "function") {
        const result = interceptor(details)
        if (result) {
          callback(result)
          return
        }
      }

      // 示例：拦截特定 URL 并返回本地文件
      if (details.url.includes("api.example.com")) {
        console.log("📁 重定向到本地文件")
        callback({
          redirectURL: `file://${path.join(
            __dirname,
            "../renderer/mock-api.json"
          )}`,
        })
        return
      }

      // 示例：拦截并修改请求体
      if (details.url.includes("post-data")) {
        console.log("📝 修改请求体")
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

      callback({})
    })

    // 2. 请求头拦截 - 在发送请求头前拦截
    sessionInstance.webRequest.onBeforeSendHeaders((details, callback) => {
      // console.log('📤 拦截请求头:', details.url)

      const interceptor = this.interceptors.get("beforeSendHeaders")
      if (interceptor && typeof interceptor === "function") {
        const result = interceptor(details)
        if (result) {
          callback(result)
          return
        }
      }

      // 示例：添加自定义请求头
      details.requestHeaders["X-Custom-Header"] = "Electron-Interceptor"
      details.requestHeaders["User-Agent"] = "Electron-App/1.0"

      callback({ requestHeaders: details.requestHeaders })
    })

    // 3. 响应头拦截 - 在接收响应头时拦截
    sessionInstance.webRequest.onHeadersReceived((details, callback) => {
      // console.log("📥 拦截响应头:", details.url)

      const interceptor = this.interceptors.get("headersReceived")
      if (interceptor && typeof interceptor === "function") {
        const result = interceptor(details)
        if (result) {
          callback(result)
          return
        }
      }

      // 示例：修改响应头
      if (details.url.includes("api.example.com")) {
        details.responseHeaders["X-Intercepted"] = "true"
        details.responseHeaders["Access-Control-Allow-Origin"] = "*"
      }

      callback({ responseHeaders: details.responseHeaders })
    })

    // 4. 响应拦截 - 在响应开始时拦截
    sessionInstance.webRequest.onResponseStarted((details) => {
      // console.log("🚀 响应开始:", details.url, "状态码:", details.statusCode)

      const interceptor = this.interceptors.get("responseStarted")
      if (interceptor && typeof interceptor === "function") {
        interceptor(details)
      }
    })

    // 5. 重定向拦截
    sessionInstance.webRequest.onBeforeRedirect((details) => {
      // console.log("🔄 重定向:", details.url, "->", details.redirectURL)

      const interceptor = this.interceptors.get("beforeRedirect")
      if (interceptor && typeof interceptor === "function") {
        interceptor(details)
      }
    })

    // 6. 请求完成拦截
    sessionInstance.webRequest.onCompleted((details) => {
      // console.log("✅ 请求完成:", details.url, "状态码:", details.statusCode)

      const interceptor = this.interceptors.get("completed")
      if (interceptor && typeof interceptor === "function") {
        interceptor(details)
      }
    })

    // 7. 错误拦截
    sessionInstance.webRequest.onErrorOccurred((details) => {
      // console.log("❌ 请求错误:", details.url, "错误:", details.error)

      const interceptor = this.interceptors.get("errorOccurred")
      if (interceptor && typeof interceptor === "function") {
        interceptor(details)
      }
    })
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

  // 清空所有拦截器
  clearInterceptors() {
    this.interceptors.clear()
    console.log("清空所有拦截器")
  }

  // 获取拦截器状态
  getStatus() {
    return {
      enabled: this.isEnabled,
      interceptors: Array.from(this.interceptors.keys()),
    }
  }

  // 模拟网络延迟
  simulateDelay(delayMs = 1000) {
    this.addInterceptor("beforeRequest", (details) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({})
        }, delayMs)
      })
    })
  }

  // 模拟网络错误
  simulateError(urlPattern, errorCode = "net::ERR_CONNECTION_REFUSED") {
    this.addInterceptor("beforeRequest", (details) => {
      if (details.url.includes(urlPattern)) {
        console.log(`模拟错误: ${details.url}`)
        return { cancel: true }
      }
      return {}
    })
  }

  // 请求统计
  getRequestStats() {
    return {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      interceptedRequests: 0,
    }
  }
}

module.exports = NetworkInterceptor
