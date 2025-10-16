import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'

// 引入Element Plus
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'

const app = createApp(App)

// 注册拖拽指令
app.directive('drag', {
  mounted(el) {
    el.style.cursor = 'move'
    el.style.userSelect = 'none'
    
    const handleMouseDown = (e) => {
      // 只有点击头部才能拖动
      if (e.target.closest('.ai-chat-header') || e.target.closest('.ai-float-button')) {
        // 获取鼠标点击位置相对于元素的偏移
        const offsetX = e.clientX - el.getBoundingClientRect().left
        const offsetY = e.clientY - el.getBoundingClientRect().top
        
        const handleMouseMove = (e) => {
          // 计算新位置，确保不超出屏幕边界
          let left = e.clientX - offsetX
          let top = e.clientY - offsetY
          
          // 边界检查
          const maxLeft = window.innerWidth - el.offsetWidth
          const maxTop = window.innerHeight - el.offsetHeight
          
          left = Math.max(0, Math.min(left, maxLeft))
          top = Math.max(0, Math.min(top, maxTop))
          
          el.style.left = left + 'px'
          el.style.top = top + 'px'
        }
        
        const handleMouseUp = () => {
          document.removeEventListener('mousemove', handleMouseMove)
          document.removeEventListener('mouseup', handleMouseUp)
        }
        
        document.addEventListener('mousemove', handleMouseMove)
        document.addEventListener('mouseup', handleMouseUp)
      }
    }
    
    el.addEventListener('mousedown', handleMouseDown)
  }
})

app.use(createPinia())
app.use(router)
app.use(ElementPlus, {
  locale: zhCn
})

app.mount('#app')