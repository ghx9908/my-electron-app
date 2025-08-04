# 子窗口管理功能说明

## 概述

子窗口是Electron应用中非常重要的功能，允许主窗口创建和管理多个独立的BrowserWindow实例。这种架构常用于多文档界面、工具窗口、设置面板等场景。

## 功能特性

### 🪟 子窗口类型

1. **默认子窗口** - 基础子窗口示例
2. **设置窗口** - 应用设置面板
3. **帮助窗口** - 帮助信息展示
4. **关于窗口** - 应用信息展示

### 🎯 核心功能

- ✅ **创建子窗口** - 通过菜单或按钮创建不同类型的子窗口
- ✅ **窗口管理** - 自动管理子窗口的生命周期
- ✅ **父子关系** - 子窗口与主窗口的关联关系
- ✅ **独立操作** - 每个子窗口可以独立关闭、最小化等
- ✅ **通信机制** - 子窗口与主窗口之间的消息传递

## 使用方法

### 通过菜单创建

1. **窗口菜单** → **新建子窗口** (Ctrl+Shift+N)
2. **窗口菜单** → **设置窗口** (Ctrl+,)
3. **窗口菜单** → **帮助窗口** (F1)
4. **窗口菜单** → **关于窗口**

### 通过按钮创建

在主界面的"子窗口管理"区域点击相应按钮：
- 新建子窗口
- 设置窗口
- 帮助窗口
- 关于窗口
- 关闭所有子窗口

### 快捷键

- `Ctrl+Shift+N` - 新建子窗口
- `Ctrl+,` - 打开设置窗口
- `F1` - 打开帮助窗口
- `Ctrl+Shift+W` - 关闭所有子窗口

## 技术实现

### 主进程 (src/main/index.js)

```javascript
// 子窗口数组
let childWindows = []

// 创建子窗口函数
function createChildWindow(type = "default") {
  const childWindow = new BrowserWindow({
    width: 600,
    height: 400,
    parent: mainWindow, // 设置父窗口
    modal: false, // 非模态窗口
    show: false, // 初始不显示
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "../preload/index.js"),
    },
  })
  
  // 窗口管理逻辑...
}
```

### 渲染进程 (src/renderer/App.vue)

```javascript
// 子窗口相关函数
const createChildWindow = (type) => {
  if (window.electronAPI?.window?.createChildWindow) {
    window.electronAPI.window.createChildWindow(type)
    addLog(`创建子窗口: ${type}`, "success")
  }
}
```

### 预加载脚本 (src/preload/index.js)

```javascript
// 子窗口相关API
window: {
  createChildWindow: (type) => ipcRenderer.invoke("create-child-window", type),
  closeAllChildWindows: () => ipcRenderer.invoke("close-all-child-windows"),
  sendMessage: (message) => ipcRenderer.invoke("send-message", message),
}
```

## 子窗口特点

### 1. 独立性
- 每个子窗口都是独立的BrowserWindow实例
- 可以独立关闭、最小化、最大化
- 有自己的标题栏和窗口控制按钮

### 2. 父子关系
- 子窗口设置`parent`属性指向主窗口
- 主窗口关闭时，子窗口也会关闭
- 子窗口可以独立于主窗口存在

### 3. 通信机制
- 子窗口可以向主窗口发送消息
- 主窗口可以接收和处理子窗口的消息
- 通过IPC机制实现安全的跨窗口通信

### 4. 生命周期管理
- 自动管理子窗口数组
- 窗口关闭时自动从数组中移除
- 支持批量关闭所有子窗口

## 应用场景

### 1. 多文档界面
- 类似VS Code、Word等应用
- 每个文档在独立窗口中打开
- 支持多窗口同时编辑

### 2. 工具窗口
- 设置面板
- 调试工具
- 属性面板
- 工具箱

### 3. 数据展示
- 不同视图的数据窗口
- 图表展示窗口
- 报表窗口

### 4. 功能模块
- 不同功能的独立窗口
- 插件窗口
- 扩展功能窗口

## 最佳实践

### 1. 窗口管理
- 合理设置窗口大小和位置
- 避免创建过多子窗口
- 及时清理关闭的窗口

### 2. 用户体验
- 提供清晰的窗口标题
- 设置合适的窗口图标
- 保持窗口样式一致性

### 3. 性能考虑
- 子窗口数量不宜过多
- 合理使用模态和非模态窗口
- 注意内存管理

### 4. 安全性
- 使用contextIsolation
- 通过预加载脚本暴露API
- 避免直接暴露ipcRenderer

## 扩展功能

### 1. 窗口布局
- 支持窗口拖拽
- 窗口大小调整
- 窗口位置记忆

### 2. 高级通信
- 复杂数据结构传递
- 异步操作处理
- 错误处理机制

### 3. 窗口样式
- 自定义窗口样式
- 主题切换
- 动画效果

这个子窗口管理功能为Electron应用提供了强大的多窗口支持，是实现复杂桌面应用的重要基础。 