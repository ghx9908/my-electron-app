import alova from '../utils/alova'

// 基础 API 配置
const API_BASE = 'https://httpbin.org'

// 通用请求方法
export const api = {
  // GET 请求
  get: (url, params = {}) => {
    return alova.Get(url, {
      params,
      headers: {
        'Accept': 'application/json'
      }
    })
  },

  // POST 请求
  post: (url, data = {}) => {
    return alova.Post(url, data, {
      headers: {
        'Content-Type': 'application/json'
      }
    })
  },

  // PUT 请求
  put: (url, data = {}) => {
    return alova.Put(url, data, {
      headers: {
        'Content-Type': 'application/json'
      }
    })
  },

  // DELETE 请求
  delete: (url) => {
    return alova.Delete(url)
  }
}

// 具体的 API 接口
export const testApi = {
  // 获取用户信息
  getUser: () => api.get(`${API_BASE}/get`),
  
  // 发送 POST 请求
  postData: (data) => api.post(`${API_BASE}/post`, data),
  
  // 测试延迟
  testDelay: (seconds = 2) => api.get(`${API_BASE}/delay/${seconds}`),
  
  // 测试错误
  testError: (status = 404) => api.get(`${API_BASE}/status/${status}`),
  
  // 测试 JSON
  testJson: () => api.get(`${API_BASE}/json`),
  
  // 测试 XML
  testXml: () => api.get(`${API_BASE}/xml`),
  
  // 测试 HTML
  testHtml: () => api.get(`${API_BASE}/html`),
  
  // 测试重定向
  testRedirect: (n = 1) => api.get(`${API_BASE}/redirect/${n}`),
  
  // 测试流式响应
  testStream: (n = 10) => api.get(`${API_BASE}/stream/${n}`)
}

// 网络拦截器相关 API
export const networkApi = {
  // 测试被拦截的请求
  testIntercepted: () => api.get('https://api.example.com/users'),
  
  // 测试错误请求
  testError: () => api.get('https://error.example.com/api'),
  
  // 测试延迟请求
  testDelay: () => api.get('https://delay.example.com/api'),
  
  // 测试自定义 URL
  testCustom: (url) => api.get(url)
}

export default api 