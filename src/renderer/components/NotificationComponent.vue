<template>
  <div v-if="notification.show" class="notification" :style="notification.style">
    <div class="notification-title">{{ notification.title }}</div>
    <div class="notification-message">{{ notification.message }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '../stores/app'

const appStore = useAppStore()

const notification = computed(() => appStore.notification)
</script>

<style scoped>
.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  background: linear-gradient(45deg, #2ecc71, #27ae60);
  color: white;
  padding: 15px 20px;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  max-width: 300px;
  animation: slideIn 0.3s ease-out;
}

.notification-title {
  font-weight: bold;
  margin-bottom: 5px;
}

.notification-message {
  font-size: 14px;
  opacity: 0.9;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideOut {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}
</style> 