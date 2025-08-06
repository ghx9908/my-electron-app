const {
  clipboard,
  screen,
  powerMonitor,
  systemPreferences,
} = require("electron")

class SystemManager {
  constructor() {
    this.powerState = {
      isOnBattery: false,
      isCharging: false,
      batteryLevel: 100,
      timeRemaining: 0,
    }

    this.screenInfo = {
      primaryDisplay: null,
      allDisplays: [],
      workArea: null,
    }

    this.systemInfo = {
      platform: process.platform,
      arch: process.arch,
      version: process.version,
      isDarkMode: false,
      isHighContrast: false,
      isInvertedColors: false,
    }

    this.initPowerMonitor()
    // 延迟初始化屏幕信息，等待app ready
    this.updateSystemInfo()
  }

  // 初始化屏幕信息（在app ready后调用）
  initScreenInfo() {
    this.updateScreenInfo()
  }

  // 初始化电源监控
  initPowerMonitor() {
    powerMonitor.on("on-ac", () => {
      this.powerState.isOnBattery = false
      this.powerState.isCharging = true
      this.updatePowerState()
    })

    powerMonitor.on("on-battery", () => {
      this.powerState.isOnBattery = true
      this.powerState.isCharging = false
      this.updatePowerState()
    })

    powerMonitor.on("shutdown", () => {
      console.log("系统即将关机")
    })

    powerMonitor.on("lock-screen", () => {
      console.log("屏幕已锁定")
    })

    powerMonitor.on("unlock-screen", () => {
      console.log("屏幕已解锁")
    })

    this.updatePowerState()
  }

  // 更新电源状态
  updatePowerState() {
    this.powerState.isOnBattery = powerMonitor.isOnBatteryPower()
    this.powerState.isCharging = !this.powerState.isOnBattery

    // 获取电池电量（如果可用）
    if (this.powerState.isOnBattery) {
      // 注意：Electron 的 powerMonitor 不直接提供电池电量
      // 这里只是示例，实际应用中可能需要其他方法
      this.powerState.batteryLevel = 85 // 示例值
      this.powerState.timeRemaining = 120 // 分钟
    } else {
      this.powerState.batteryLevel = 100
      this.powerState.timeRemaining = 0
    }
  }

  // 更新屏幕信息
  updateScreenInfo() {
    try {
      const displays = screen.getAllDisplays()
      this.screenInfo.primaryDisplay = screen.getPrimaryDisplay()
      this.screenInfo.allDisplays = displays
      this.screenInfo.workArea = this.screenInfo.primaryDisplay.workArea
    } catch (error) {
      console.log("屏幕信息获取失败，可能app还未ready:", error.message)
    }
  }

  // 更新系统信息
  updateSystemInfo() {
    this.systemInfo.platform = process.platform
    this.systemInfo.arch = process.arch
    this.systemInfo.version = process.version

    // 获取系统偏好设置
    try {
      this.systemInfo.isDarkMode = systemPreferences.isDarkMode()
    } catch (error) {
      // 某些系统可能不支持此方法
      this.systemInfo.isDarkMode = false
    }

    try {
      this.systemInfo.isHighContrast = systemPreferences.isHighContrast()
    } catch (error) {
      this.systemInfo.isHighContrast = false
    }

    try {
      this.systemInfo.isInvertedColors = systemPreferences.isInvertedColors()
    } catch (error) {
      this.systemInfo.isInvertedColors = false
    }
  }

  // 剪贴板操作
  clipboardOperations() {
    return {
      readText: () => clipboard.readText(),
      writeText: (text) => clipboard.writeText(text),
      readHTML: () => clipboard.readHTML(),
      writeHTML: (html) => clipboard.writeHTML(html),
      readImage: () => clipboard.readImage(),
      writeImage: (image) => clipboard.writeImage(image),
      clear: () => clipboard.clear(),
      availableFormats: () => clipboard.availableFormats(),
    }
  }

  // 屏幕操作
  screenOperations() {
    return {
      getPrimaryDisplay: () => screen.getPrimaryDisplay(),
      getAllDisplays: () => screen.getAllDisplays(),
      getDisplayNearestPoint: (point) => screen.getDisplayNearestPoint(point),
      getDisplayMatching: (rect) => screen.getDisplayMatching(rect),
      getCursorScreenPoint: () => screen.getCursorScreenPoint(),
      getColorSpace: () => screen.getColorSpace(),
    }
  }

  // 电源操作
  powerOperations() {
    return {
      isOnBatteryPower: () => powerMonitor.isOnBatteryPower(),
      getSystemIdleTime: () => powerMonitor.getSystemIdleTime(),
      isOnBattery: () => this.powerState.isOnBattery,
      isCharging: () => this.powerState.isCharging,
      getBatteryLevel: () => this.powerState.batteryLevel,
      getTimeRemaining: () => this.powerState.timeRemaining,
    }
  }

  // 系统偏好设置操作
  systemPreferencesOperations() {
    return {
      isDarkMode: () => {
        try {
          return systemPreferences.isDarkMode()
        } catch (error) {
          try {
            const appearance = systemPreferences.getEffectiveAppearance()
            return appearance === "dark"
          } catch (e) {
            return false
          }
        }
      },
      isHighContrast: () => {
        try {
          return systemPreferences.isHighContrast()
        } catch (error) {
          return false
        }
      },
      isInvertedColors: () => {
        try {
          return systemPreferences.isInvertedColors()
        } catch (error) {
          return false
        }
      },
      getColor: (color) => {
        try {
          return systemPreferences.getColor(color)
        } catch (error) {
          return null
        }
      },
      getSystemColor: (color) => {
        try {
          return systemPreferences.getSystemColor(color)
        } catch (error) {
          return null
        }
      },
      getAppLevelAppearance: () => {
        try {
          return systemPreferences.getAppLevelAppearance()
        } catch (error) {
          return "system"
        }
      },
      setAppLevelAppearance: (appearance) => {
        try {
          systemPreferences.setAppLevelAppearance(appearance)
          return true
        } catch (error) {
          return false
        }
      },
    }
  }

  // 获取系统信息
  getSystemInfo() {
    return {
      ...this.systemInfo,
      power: this.powerState,
      screen: this.screenInfo,
    }
  }

  // 获取电源状态
  getPowerState() {
    return this.powerState
  }

  // 获取屏幕信息
  getScreenInfo() {
    return this.screenInfo
  }

  // 获取系统信息（仅基本信息）
  getSystemInfoOnly() {
    return this.systemInfo
  }
}

module.exports = SystemManager
