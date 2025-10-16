import api from './http'

export async function chat(message) {
  const res = await api.post('/api/assistant/chat', { message })
  return res.data
}

export async function uploadAttachment(file) {
  const formData = new FormData()
  formData.append('file', file)
  const res = await api.post('/api/assistant/attachments', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res.data
}