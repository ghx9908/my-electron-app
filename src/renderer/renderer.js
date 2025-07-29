// 异步调用暗黑模式检测
async function checkDarkMode() {
  try {
    const isDark = await window.electronAPI.theme.isDarkMode()
    console.log("当前系统暗黑模式状态:", isDark)

    // 更新页面显示
    const darkModeElement = document.getElementById("isDarkMode")
    if (darkModeElement) {
      darkModeElement.textContent = `当前系统是采用暗黑模式：${
        isDark ? "是" : "否"
      }`
    }

    return isDark
  } catch (error) {
    console.error("获取暗黑模式状态失败:", error)
    return false
  }
}

// 页面加载时检查暗黑模式
checkDarkMode()

async function setTheme(theme) {
  console.log("设置主题", theme)
  await window.electronAPI.theme.setTheme(theme)
  console.log("设置成功", theme)
}

setTheme("light")
