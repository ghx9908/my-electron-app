<template>
  <div class="container">
    <h1>🍽️ Electron 菜单示例</h1>

    <!-- 窗口菜单 -->
    <div class="menu-section">
      <h2>📋 窗口菜单 (Application Menu)</h2>
      <p>这是应用的主菜单，位于窗口顶部。包含文件、编辑、视图、窗口、帮助等标准菜单项。</p>

      <div class="demo-area">
        <h3>操作演示</h3>
        <p>请尝试使用菜单栏中的各种功能：</p>
        <ul>
          <li>文件 → 新建 (Ctrl+N)</li>
          <li>文件 → 打开 (Ctrl+O)</li>
          <li>视图 → 切换开发者工具</li>
          <li>窗口 → 显示托盘菜单</li>
        </ul>
      </div>
    </div>

    <!-- 上下文菜单 -->
    <div class="menu-section">
      <h2>🖱️ 上下文菜单 (Context Menu)</h2>
      <p>右键点击时显示的上下文菜单，提供与当前内容相关的操作。</p>

      <div class="demo-area">
        <h3>右键菜单演示</h3>
        <p>在下面的区域右键点击，查看上下文菜单：</p>
        <div 
          id="context-menu-area"
          class="context-menu-area"
          @contextmenu="handleContextMenu"
        >
          <p>🖱️ 右键点击这里查看上下文菜单</p>
          <p>这个区域支持复制、粘贴等操作</p>
        </div>
      </div>
    </div>

    <!-- 托盘菜单 -->
    <div class="menu-section">
      <h2>📌 托盘菜单 (Tray Menu)</h2>
      <p>系统托盘区域的菜单，即使窗口最小化也能访问。</p>

      <div class="demo-area">
        <h3>托盘操作演示</h3>
        <p>点击托盘图标或使用托盘菜单：</p>
        <button @click="showTrayInfo">显示托盘信息</button>
        <button @click="hideWindow">隐藏窗口</button>
        <button @click="showWindow">显示窗口</button>
      </div>
    </div>

    <!-- 子窗口管理 -->
    <div class="menu-section">
      <h2>🪟 子窗口管理 (Child Windows)</h2>
      <p>主窗口可以创建和管理多个子窗口，每个子窗口都是独立的BrowserWindow实例。</p>

      <div class="demo-area">
        <h3>子窗口操作演示</h3>
        <p>点击按钮或使用菜单创建不同类型的子窗口：</p>
        <button @click="createChildWindow('default')">新建子窗口</button>
        <button @click="createChildWindow('settings')">设置窗口</button>
        <button @click="createChildWindow('help')">帮助窗口</button>
        <button @click="createChildWindow('about')">关于窗口</button>
        <button @click="closeAllChildWindows">关闭所有子窗口</button>
      </div>
    </div>

    <!-- 窗口间通信 -->
    <div class="menu-section">
      <h2>📡 窗口间通信 (Window Communication)</h2>
      <p>主窗口与子窗口之间可以通过多种方式进行通信。</p>

      <div class="demo-area">
        <h3>通信功能演示</h3>
        <p>测试不同的通信方式：</p>
        <div class="input-group">
          <input 
            v-model="messageInput" 
            @keyup.enter="sendToChildWindow"
            placeholder="输入要发送到子窗口的消息"
            class="message-input"
          />
          <button @click="sendToChildWindow">发送到子窗口</button>
        </div>
        <button @click="broadcastMessage">广播消息</button>
        <button @click="getWindowInfo">获取窗口信息</button>
        <button @click="sendToSpecificChild">发送到指定子窗口</button>
      </div>
    </div>

    <!-- Dock 菜单 -->
    <div class="menu-section">
      <h2>🚀 Dock 菜单 (Dock Menu) <span class="mac-only">Mac 特有</span></h2>
      <p>在 Mac 平台上，右键点击 Dock 中的应用图标时显示的菜单。</p>

      <div class="demo-area">
        <h3>Dock 菜单演示</h3>
        <p>在 Mac 上，右键点击 Dock 中的应用图标查看菜单：</p>
        <ul>
          <li>新建窗口</li>
          <li>快速操作 1</li>
          <li>快速操作 2</li>
        </ul>
      </div>
    </div>

    <!-- 操作日志 -->
    <div class="menu-section">
      <h2>📝 操作日志</h2>
      <div class="log-area" ref="logArea">
        <div 
          v-for="(log, index) in logs" 
          :key="index" 
          :class="['log-entry', `log-${log.type}`]"
        >
          [{{ log.timestamp }}] {{ log.message }}
        </div>
      </div>
    </div>

    <!-- 平台信息 -->
    <div class="platform-info">
      <h3>平台特性</h3>
      <ul class="feature-list">
        <li>✅ 窗口菜单 - 所有平台</li>
        <li>✅ 上下文菜单 - 所有平台</li>
        <li>✅ 托盘菜单 - 所有平台</li>
        <li class="mac-only">🍎 Dock 菜单 - 仅 Mac 平台</li>
      </ul>
    </div>

    <!-- 通知组件 -->
    <div 
      v-if="notification.show" 
      class="notification"
      :style="notification.style"
    >
      <div class="notification-title">{{ notification.title }}</div>
      <div class="notification-message">{{ notification.message }}</div>
    </div>

    <!-- 网络拦截器管理 -->
    <div class="section">
      <h3>🌐 网络拦截器管理</h3>
      <div class="controls">
        <button @click="enableNetworkInterceptor" :disabled="networkStatus.enabled">
          启用拦截器
        </button>
        <button @click="disableNetworkInterceptor" :disabled="!networkStatus.enabled">
          禁用拦截器
        </button>
        <button @click="clearNetworkInterceptors">
          清空拦截器
        </button>
      </div>
      
      <div class="status">
        <p>状态: {{ networkStatus.enabled ? '已启用' : '已禁用' }}</p>
        <p>拦截器数量: {{ networkStatus.interceptors.length }}</p>
      </div>
    </div>

    <!-- 网络请求测试 -->
    <div class="section">
      <h3>🧪 网络请求测试</h3>
      <div class="controls">
        <button @click="testNormalRequest">普通请求</button>
        <button @click="testInterceptedRequest">被拦截请求</button>
        <button @click="testErrorRequest">错误请求</button>
        <button @click="testDelayRequest">延迟请求</button>
      </div>
      
      <div class="input-group">
        <input 
          v-model="testUrl" 
          placeholder="输入测试 URL" 
          class="message-input"
        />
        <button @click="testCustomRequest">测试自定义 URL</button>
      </div>
      
      <div class="response-area">
        <h4>响应结果:</h4>
        <pre>{{ networkResponse }}</pre>
      </div>
    </div>

    <!-- 拦截器配置 -->
    <div class="section">
      <h3>⚙️ 拦截器配置</h3>
      <div class="controls">
        <button @click="addCustomInterceptor">添加自定义拦截器</button>
        <button @click="simulateNetworkDelay">模拟网络延迟</button>
        <button @click="simulateNetworkError">模拟网络错误</button>
      </div>
      
      <div class="input-group">
        <input 
          v-model="customInterceptorType" 
          placeholder="拦截器类型 (beforeRequest, beforeSendHeaders, etc.)" 
          class="message-input"
        />
        <button @click="addTypedInterceptor">添加指定类型拦截器</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, nextTick } from 'vue'

export default {
  name: 'App',
  setup() {
    const logs = ref([])
    const logArea = ref(null)
    const notification = ref({
      show: false,
      title: '',
      message: '',
      style: {}
    })
    const messageInput = ref('')
    const windowInfo = ref(null)

    // 日志功能
    const addLog = (message, type = "info") => {
      const timestamp = new Date().toLocaleTimeString()
      logs.value.push({ message, type, timestamp })
      
      nextTick(() => {
        if (logArea.value) {
          logArea.value.scrollTop = logArea.value.scrollHeight
        }
      })
    }

    // 显示通知
    const showNotification = (title, message) => {
      notification.value = {
        show: true,
        title,
        message,
        style: {
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: 'linear-gradient(45deg, #2ecc71, #27ae60)',
          color: 'white',
          padding: '15px 20px',
          borderRadius: '8px',
          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
          zIndex: '1000',
          maxWidth: '300px',
          animation: 'slideIn 0.3s ease-out'
        }
      }

      // 3秒后自动移除
      setTimeout(() => {
        notification.value.style.animation = 'slideOut 0.3s ease-in'
        setTimeout(() => {
          notification.value.show = false
        }, 300)
      }, 3000)
    }

    // 设置上下文菜单
    const handleContextMenu = (e) => {
      e.preventDefault()
      if (window.electronAPI?.menu?.showContextMenu) {
        window.electronAPI.menu.showContextMenu()
        addLog("显示上下文菜单", "info")
      }
    }

    // 托盘相关函数
    const showTrayInfo = () => {
      addLog("显示托盘信息", "info")
      showNotification("托盘信息", "托盘图标位于系统托盘区域，右键点击可查看菜单")
    }

    const hideWindow = () => {
      addLog("隐藏窗口", "warning")
      if (window.electronAPI?.window?.hide) {
        window.electronAPI.window.hide()
        showNotification("窗口操作", "窗口已隐藏，点击托盘图标可重新显示")
      }
    }

    const showWindow = () => {
      addLog("显示窗口", "info")
      if (window.electronAPI?.window?.show) {
        window.electronAPI.window.show()
        showNotification("窗口操作", "窗口已显示")
      }
    }

    // 子窗口相关函数
    const createChildWindow = (type) => {
      if (window.electronAPI?.window?.createChildWindow) {
        window.electronAPI.window.createChildWindow(type)
        addLog(`创建子窗口: ${type}`, "success")
        showNotification("子窗口", `已创建${type}窗口`)
      } else {
        addLog("子窗口功能不可用", "error")
      }
    }

    const closeAllChildWindows = () => {
      if (window.electronAPI?.window?.closeAllChildWindows) {
        window.electronAPI.window.closeAllChildWindows()
        addLog("关闭所有子窗口", "warning")
        showNotification("子窗口", "已关闭所有子窗口")
      } else {
        addLog("子窗口功能不可用", "error")
      }
    }

    // 窗口间通信相关函数
    const sendToChildWindow = async () => {
      if (!messageInput.value.trim()) {
        addLog("请输入要发送的消息", "warning")
        return
      }
      
      if (window.electronAPI?.window?.sendToChildWindow) {
        try {
          const result = await window.electronAPI.window.sendToChildWindow(0, messageInput.value)
          if (result.success) {
            addLog(`发送消息到子窗口: ${messageInput.value}`, "success")
            showNotification("通信", "消息已发送到子窗口")
            messageInput.value = ''
          } else {
            addLog(`发送失败: ${result.error}`, "error")
          }
        } catch (error) {
          addLog(`发送失败: ${error.message}`, "error")
        }
      } else {
        addLog("通信功能不可用", "error")
      }
    }

    const broadcastMessage = async () => {
      if (window.electronAPI?.window?.broadcastMessage) {
        try {
          const result = await window.electronAPI.window.broadcastMessage("来自主窗口的广播消息")
          addLog(`广播消息成功，发送到 ${result.count} 个窗口`, "success")
          showNotification("广播", `消息已发送到 ${result.count} 个窗口`)
        } catch (error) {
          addLog(`广播失败: ${error.message}`, "error")
        }
      } else {
        addLog("广播功能不可用", "error")
      }
    }

    const getWindowInfo = async () => {
      if (window.electronAPI?.window?.getWindowInfo) {
        try {
          const info = await window.electronAPI.window.getWindowInfo()
          windowInfo.value = info
          addLog("获取窗口信息成功", "success")
          showNotification("窗口信息", `主窗口: ${info.mainWindow.title}, 子窗口: ${info.childWindows.length} 个`)
        } catch (error) {
          addLog(`获取窗口信息失败: ${error.message}`, "error")
        }
      } else {
        addLog("窗口信息功能不可用", "error")
      }
    }

    const sendToSpecificChild = async () => {
      if (window.electronAPI?.window?.sendToChildWindow) {
        try {
          const result = await window.electronAPI.window.sendToChildWindow(0, "发送到指定子窗口的消息")
          if (result.success) {
            addLog("发送消息到指定子窗口成功", "success")
            showNotification("通信", "消息已发送到指定子窗口")
          } else {
            addLog(`发送失败: ${result.error}`, "error")
          }
        } catch (error) {
          addLog(`发送失败: ${error.message}`, "error")
        }
      } else {
        addLog("通信功能不可用", "error")
      }
    }

    // 设置菜单监听器
    const setupMenuListeners = () => {
      if (!window.electronAPI?.menu) return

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
          case "new-child-window":
            addLog("菜单操作: 新建子窗口", "success")
            showNotification("子窗口", "已创建新子窗口")
            break
          case "open-settings":
            addLog("菜单操作: 打开设置窗口", "success")
            showNotification("设置窗口", "已打开设置窗口")
            break
          case "open-help":
            showNotification("帮助窗口", "已打开帮助窗口")
            addLog("菜单操作: 打开帮助窗口", "success")
           
            break
          case "open-about":
            addLog("菜单操作: 打开关于窗口", "success")
            showNotification("关于窗口", "已打开关于窗口")
            break
          case "close-all-child-windows":
            addLog("菜单操作: 关闭所有子窗口", "warning")
            showNotification("子窗口", "已关闭所有子窗口")
            break
          default:
            addLog(`菜单操作: ${action}`, "info")
            showNotification("菜单操作", `未处理的操作: ${action}`)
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

    // 键盘快捷键演示
    const handleKeydown = (e) => {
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
    }

    // 平台检测
    const detectPlatform = () => {
      const platform = navigator.platform.toLowerCase()
      if (platform.includes("mac")) {
        addLog("检测到 Mac 平台，支持 Dock 菜单", "info")
      } else if (platform.includes("win")) {
        addLog("检测到 Windows 平台", "info")
      } else if (platform.includes("linux")) {
        addLog("检测到 Linux 平台", "info")
      }
    }

    // 网络拦截器相关
    const networkStatus = ref({ enabled: false, interceptors: [] })
    const networkResponse = ref('')
    const testUrl = ref('https://httpbin.org/get')
    const customInterceptorType = ref('beforeRequest')

    // 网络拦截器方法
    const enableNetworkInterceptor = async () => {
      try {
        const status = await window.electronAPI.networkInterceptor.enable()
        networkStatus.value = status
        addLog('网络拦截器已启用')
      } catch (error) {
        addLog(`启用网络拦截器失败: ${error.message}`)
      }
    }

    const disableNetworkInterceptor = async () => {
      try {
        const status = await window.electronAPI.networkInterceptor.disable()
        networkStatus.value = status
        addLog('网络拦截器已禁用')
      } catch (error) {
        addLog(`禁用网络拦截器失败: ${error.message}`)
      }
    }

    const clearNetworkInterceptors = async () => {
      try {
        const status = await window.electronAPI.networkInterceptor.clearInterceptors()
        networkStatus.value = status
        addLog('已清空所有拦截器')
      } catch (error) {
        addLog(`清空拦截器失败: ${error.message}`)
      }
    }

    // 网络请求测试方法
    const testNormalRequest = async () => {
      try {
        const response = await fetch('https://httpbin.org/get')
        const data = await response.json()
        networkResponse.value = JSON.stringify(data, null, 2)
        addLog('普通请求测试完成')
      } catch (error) {
        networkResponse.value = `错误: ${error.message}`
        addLog(`普通请求测试失败: ${error.message}`)
      }
    }

    const testInterceptedRequest = async () => {
      try {
        const response = await fetch('https://api.example.com/users')
        const data = await response.json()
        networkResponse.value = JSON.stringify(data, null, 2)
        addLog('被拦截请求测试完成')
      } catch (error) {
        networkResponse.value = `错误: ${error.message}`
        addLog(`被拦截请求测试失败: ${error.message}`)
      }
    }

    const testErrorRequest = async () => {
      try {
        const response = await fetch('https://error.example.com/api')
        const data = await response.json()
        networkResponse.value = JSON.stringify(data, null, 2)
        addLog('错误请求测试完成')
      } catch (error) {
        networkResponse.value = `错误: ${error.message}`
        addLog(`错误请求测试失败: ${error.message}`)
      }
    }

    const testDelayRequest = async () => {
      try {
        const startTime = Date.now()
        const response = await fetch('https://httpbin.org/delay/2')
        const data = await response.json()
        const endTime = Date.now()
        networkResponse.value = JSON.stringify({
          ...data,
          requestTime: `${endTime - startTime}ms`
        }, null, 2)
        addLog('延迟请求测试完成')
      } catch (error) {
        networkResponse.value = `错误: ${error.message}`
        addLog(`延迟请求测试失败: ${error.message}`)
      }
    }

    const testCustomRequest = async () => {
      if (!testUrl.value) {
        addLog('请输入测试 URL')
        return
      }
      
      try {
        const response = await fetch(testUrl.value)
        const data = await response.json()
        networkResponse.value = JSON.stringify(data, null, 2)
        addLog(`自定义请求测试完成: ${testUrl.value}`)
      } catch (error) {
        networkResponse.value = `错误: ${error.message}`
        addLog(`自定义请求测试失败: ${error.message}`)
      }
    }

    // 拦截器配置方法
    const addCustomInterceptor = async () => {
      try {
        const status = await window.electronAPI.networkInterceptor.addInterceptor('beforeRequest', (details) => {
          console.log('自定义拦截器:', details.url)
          return {}
        })
        networkStatus.value = status
        addLog('已添加自定义拦截器')
      } catch (error) {
        addLog(`添加自定义拦截器失败: ${error.message}`)
      }
    }

    const simulateNetworkDelay = async () => {
      try {
        const status = await window.electronAPI.networkInterceptor.simulateDelay(2000)
        networkStatus.value = status
        addLog('已添加网络延迟模拟 (2秒)')
      } catch (error) {
        addLog(`添加网络延迟模拟失败: ${error.message}`)
      }
    }

    const simulateNetworkError = async () => {
      try {
        const status = await window.electronAPI.networkInterceptor.simulateError('error.example.com')
        networkStatus.value = status
        addLog('已添加网络错误模拟')
      } catch (error) {
        addLog(`添加网络错误模拟失败: ${error.message}`)
      }
    }

    const addTypedInterceptor = async () => {
      if (!customInterceptorType.value) {
        addLog('请输入拦截器类型')
        return
      }
      
      try {
        const status = await window.electronAPI.networkInterceptor.addInterceptor(customInterceptorType.value, (details) => {
          console.log(`${customInterceptorType.value} 拦截器:`, details.url)
          return {}
        })
        networkStatus.value = status
        addLog(`已添加 ${customInterceptorType.value} 类型拦截器`)
      } catch (error) {
        addLog(`添加指定类型拦截器失败: ${error.message}`)
      }
    }

    // 初始化网络拦截器状态
    const initNetworkInterceptor = async () => {
      try {
        const status = await window.electronAPI.networkInterceptor.getStatus()
        networkStatus.value = status
      } catch (error) {
        console.error('获取网络拦截器状态失败:', error)
      }
    }

    onMounted(() => {
      addLog("应用已启动，等待菜单操作...", "success")
      setupMenuListeners()
      detectPlatform()
      
      // 添加键盘事件监听
      document.addEventListener("keydown", handleKeydown)
      
      // 监听子窗口消息
      if (window.electronAPI?.window?.onChildWindowMessage) {
        window.electronAPI.window.onChildWindowMessage((message) => {
          addLog(`收到子窗口消息: ${message}`, "info")
          showNotification("子窗口消息", message)
        })
      }
      
      // 监听窗口消息
      if (window.electronAPI?.window?.onMessage) {
        window.electronAPI.window.onMessage((data) => {
          addLog(`收到窗口消息: ${data.message}`, "info")
          showNotification("窗口消息", data.message)
        })
      }

      // 初始化网络拦截器状态
      initNetworkInterceptor()
    })

    return {
      logs,
      logArea,
      notification,
      messageInput,
      windowInfo,
      handleContextMenu,
      showTrayInfo,
      hideWindow,
      showWindow,
      createChildWindow,
      closeAllChildWindows,
      sendToChildWindow,
      broadcastMessage,
      getWindowInfo,
      sendToSpecificChild,
      networkStatus,
      networkResponse,
      testUrl,
      customInterceptorType,
      enableNetworkInterceptor,
      disableNetworkInterceptor,
      clearNetworkInterceptors,
      testNormalRequest,
      testInterceptedRequest,
      testErrorRequest,
      testDelayRequest,
      testCustomRequest,
      addCustomInterceptor,
      simulateNetworkDelay,
      simulateNetworkError,
      addTypedInterceptor
    }
  }
}
</script> 
