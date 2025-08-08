# Electron 应用 - 重构版本

## 🚀 项目概述

这是一个使用现代技术栈重构的 Electron 应用，包含以下特性：

- **Vue 3** - 渐进式 JavaScript 框架
- **Vue Router** - 官方路由管理器
- **Pinia** - 状态管理库
- **Naive UI** - Vue 3 组件库
- **Alova** - 轻量级请求策略库
- **Vite** - 下一代前端构建工具

## 📁 项目结构

```
src/
├── main/                    # Electron 主进程
│   ├── index.js            # 主进程入口
│   └── network-interceptor.js  # 网络拦截器
├── preload/                # 预加载脚本
│   └── index.js           # 暴露安全的 API
└── renderer/               # 渲染进程 (Vue 应用)
    ├── main.js            # Vue 应用入口
    ├── App.vue            # 根组件
    ├── router/            # 路由配置
    │   └── index.js
    ├── stores/            # Pinia 状态管理
    │   ├── index.js
    │   ├── app.js         # 应用状态
    │   ├── network.js     # 网络拦截器状态
    │   └── window.js      # 窗口管理状态
    ├── components/        # 组件
    │   ├── Layout.vue     # 主布局组件
    │   └── NotificationComponent.vue
    ├── views/             # 页面组件
    │   ├── Home.vue       # 首页
    │   ├── MenuDemo.vue   # 菜单演示
    │   ├── WindowManagement.vue  # 窗口管理
    │   ├── WindowCommunication.vue  # 窗口通信
    │   ├── NetworkInterceptor.vue  # 网络拦截器
    │   └── ApiTest.vue    # API 测试
    ├── api/               # API 服务
    │   └── index.js
    └── utils/             # 工具函数
        └── alova.js       # Alova 配置
```

## 🛠️ 技术栈

### 前端技术

- **Vue 3** - 使用 Composition API
- **Vue Router 4** - 路由管理
- **Pinia** - 状态管理
- **Naive UI** - UI 组件库
- **Alova** - 网络请求库

### 桌面应用

- **Electron** - 跨平台桌面应用框架
- **Vite** - 构建工具和开发服务器

## 🚀 快速开始

### 安装依赖

```bash
yarn install
```

### 开发模式

```bash
yarn dev:hot
```

### 构建应用

```bash
yarn build
```

## 📋 功能模块

### 1. 首页 (Home)

- 应用概览和功能导航
- 应用状态监控
- 操作日志查看

### 2. 菜单演示 (Menu Demo)

- 窗口菜单 (Application Menu)
- 上下文菜单 (Context Menu)
- 托盘菜单 (Tray Menu)
- Dock 菜单 (Mac 特有)

### 3. 窗口管理 (Window Management)

- 创建不同类型的子窗口
- 窗口状态监控
- 窗口信息查询

### 4. 窗口通信 (Window Communication)

- 主窗口与子窗口通信
- 消息广播
- 通信历史记录

### 5. 网络拦截器 (Network Interceptor)

- 启用/禁用网络拦截
- 自定义拦截器配置
- 网络请求测试
- 延迟和错误模拟

### 6. API 测试 (API Test)

- 使用 Alova 进行网络请求
- 多种 HTTP 方法测试
- 请求历史记录
- 响应时间统计

## 🎨 UI 设计

- 使用 Naive UI 组件库
- 深色主题
- 响应式布局
- 现代化界面设计

## 🔧 开发特性

### 热重载

- Vite 开发服务器热重载
- Electron 应用自动重启

### 状态管理

- 使用 Pinia 进行状态管理
- 模块化的 store 设计

### 网络请求

- 使用 Alova 进行网络请求
- 统一的错误处理
- 请求拦截和响应处理

### 路由管理

- Vue Router 4 路由管理
- 懒加载页面组件
- 路由元信息

## 📦 构建和打包

### 开发构建

```bash
yarn build:vite
```

### 生产构建

```bash
yarn build
```

### 平台特定构建

```bash
# Windows
yarn build:win

# macOS
yarn build:mac

# Linux
yarn build:linux
```

## 🔑 快捷键

- `Cmd+Shift+I` - 切换开发者工具
- `Cmd+Shift+N` - 切换网络拦截器
- `Cmd+N` - 新建文件
- `Cmd+O` - 打开文件
- `Cmd+S` - 保存文件

## 📝 日志和调试

- 应用操作日志
- 网络请求日志
- 窗口通信日志
- 错误处理和通知

## 🎯 最佳实践

### 代码组织

- 模块化的组件设计
- 清晰的文件结构
- 统一的命名规范

### 状态管理

- 使用 Pinia 进行状态管理
- 按功能模块划分 store
- 响应式状态更新

### 网络请求

- 使用 Alova 统一管理请求
- 统一的错误处理
- 请求拦截和响应处理

### 组件设计

- 使用 Naive UI 组件
- 响应式设计
- 可复用的组件结构

## 🚀 未来计划

- [ ] 添加更多页面组件
- [ ] 优化性能和用户体验
- [ ] 添加单元测试
- [ ] 国际化支持
- [ ] 主题切换功能
- [ ] 插件系统

## �� 许可证

MIT License
