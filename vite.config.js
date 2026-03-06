import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'element-plus': ['element-plus'],
          'markdown': ['markdown-it'],
          'recorder': ['recordrtc'],
          'virtual-scroller': ['vue3-virtual-scroller']
        }
      }
    }
  }
})
