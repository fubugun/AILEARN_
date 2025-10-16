import api from './http'

const MOCK = import.meta.env.VITE_MOCK_MODE === 'true'

export async function login({ userId, password, userType }) {
  if (MOCK) {
    const token = 'mock-token'
    const user = { id: userId || String(Date.now()), userType, name: '本地模拟用户' }
    localStorage.setItem('auth_token', token)
    localStorage.setItem('current_user', JSON.stringify(user))
    return { token, user }
  }
  const res = await api.post('/api/auth/login', { userId, password, userType })
  const { token, user } = res.data || {}
  if (token) localStorage.setItem('auth_token', token)
  if (user) localStorage.setItem('current_user', JSON.stringify(user))
  return { token, user }
}

export async function register({ userId, password, userType }) {
  if (MOCK) {
    return { success: true, message: '模拟注册成功' }
  }
  const res = await api.post('/api/auth/register', { userId, password, userType })
  return res.data
}