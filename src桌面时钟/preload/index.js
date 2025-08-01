const { ipcRenderer, webFrame } = require("electron")

document.addEventListener("DOMContentLoaded", () => {
  // 设置透明背景
  webFrame.insertCSS("html body { background: transparent; }")

  const clock = document.getElementById("clock")

  // 鼠标进入时钟区域时，禁用鼠标事件忽略（允许交互）
  clock.addEventListener("mouseenter", () => {
    ipcRenderer.send("set-ignore-mouse-events", false)
  })

  // 鼠标离开时钟区域时，启用鼠标事件忽略（允许拖拽）
  clock.addEventListener("mouseleave", () => {
    ipcRenderer.send("set-ignore-mouse-events", true, { forward: true })
  })

  // 确保时钟元素可以拖拽
  clock.style.webkitAppRegion = "drag"
})
