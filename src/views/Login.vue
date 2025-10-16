<template>
  <div class="login-container">
    <div class="login-box">
      <h1 class="title">AI辅助学习系统</h1>
      <el-alert v-if="isMock" title="开发模式：使用本地模拟（接口待对接）" type="info" show-icon class="mock-banner" />
      <el-form :model="form" label-width="80px" class="login-form">
        <el-form-item label="用户类型">
          <el-select v-model="form.userType" placeholder="请选择用户类型" style="width: 100%">
            <el-option label="学生" value="student"></el-option>
            <el-option label="教师" value="teacher"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="操作类型">
          <el-radio-group v-model="form.actionType">
            <el-radio label="login">登录</el-radio>
            <el-radio label="register">注册</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="用户ID">
          <el-input v-model="form.userId" placeholder="请输入用户ID"></el-input>
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" placeholder="请输入密码"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" style="width: 100%">{{ form.actionType === 'login' ? '登录' : '注册' }}</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { login, register } from '../api/auth'

const router = useRouter()
const isMock = import.meta.env.VITE_MOCK_MODE === 'true'

const form = reactive({
  userType: 'student',
  actionType: 'login',
  userId: '',
  password: ''
})

const handleSubmit = async () => {
  if (!form.userId || !form.password) {
    ElMessage.error('请输入用户ID和密码')
    return
  }

  if (form.actionType === 'login') {
    try {
      const { token } = await login({ userId: form.userId, password: form.password, userType: form.userType })
      if (token) {
        ElMessage.success('登录成功')
        if (form.userType === 'student') {
          router.push('/student/knowledge-map')
        } else {
          ElMessage.info('教师端功能暂未实现')
        }
      } else {
        ElMessage.error('登录失败，请检查账号密码')
      }
    } catch (e) {
      ElMessage.error('登录失败，请检查账号密码')
    }
  } else {
    try {
      await register({ userId: form.userId, password: form.password, userType: form.userType })
      ElMessage.success('注册成功，请登录')
      form.actionType = 'login'
    } catch (e) {
      const msg = e?.response?.data?.message || e?.message || '注册失败，请稍后重试'
      ElMessage.error(msg)
    }
  }
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f5f5;
}

.login-box {
  width: 400px;
  padding: 30px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.title {
  text-align: center;
  margin-bottom: 30px;
  color: #409EFF;
}

.login-form {
  margin-top: 20px;
}

.mock-banner {
  margin-bottom: 12px;
}
</style>