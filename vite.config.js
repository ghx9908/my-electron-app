import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import { resolve } from "path"

export default defineConfig({
  plugins: [vue()],
  base: "./",
  build: {
    outDir: "src/renderer/dist",
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    host: true, // 允许外部访问
    hmr: {
      port: 3001, // HMR 端口
    },
  },
  // 确保构建输出到正确的位置
  root: resolve(__dirname, "src/renderer"),
})
