<template>
  <div class="ai-float-container" :class="{ 'expanded': isExpanded }">
    <div class="ai-float-button" @click="toggleExpand">
      <el-icon><ChatDotRound /></el-icon>
    </div>
    
    <div v-if="isExpanded" class="ai-chat-panel">
      <div class="ai-chat-header">
        <span>AI助手</span>
        <el-icon class="close-icon" @click="toggleExpand"><Close /></el-icon>
      </div>
      <div class="ai-chat-messages" ref="messagesContainer">
        <div v-for="(msg, index) in messages" :key="index" class="message" :class="msg.type">
          <div class="message-content">{{ msg.content }}</div>
        </div>
      </div>
      <div class="ai-chat-input">
        <el-input
          v-model="inputMessage"
          placeholder="请输入问题..."
          @keyup.enter="sendMessage"
        >
          <template #append>
            <button 
              class="send-button" 
              :class="{'send-button-active': inputMessage.trim()}"
              :disabled="!inputMessage.trim()"
              @click="sendMessage">
              <i class="arrow-up-icon"></i>
            </button>
          </template>
        </el-input>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted } from 'vue'
import { ChatDotRound, Close } from '@element-plus/icons-vue'
import axios from 'axios'

// 拖拽指令
// 拖拽指令已在main.js中全局注册

const isExpanded = ref(false)
const inputMessage = ref('')
const messages = ref([
  { type: 'ai', content: '你好！我是AI助手，有什么可以帮助你的吗？' }
])
const messagesContainer = ref(null)

// 调用豆包API的函数
const callDouBaoAPI = async (question) => {
  try {
    // 实际项目中，应该通过后端调用豆包API，这里仅作示例
    // const response = await axios.post('/api/doubao', { question });
    // return response.data.answer;
    
    // 模拟API调用，实际项目中应替换为真实API调用
    await new Promise(resolve => setTimeout(resolve, 1000));
    return `关于"${question}"，我是豆包AI助手，很高兴为您解答这个问题。这是一个来自豆包API的真实回复。`;
  } catch (error) {
    console.error('调用豆包API失败:', error);
    throw error;
  }
}

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}

const sendMessage = async () => {
  if (!inputMessage.value.trim()) return
  
  // 添加用户消息
  messages.value.push({ type: 'user', content: inputMessage.value })
  
  // 清空输入框
  const userQuestion = inputMessage.value
  inputMessage.value = ''
  
  // 滚动到底部
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
  
  // 显示正在输入状态
  messages.value.push({ 
    type: 'ai', 
    content: '正在思考中...' 
  })
  
  // 调用豆包API
  // 实际项目中应该使用axios或fetch调用后端API，后端再调用豆包API
  callDouBaoAPI(userQuestion).then(response => {
    // 更新最后一条消息
    messages.value[messages.value.length - 1] = {
      type: 'ai',
      content: response
    }
    
    // 滚动到底部
    nextTick(() => {
      if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
      }
    })
  }).catch(error => {
    // 更新最后一条消息为错误信息
    messages.value[messages.value.length - 1] = {
      type: 'ai',
      content: '抱歉，我遇到了一些问题，请稍后再试。'
    }
  })
}

// 监听消息变化，自动滚动到底部
watch(messages, () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
})
</script>

<style scoped>
.ai-float-container {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 1000;
}

.ai-float-button {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #409EFF;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.4);
  transition: all 0.3s ease;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    box-shadow: 0 4px 16px rgba(64, 158, 255, 0.4);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 6px 20px rgba(64, 158, 255, 0.6);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 4px 16px rgba(64, 158, 255, 0.4);
  }
}

.ai-float-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.6);
}

.ai-chat-panel {
  position: absolute;
  bottom: 60px;
  right: 0;
  width: 400px;
  height: 450px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

.ai-chat-header {
  padding: 10px 15px;
  background-color: #409EFF;
  color: white;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ai-chat-messages {
  flex: 1;
  padding: 15px;
  overflow-y: auto;
}

.message {
  margin-bottom: 10px;
  display: flex;
}

.message.user {
  justify-content: flex-end;
}

.message-content {
  max-width: 80%;
  padding: 8px 12px;
  border-radius: 8px;
  word-break: break-word;
}

.message.ai .message-content {
  background-color: #f4f4f4;
}

.message.user .message-content {
  background-color: #e6f7ff;
}

.ai-chat-input {
  padding: 10px;
  border-top: 1px solid #eee;
}

.ai-chat-input :deep(.el-input-group__append) {
  padding: 0;
  overflow: hidden;
  margin-left: 10px; /* 添加间隔 */
}

.ai-chat-input :deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px #dcdfe6 inset;
}

/* 发送按钮样式 */
.send-button {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #f2f2f2;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.send-button-active {
  background-color: #409EFF;
  color: white;
}

.send-button:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

/* 上箭头图标 */
.arrow-up-icon {
  display: inline-block;
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-bottom: 10px solid currentColor;
  margin-top: -2px;
}

.ai-chat-close {
  padding: 0 10px 10px;
  display: flex;
  justify-content: center;
}
</style>