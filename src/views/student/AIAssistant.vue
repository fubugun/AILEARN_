<template>
  <div class="ai-assistant-container">
    <div class="ai-chat-box">
      <div class="ai-chat-header">
        <h2>AI学习助手</h2>
        <p>有任何学习问题，都可以向我提问</p>
      </div>
      
      <div class="ai-chat-messages" ref="messagesContainer">
        <div v-for="(msg, index) in messages" :key="index" class="message" :class="msg.type">
          <div class="avatar" :class="msg.type">
            {{ msg.type === 'ai' ? '🤖' : '👤' }}
          </div>
          <div class="message-content">{{ msg.content }}</div>
        </div>
      </div>
      
      <div class="ai-chat-input">
        <el-input
          v-model="inputMessage"
          placeholder="请输入您的问题..."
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
import { ref, nextTick, onMounted } from 'vue'

const inputMessage = ref('')
const messages = ref([
  { type: 'ai', content: '你好！我是AI学习助手，有什么可以帮助你的吗？' }
])
const messagesContainer = ref(null)

onMounted(() => {
  // 初始化时滚动到底部
  scrollToBottom()
})

const sendMessage = async () => {
  if (!inputMessage.value.trim()) return
  
  // 添加用户消息
  messages.value.push({ type: 'user', content: inputMessage.value })
  
  // 清空输入框
  const userQuestion = inputMessage.value
  inputMessage.value = ''
  
  // 滚动到底部
  scrollToBottom()
  
  // 模拟API调用
  // 实际项目中，这里应该调用后端API
  setTimeout(() => {
    let response = ''
    
    if (userQuestion.includes('课程')) {
      response = '我们平台提供多种计算机专业课程，包括大数据分析、软件工程、汇编语言等。您可以在"课程"页面查看详细信息。'
    } else if (userQuestion.includes('学习方法')) {
      response = '学习编程最重要的是多动手实践。建议您结合视频学习和实际编码，遇到问题可以随时向我提问。'
    } else if (userQuestion.includes('考试')) {
      response = '每个课程都有相应的测验环节，您可以通过测验检验自己的学习成果。系统会根据您的答题情况提供个性化的学习建议。'
    } else {
      response = `关于"${userQuestion}"，我可以帮你解答相关问题。这里是豆包API的回复内容。在实际项目中，这里会调用真实的AI API获取回答。`
    }
    
    messages.value.push({ type: 'ai', content: response })
    
    // 滚动到底部
    scrollToBottom()
  }, 1000)
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}
</script>

<style scoped>
.ai-assistant-container {
  height: 100%;
  padding: 20px;
  display: flex;
  justify-content: center;
}

.ai-chat-box {
  width: 800px;
  height: 100%;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

.ai-chat-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
}

.ai-chat-header h2 {
  margin: 0;
  color: #409EFF;
}

.ai-chat-header p {
  margin: 10px 0 0;
  color: #666;
}

.ai-chat-messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.message {
  display: flex;
  margin-bottom: 20px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 10px;
  font-size: 20px;
}

.avatar.ai {
  background-color: #e6f7ff;
}

.avatar.user {
  background-color: #f0f0f0;
}

.message-content {
  max-width: calc(100% - 50px);
  padding: 12px 16px;
  border-radius: 8px;
  background-color: #f9f9f9;
  line-height: 1.5;
}

.message.ai .message-content {
  background-color: #e6f7ff;
}

.message.user .message-content {
  background-color: #f0f0f0;
}

.ai-chat-input {
  padding: 20px;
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
</style>