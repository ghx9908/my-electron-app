# Electron-Vite 使用指南

## 项目已成功迁移到 Electron-Vite！

### 🚀 可用的命令

#### 开发模式

```bash
# 启动开发服务器（推荐）
npm run dev

# 热重载模式
npm run dev:hot
```

#### 构建模式

```bash
# 构建应用
npm run build

# 预览构建结果
npm run preview

# 打包为可执行文件
npm run pack
```

#### 平台特定构建

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
```

### 📁 项目结构

```
src/
├── main/          # 主进程代码
├── preload/       # 预加载脚本
└── renderer/      # 渲染进程代码（Vue 应用）
```

### ⚡ Electron-Vite 的优势

1. **统一配置**: 主进程、预加载脚本和渲染进程的配置统一管理
2. **热重载**: 支持主进程和渲染进程的热重载
3. **类型安全**: 更好的 TypeScript 支持
4. **构建优化**: 更快的构建速度和更小的包体积
5. **开发体验**: 更好的开发工具集成

### 🔧 配置文件

- `electron.vite.config.js`: Electron-Vite 配置文件
- `package.json`: 项目依赖和脚本

### 🎯 主要改进

- ✅ 移除了传统的 Vite 配置
- ✅ 简化了开发脚本
- ✅ 移除了不必要的依赖（concurrently, wait-on）
- ✅ 统一了构建流程
- ✅ 保持了原有的功能完整性

现在你可以使用 `npm run dev` 来启动开发服务器了！
