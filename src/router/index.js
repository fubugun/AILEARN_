import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/student',
    component: () => import('../views/student/Layout.vue'),
    children: [
      {
        path: '',
        redirect: '/student/knowledge-map'
      },
      {
        path: 'knowledge-map',
        name: 'StudentKnowledgeMap',
        component: () => import('../views/student/KnowledgeMap.vue')
      },
      {
        path: 'courses',
        name: 'StudentCourses',
        component: () => import('../views/student/Courses.vue')
      },
      {
        path: 'ai-assistant',
        name: 'StudentAIAssistant',
        component: () => import('../views/student/AIAssistant.vue')
      },
      {
        path: 'profile',
        name: 'StudentProfile',
        component: () => import('../views/student/Profile.vue')
      },
      {
        path: 'course/:id',
        component: () => import('../views/student/CourseDetail.vue'),
        children: [
          {
            path: '',
            redirect: to => `/student/course/${to.params.id}/knowledge-map`
          },
          {
            path: 'knowledge-map',
            name: 'CourseKnowledgeMap',
            component: () => import('../views/student/course/KnowledgeMap.vue')
          },
          {
            path: 'videos',
            name: 'CourseVideos',
            component: () => import('../views/student/course/Videos.vue')
          },
          {
            path: 'quizzes',
            name: 'CourseQuizzes',
            component: () => import('../views/student/course/Quizzes.vue')
          },
          {
            path: 'personalized-learning',
            name: 'CoursePersonalizedLearning',
            component: () => import('../views/student/course/PersonalizedLearning.vue')
          }
        ]
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router