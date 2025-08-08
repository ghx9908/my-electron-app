import { defineConfig } from "electron-vite"
import vue from "@vitejs/plugin-vue"
import { resolve } from "path"

export default defineConfig({
  main: {
    build: {
      rollupOptions: {
        external: ["electron"],
      },
    },
  },
  preload: {
    build: {
      rollupOptions: {
        external: ["electron"],
      },
    },
  },
  renderer: {
    root: resolve("src/renderer"),
    build: {
      rollupOptions: {
        external: ["electron"],
      },
    },
    plugins: [vue()],
    server: {
      port: 3000,
      host: true,
      hmr: {
        port: 3001,
      },
    },
  },
})
