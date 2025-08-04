# Electron 菜单示例应用

这是一个使用 Electron + Vue3 + Vite 构建的桌面应用示例，展示了各种菜单功能。

## 项目结构

```
my-electron-app/
├── src/
│   ├── main/           # Electron 主进程
│   ├── preload/        # 预加载脚本
│   └── renderer/       # 渲染进程 (Vue3 + Vite)
│       ├── App.vue     # Vue3 主组件
│       ├── main.js     # Vue3 应用入口
│       ├── style.css   # 全局样式
│       ├── index.html  # HTML 模板
│       └── dist/       # 构建输出目录
├── package.json
├── vite.config.js      # Vite 配置
└── README.md
```

## 功能特性

- 🍽️ **窗口菜单** - 应用主菜单，包含文件、编辑、视图等标准菜单项
- 🖱️ **上下文菜单** - 右键菜单，提供与当前内容相关的操作
- 📌 **托盘菜单** - 系统托盘菜单，即使窗口最小化也能访问
- 🚀 **Dock 菜单** - Mac 平台特有的 Dock 菜单功能
- ⌨️ **键盘快捷键** - 支持 Ctrl+N、Ctrl+O、Ctrl+S 等快捷键
- 📝 **操作日志** - 实时显示菜单操作日志
- 🔔 **通知系统** - 美观的通知提示

## 开发环境

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
# 启动 Vite 开发服务器和 Electron
npm run dev

# 仅启动 Vite 开发服务器
npm run dev:vite
```

### 构建应用

```bash
# 构建 Vue 应用
npm run build:vite

# 构建并打包 Electron 应用
npm run build

# 构建特定平台
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
```

## 技术栈

- **Electron** - 跨平台桌面应用框架
- **Vue 3** - 渐进式 JavaScript 框架
- **Vite** - 下一代前端构建工具
- **Composition API** - Vue 3 的组合式 API

## 开发说明

### 渲染进程 (Vue3)

- 使用 Vue 3 Composition API
- 响应式数据管理
- 组件化开发
- 现代化的构建工具链

### 主进程 (Electron)

- 窗口管理
- 菜单创建和管理
- 系统托盘功能
- 文件对话框

### 预加载脚本

- 安全的 IPC 通信
- 上下文隔离
- API 暴露给渲染进程

## 平台支持

- ✅ Windows
- ✅ macOS
- ✅ Linux

## 菜单功能演示

1. **窗口菜单**: 点击窗口顶部的菜单栏
2. **上下文菜单**: 在指定区域右键点击
3. **托盘菜单**: 点击系统托盘图标
4. **Dock 菜单**: 在 Mac 上右键点击 Dock 中的应用图标
5. **快捷键**: 使用 Ctrl+N、Ctrl+O、Ctrl+S 等快捷键

## 构建输出

构建后的文件位于 `src/renderer/dist/` 目录，包含：

- `index.html` - 主页面
- `assets/` - 静态资源 (CSS、JS)

Electron 主进程会自动检测并使用构建后的文件。
