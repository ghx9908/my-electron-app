#!/usr/bin/env node

const { spawn } = require("child_process")
const path = require("path")

console.log("🚀 启动 Electron 菜单示例...")

// 检查是否安装了 electron
try {
  require("electron")
} catch (error) {
  console.error("❌ 未找到 Electron，请先安装：")
  console.error("npm install electron")
  process.exit(1)
}

// 启动应用
const electronPath = require("electron")
const appPath = path.join(__dirname, "src/menu-example/main.js")

const child = spawn(electronPath, [appPath], {
  stdio: "inherit",
  env: { ...process.env, NODE_ENV: "development" },
})

child.on("close", (code) => {
  console.log(`\n👋 应用已退出，退出码: ${code}`)
})

child.on("error", (error) => {
  console.error("❌ 启动失败:", error.message)
  process.exit(1)
})

console.log("✅ 应用已启动，请查看窗口中的菜单示例")
console.log("📋 尝试使用各种菜单功能：")
console.log("   - 窗口顶部的应用菜单")
console.log("   - 右键点击查看上下文菜单")
console.log("   - 点击系统托盘图标")
console.log("   - 在 Mac 上右键点击 Dock 图标")
