<template>
  <div class="profile-container">
    <div class="profile-card">
      <div class="avatar-section">
        <div class="avatar">
          <img src="/src/assets/github-cat.svg" alt="用户头像" />
        </div>
      </div>
      
      <div class="info-section">
        <h2>个人信息</h2>
        
        <el-form :model="userInfo" label-width="80px">
          <el-form-item label="姓名">
            <el-input v-model="userInfo.name" disabled></el-input>
          </el-form-item>
          
          <el-form-item label="ID">
            <el-input v-model="userInfo.id" disabled></el-input>
          </el-form-item>
          
          <el-form-item label="班级">
            <el-input v-model="userInfo.class" :disabled="!isEditing"></el-input>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" @click="toggleEdit">
              {{ isEditing ? '保存' : '修改班级' }}
            </el-button>
            <el-button v-if="isEditing" @click="cancelEdit">取消</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const isEditing = ref(false)
const originalClass = ref('')
const isLoading = ref(true)

const userInfo = reactive({
  name: '',
  id: '',
  class: ''
})

// 从后端获取用户信息
const fetchUserInfo = async () => {
  try {
    isLoading.value = true
    // 实际项目中应该调用真实的API
    // 这里模拟API调用
    const response = await new Promise(resolve => {
      setTimeout(() => {
        resolve({
          data: {
            name: '李明',
            id: 'S20230088',
            class: '计算机科学与技术2023级1班'
          }
        })
      }, 500)
    })
    
    // 更新用户信息
    userInfo.name = response.data.name
    userInfo.id = response.data.id
    userInfo.class = response.data.class
    
    isLoading.value = false
  } catch (error) {
    console.error('获取用户信息失败:', error)
    ElMessage.error('获取用户信息失败，请稍后重试')
    isLoading.value = false
  }
}

// 组件挂载时获取用户信息
onMounted(() => {
  fetchUserInfo()
})

const toggleEdit = () => {
  if (isEditing.value) {
    // 保存操作
    // 这里应该调用后端API保存班级信息
    ElMessage.success('班级信息已更新')
    isEditing.value = false
    originalClass.value = ''
  } else {
    // 进入编辑模式
    originalClass.value = userInfo.class
    isEditing.value = true
  }
}

const cancelEdit = () => {
  userInfo.class = originalClass.value
  isEditing.value = false
  originalClass.value = ''
}
</script>

<style scoped>
.profile-container {
  height: 100%;
  padding: 20px;
  display: flex;
  justify-content: center;
}

.profile-card {
  width: 600px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 30px;
  display: flex;
  flex-direction: column;
}

.avatar-section {
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
}

.avatar {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.info-section h2 {
  margin-bottom: 20px;
  color: #409EFF;
  text-align: center;
}
</style>