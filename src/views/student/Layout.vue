<template>
  <div class="layout-container">
    <el-container>
      <el-aside width="220px">
        <div class="sidebar">
          <el-menu
            :default-active="activeMenu"
            class="sidebar-menu"
            background-color="#333"
            text-color="#fff"
            active-text-color="#409EFF"
            router
          >
            <div class="menu-spacer"></div>
            <template v-if="isCourseRoute">
              <el-menu-item :index="`/student/course/${courseId}/knowledge-map`">
                <el-icon><el-icon-connection /></el-icon>
                <span>知识图谱</span>
              </el-menu-item>
              <el-menu-item :index="`/student/course/${courseId}/videos`">
                <el-icon><el-icon-video-camera /></el-icon>
                <span>课程视频与课件</span>
              </el-menu-item>
              <el-menu-item :index="`/student/course/${courseId}/quizzes`">
                <el-icon><el-icon-document /></el-icon>
                <span>测验</span>
              </el-menu-item>
              <el-menu-item :index="`/student/course/${courseId}/personalized-learning`">
                <el-icon><el-icon-user /></el-icon>
                <span>个性化学习</span>
              </el-menu-item>
            </template>
            <template v-else>
              <el-menu-item index="/student/knowledge-map">
                <el-icon><el-icon-connection /></el-icon>
                <span>知识图谱</span>
              </el-menu-item>
              <el-menu-item index="/student/courses">
                <el-icon><el-icon-reading /></el-icon>
                <span>课程</span>
              </el-menu-item>
              <el-menu-item index="/student/ai-assistant">
                <el-icon><el-icon-chat-dot-round /></el-icon>
                <span>AI助手</span>
              </el-menu-item>
            </template>
            
            <div class="menu-divider"></div>
            
            <el-menu-item v-if="!isCourseRoute" index="/student/profile" class="profile-menu-item">
              <el-icon><el-icon-user /></el-icon>
              <span>个人中心</span>
            </el-menu-item>
          </el-menu>
        </div>
      </el-aside>
      <el-main class="main-content">
        <router-view />
        <ai-assistant-float v-if="!isAIAssistantRoute" />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { computed, ref, h } from 'vue'
import { useRoute } from 'vue-router'
import AiAssistantFloat from '../../components/AiAssistantFloat.vue'

const route = useRoute()
const activeMenu = computed(() => route.path)
const isAIAssistantRoute = computed(() => route.path === '/student/ai-assistant')
const isCourseRoute = computed(() => route.path.startsWith('/student/course/'))
const courseId = computed(() => route.params.id)

// 模拟图标组件
const ElIconConnection = () => h('div', { class: 'el-icon' }, '🔗')
const ElIconReading = () => h('div', { class: 'el-icon' }, '📚')
const ElIconChatDotRound = () => h('div', { class: 'el-icon' }, '💬')
const ElIconUser = () => h('div', { class: 'el-icon' }, '👤')
const ElIconVideoCamera = () => h('div', { class: 'el-icon' }, '🎥')
const ElIconDocument = () => h('div', { class: 'el-icon' }, '📝')
</script>

<style scoped>
.layout-container {
  height: 100vh;
  width: 100vw;
  margin: 0;
  padding: 0;
  overflow: hidden;
}

.sidebar {
  height: 100vh;
  background-color: #333;
  color: white;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.sidebar-menu {
  border-right: none;
}

.main-content {
  padding: 0;
  position: relative;
  height: 100vh;
  overflow: hidden;
}

.el-icon {
  margin-right: 5px;
}

.menu-spacer {
  height: 30px;
}

.menu-divider {
  height: 1px;
  background-color: rgba(255, 255, 255, 0.2);
  margin: 10px 20px;
}

.sidebar {
  display: flex;
  flex-direction: column;
}

.profile-menu-item {
  margin-top: auto;
  margin-bottom: 20px;
}
</style>