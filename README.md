# Electron 菜单示例

这个示例展示了 Electron 应用中四类原生菜单的实现方法。

## 四类菜单概述

### 1. 📋 窗口菜单 (Application Menu)

- **位置**: 应用窗口顶部
- **特点**: 应用的主菜单，包含标准菜单项
- **平台支持**: 所有平台
- **实现**: `Menu.setApplicationMenu()`

### 2. 🖱️ 上下文菜单 (Context Menu)

- **位置**: 右键点击时显示
- **特点**: 与当前内容相关的操作菜单
- **平台支持**: 所有平台
- **实现**: `Menu.popup()`

### 3. 📌 托盘菜单 (Tray Menu)

- **位置**: 系统托盘区域
- **特点**: 即使窗口最小化也能访问
- **平台支持**: 所有平台
- **实现**: `Tray.setContextMenu()`

### 4. 🚀 Dock 菜单 (Dock Menu)

- **位置**: Mac Dock 中的应用图标
- **特点**: Mac 平台特有功能
- **平台支持**: 仅 Mac 平台
- **实现**: `app.dock.setMenu()`

## 文件结构

```
src/menu-example/
├── main.js                 # 主进程文件
├── preload/
│   └── menu-preload.js    # 预加载脚本
├── renderer/
│   ├── menu-demo.html     # 渲染进程 HTML
│   └── menu-demo.js       # 渲染进程 JavaScript
├── assets/
│   └── icon.png          # 托盘图标
└── README.md             # 说明文档
```

## 运行方法

1. 确保已安装 Electron
2. 在项目根目录运行：
   ```bash
   electron src/menu-example/main.js
   ```

## 功能演示

### 窗口菜单

- 文件 → 新建 (Ctrl+N)
- 文件 → 打开 (Ctrl+O)
- 视图 → 切换开发者工具
- 窗口 → 显示托盘菜单

### 上下文菜单

- 在指定区域右键点击
- 支持复制、粘贴等操作
- 自定义操作选项

### 托盘菜单

- 点击托盘图标显示/隐藏窗口
- 右键托盘图标查看菜单
- 支持自定义托盘操作

### Dock 菜单 (Mac)

- 右键点击 Dock 中的应用图标
- 新建窗口选项
- 快速操作选项

## 关键代码解析

### 主进程菜单创建

```javascript
// 窗口菜单
const template = [
  {
    label: "文件",
    submenu: [
      {
        label: "新建",
        accelerator: "CmdOrCtrl+N",
        click: () => {
          /* 处理逻辑 */
        },
      },
    ],
  },
]
const menu = Menu.buildFromTemplate(template)
Menu.setApplicationMenu(menu)

// 上下文菜单
ipcMain.on("show-context-menu", (event) => {
  const template = [
    /* 菜单项 */
  ]
  const menu = Menu.buildFromTemplate(template)
  menu.popup({ window: mainWindow })
})

// 托盘菜单
const tray = new Tray(iconPath)
const trayMenu = Menu.buildFromTemplate(trayTemplate)
tray.setContextMenu(trayMenu)

// Dock 菜单 (Mac)
if (process.platform === "darwin") {
  const dockMenu = Menu.buildFromTemplate(dockTemplate)
  app.dock.setMenu(dockMenu)
}
```

### 预加载脚本

```javascript
contextBridge.exposeInMainWorld("electronAPI", {
  menu: {
    showContextMenu: () => ipcRenderer.send("show-context-menu"),
    onMenuAction: (callback) => {
      ipcRenderer.on("menu-action", (event, action, data) => {
        callback(action, data)
      })
    },
  },
})
```

## 最佳实践

### 1. 安全性

- 使用 `contextIsolation: true`
- 通过预加载脚本暴露 API
- 避免直接暴露 `ipcRenderer`

### 2. 平台兼容性

- 检查 `process.platform` 进行平台适配
- Mac 特有功能使用条件判断
- 快捷键使用 `CmdOrCtrl` 适配不同平台

### 3. 用户体验

- 提供键盘快捷键
- 菜单项有清晰的标签
- 支持禁用/启用菜单项

### 4. 错误处理

- 菜单操作添加错误处理
- 提供用户友好的错误信息
- 记录操作日志

## 常见问题

### Q: 托盘图标不显示？

A: 确保图标文件路径正确，建议使用 PNG 格式。

### Q: Dock 菜单只在 Mac 上有效？

A: 是的，这是 Mac 平台特有功能，其他平台会忽略。

### Q: 上下文菜单位置不正确？

A: 使用 `menu.popup({ window: mainWindow })` 确保菜单位置正确。

### Q: 菜单项快捷键不工作？

A: 检查 `accelerator` 格式是否正确，使用 `CmdOrCtrl` 适配不同平台。

## 扩展功能

- 动态菜单项
- 菜单项状态管理
- 自定义菜单样式
- 多语言支持
- 菜单项权限控制
