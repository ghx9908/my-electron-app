# Electron 应用模块化架构

## 概述

本项目采用了模块化的架构设计，将主进程和预加载脚本的功能进行了清晰的分离和模块化，提高了代码的可维护性和可扩展性。

## 主进程模块化 (@main/)

### 1. WindowManager (窗口管理器)

**文件**: `src/main/window-manager.js`

**职责**:

- 主窗口的创建和管理
- 子窗口的创建和管理
- 窗口间通信的实现
- 窗口状态监控

**主要方法**:

- `createMainWindow()`: 创建主窗口
- `createChildWindow(type)`: 创建子窗口
- `closeAllChildWindows()`: 关闭所有子窗口
- `sendMessageToWindow()`: 向指定窗口发送消息
- `broadcastMessage()`: 广播消息到所有窗口
- `getWindowInfo()`: 获取窗口信息

### 2. MenuManager (菜单管理器)

**文件**: `src/main/menu-manager.js`

**职责**:

- 应用菜单的创建和管理
- 上下文菜单的处理
- 托盘菜单的管理
- Dock 菜单的管理 (macOS)

**主要方法**:

- `createApplicationMenu()`: 创建应用菜单
- `createContextMenu()`: 创建上下文菜单
- `createTrayMenu()`: 创建托盘菜单
- `createDockMenu()`: 创建 Dock 菜单
- `showContextMenu()`: 显示上下文菜单

### 3. SystemManager (系统管理器)

**文件**: `src/main/system-manager.js`

**职责**:

- 剪贴板操作
- 屏幕信息获取
- 电源状态监控
- 系统偏好设置

**主要功能**:

- 剪贴板读写操作
- 屏幕显示信息获取
- 电池状态监控
- 系统主题检测

### 4. NetworkInterceptor (网络拦截器)

**文件**: `src/main/network-interceptor.js`

**职责**:

- 网络请求拦截
- 请求修改和重定向
- 网络条件模拟
- 请求统计

### 5. IpcHandler (IPC 处理器)

**文件**: `src/main/ipc-handler.js`

**职责**:

- 设置和管理所有 IPC 监听器
- 将 IPC 调用路由到相应的管理器
- 处理渲染进程的请求

**主要分组**:

- `setupWindowHandlers()`: 窗口相关 IPC
- `setupMenuHandlers()`: 菜单相关 IPC
- `setupSystemHandlers()`: 系统相关 IPC
- `setupNetworkHandlers()`: 网络相关 IPC

### 6. 主入口文件

**文件**: `src/main/index.js`

**职责**:

- 应用生命周期管理
- 模块初始化和协调
- 全局快捷键注册
- 错误处理

## 预加载脚本模块化 (@preload/)

### 1. WindowAPI (窗口 API)

**文件**: `src/preload/window-api.js`

**职责**:

- 暴露窗口控制功能给渲染进程
- 窗口间通信 API
- 子窗口管理 API

### 2. MenuAPI (菜单 API)

**文件**: `src/preload/menu-api.js`

**职责**:

- 暴露菜单相关功能给渲染进程
- 菜单事件监听
- 上下文菜单 API

### 3. SystemAPI (系统 API)

**文件**: `src/preload/system-api.js`

**职责**:

- 暴露系统功能给渲染进程
- 剪贴板操作 API
- 屏幕信息 API
- 电源状态 API
- 系统偏好设置 API

### 4. NetworkAPI (网络 API)

**文件**: `src/preload/network-api.js`

**职责**:

- 暴露网络拦截器功能给渲染进程
- 网络拦截控制 API
- 网络模拟 API

### 5. 预加载入口文件

**文件**: `src/preload/index.js`

**职责**:

- 整合所有 API 模块
- 通过 contextBridge 暴露给渲染进程
- 提供统一的 API 接口

## 模块化优势

### 1. 职责分离

- 每个模块都有明确的职责
- 降低了模块间的耦合度
- 提高了代码的可读性

### 2. 可维护性

- 修改某个功能只需要修改对应的模块
- 减少了代码冲突的可能性
- 便于单元测试

### 3. 可扩展性

- 新增功能只需要添加新的模块
- 不影响现有模块的功能
- 便于功能的重用

### 4. 团队协作

- 不同开发者可以专注于不同的模块
- 减少了代码冲突
- 提高了开发效率

## 使用示例

### 主进程中的使用

```javascript
// 创建管理器实例
const windowManager = new WindowManager()
const menuManager = new MenuManager(windowManager)
const systemManager = new SystemManager()
const networkInterceptor = new NetworkInterceptor()
const ipcHandler = new IpcHandler(
  windowManager,
  menuManager,
  systemManager,
  networkInterceptor
)

// 初始化
windowManager.createMainWindow()
menuManager.createApplicationMenu()
ipcHandler.setupHandlers()
```

### 渲染进程中的使用

```javascript
// 窗口操作
await window.electronAPI.window.minimize()
await window.electronAPI.window.createChildWindow("settings")

// 系统操作
const clipboardText = await window.electronAPI.system.clipboard.readText()
const systemInfo = await window.electronAPI.system.getSystemInfo()

// 网络拦截
await window.electronAPI.networkInterceptor.enable()
```

## 模块间通信

### 主进程内部通信

- 通过依赖注入的方式传递管理器实例
- 使用事件机制进行模块间通信
- 通过 IPC 处理器统一管理 IPC 通信

### 主进程与渲染进程通信

- 通过 IPC 处理器统一管理
- 使用 contextBridge 安全地暴露 API
- 支持 Promise 和事件监听两种方式

## 最佳实践

1. **单一职责**: 每个模块只负责一个特定的功能领域
2. **依赖注入**: 通过构造函数注入依赖，降低耦合度
3. **错误处理**: 每个模块都应该有自己的错误处理机制
4. **文档注释**: 为每个模块和方法添加清晰的文档注释
5. **单元测试**: 为每个模块编写单元测试
6. **版本控制**: 模块的修改应该遵循语义化版本控制
