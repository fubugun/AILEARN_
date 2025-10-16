import api from './http'

export async function getCourses() {
  const res = await api.get('/api/courses')
  return res.data
}

export async function getCourseChapters(courseId) {
  const res = await api.get(`/api/courses/${courseId}/chapters`)
  return res.data
}

export async function downloadMaterials(courseId, chapterId) {
  const res = await api.get(`/api/courses/${courseId}/chapters/${chapterId}/materials`, { responseType: 'blob' })
  return res.data
}