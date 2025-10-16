import api from './http'

export async function getProfile() {
  const res = await api.get('/api/users/me')
  return res.data
}

export async function updateProfile(payload) {
  const res = await api.put('/api/users/me', payload)
  return res.data
}