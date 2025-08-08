import { createRouter, createWebHashHistory } from "vue-router"

const routes = [
  {
    path: "/",
    name: "Home",
    component: () => import("../views/Home.vue"),
    meta: { title: "首页" },
  },
  {
    path: "/menu-demo",
    name: "MenuDemo",
    component: () => import("../views/MenuDemo.vue"),
    meta: { title: "菜单演示" },
  },
  {
    path: "/window-management",
    name: "WindowManagement",
    component: () => import("../views/WindowManagement.vue"),
    meta: { title: "窗口管理" },
  },
  {
    path: "/window-communication",
    name: "WindowCommunication",
    component: () => import("../views/WindowCommunication.vue"),
    meta: { title: "窗口通信" },
  },
  {
    path: "/network-interceptor",
    name: "NetworkInterceptor",
    component: () => import("../views/NetworkInterceptor.vue"),
    meta: { title: "网络拦截器" },
  },
  {
    path: "/api-test",
    name: "ApiTest",
    component: () => import("../views/ApiTest.vue"),
    meta: { title: "API 测试" },
  },
  {
    path: "/protocol-demo",
    name: "ProtocolDemo",
    component: () => import("../views/ProtocolDemo.vue"),
    meta: { title: "协议演示" },
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router
