import { createAlova } from "alova"

// 创建 alova 实例
const alova = createAlova({
  // 使用默认的 fetch 适配器

  // 响应拦截器
  responded: {
    // 请求成功后，将响应数据转换为 json 格式
    onSuccess: async (response) => {
      if (response.status >= 200 && response.status < 300) {
        return response.json()
      }
      throw new Error(response.statusText)
    },

    // 请求失败时，将错误信息转换为 Error 实例
    onError: (err) => {
      console.error("请求失败:", err)
      throw new Error(err.message || "网络请求失败")
    },
  },

  // 请求拦截器
  beforeRequest: (config) => {
    // 添加请求头
    config.headers = {
      "Content-Type": "application/json",
      ...config.headers,
    }

    // 添加时间戳
    if (config.params) {
      config.params.timestamp = Date.now()
    }

    return config
  },
})

export default alova
