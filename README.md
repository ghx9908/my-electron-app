# My Electron App

一个功能丰富的 Electron 桌面应用，使用 Vue 3 + Electron-Vite 构建。

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建应用

```bash
npm run build
```

## 📁 项目结构

```
src/
├── main/          # 主进程代码
├── preload/       # 预加载脚本
└── renderer/      # 渲染进程 (Vue 3)
```

## ✨ 主要功能

- 🪟 **窗口管理** - 多窗口创建、通信和管理
- 🍽️ **菜单系统** - 应用菜单、上下文菜单、托盘菜单
- 🌐 **网络拦截** - 自定义网络请求拦截和处理
- 🔗 **协议处理** - 自定义协议注册和处理
- 📱 **系统集成** - 剪贴板、通知、文件系统访问
- ⌨️ **快捷键** - 全局快捷键支持

## 🛠️ 技术栈

- **Electron** - 跨平台桌面应用框架
- **Vue 3** - 渐进式 JavaScript 框架
- **Electron-Vite** - 现代化的构建工具
- **Naive UI** - Vue 3 组件库
- **Pinia** - Vue 状态管理

## 📚 详细文档

更多详细信息请查看 `doc/` 目录：

- [Electron-Vite 使用指南](doc/ELECTRON_VITE_GUIDE.md)
- [项目详细说明](doc/README_NEW.md)
- [窗口通信指南](doc/WINDOW_COMMUNICATION.md)
- [网络拦截指南](doc/ELECTRON_NETWORK_INTERCEPTION_GUIDE.md)
- [模块化架构说明](doc/MODULAR_ARCHITECTURE.md)
- [子窗口管理](doc/CHILD_WINDOWS.md)
- [网络拦截器详解](doc/NETWORK_INTERCEPTOR.md)

## 🎯 开发命令

```bash
# 开发模式
npm run dev

# 热重载模式
npm run dev:hot

# 构建应用
npm run build

# 预览构建结果
npm run preview

# 打包应用
npm run pack

# 平台特定构建
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
```

## �� 许可证

MIT License
