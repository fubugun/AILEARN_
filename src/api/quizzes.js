import api from './http'

export async function listQuizzes(courseId) {
  const res = await api.get(`/api/courses/${courseId}/quizzes`)
  return res.data
}

export async function startQuiz(quizId) {
  const res = await api.post(`/api/quizzes/${quizId}/start`)
  return res.data
}

export async function submitQuiz(quizId, answers) {
  const res = await api.post(`/api/quizzes/${quizId}/submit`, { answers })
  return res.data
}

export async function getReview(quizId) {
  const res = await api.get(`/api/quizzes/${quizId}/review`)
  return res.data
}