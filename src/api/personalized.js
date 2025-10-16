import api from './http'

export async function getKnowledgePoints(courseId) {
  const res = await api.get(`/api/courses/${courseId}/knowledge-points`)
  return res.data
}

export async function startSession(courseId, knowledgePointId) {
  const res = await api.post(`/api/personalized/sessions`, { courseId, knowledgePointId })
  return res.data
}

export async function submitSession(sessionId, answers) {
  const res = await api.post(`/api/personalized/sessions/${sessionId}/submit`, { answers })
  return res.data
}

export async function getSessionReview(sessionId) {
  const res = await api.get(`/api/personalized/sessions/${sessionId}/review`)
  return res.data
}