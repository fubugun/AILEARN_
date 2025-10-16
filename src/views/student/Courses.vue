<template>
  <div class="courses-container">
    <h1 class="page-title">课程列表</h1>
    
    <div class="course-list">
      <el-row :gutter="20">
        <el-col :span="6" v-for="course in courses" :key="course.id">
          <el-card class="course-card" :body-style="{ padding: '0px' }" shadow="hover">
            <img :src="course.image" class="course-image" />
            <div class="course-info">
              <h3 class="course-title">{{ course.title }}</h3>
              <p class="course-desc">{{ course.description }}</p>
              <div class="course-footer">
                <span class="teacher">讲师: {{ course.teacher }}</span>
                <el-button 
                  type="primary" 
                  size="small" 
                  @click="enterCourse(course.id)"
                >
                  进入学习
                </el-button>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCourses } from '../../api/courses'

const router = useRouter()

// 课程图片列表 - 使用几何图形
const courseImages = [
  '/src/assets/geometric-1.svg', // 几何图形1
  '/src/assets/geometric-2.svg', // 几何图形2
  '/src/assets/geometric-3.svg', // 几何图形3
  '/src/assets/geometric-4.svg', // 几何图形4
  '/src/assets/geometric-5.svg'  // 几何图形5
]

// 获取随机图片
const getRandomImage = () => {
  const randomIndex = Math.floor(Math.random() * courseImages.length)
  return courseImages[randomIndex]
}

// 课程数据（后端获取，失败时使用本地示例）
const courses = ref([])
const sampleCourses = [
  {
    id: 1,
    title: '大数据分析',
    description: '学习大数据分析的基本概念、工具和技术，掌握数据处理、分析和可视化的能力。',
    image: getRandomImage(),
    teacher: '车老师'
  },
  {
    id: 2,
    title: '软件工程',
    description: '学习软件开发的完整生命周期，包括需求分析、设计、编码、测试和维护。',
    image: getRandomImage(),
    teacher: '王教授'
  },
  {
    id: 3,
    title: '汇编语言',
    description: '学习计算机底层编程，理解CPU指令集和内存管理的基本原理。',
    image: getRandomImage(),
    teacher: '张教授'
  },
  {
    id: 4,
    title: '计算机网络',
    description: '学习网络协议、架构和安全性，掌握网络应用开发的基础知识。',
    image: getRandomImage(),
    teacher: '刘教授'
  },
  {
    id: 5,
    title: '操作系统',
    description: '学习操作系统的核心概念，包括进程管理、内存管理和文件系统。',
    image: getRandomImage(),
    teacher: '赵教授'
  },
  {
    id: 6,
    title: '人工智能',
    description: '学习人工智能的基本理论和应用，包括机器学习、深度学习和自然语言处理。',
    image: getRandomImage(),
    teacher: '孙教授'
  },
  {
    id: 7,
    title: '数据结构',
    description: '学习常用数据结构的原理和实现，掌握算法分析和设计的基本方法。',
    image: getRandomImage(),
    teacher: '周教授'
  },
  {
    id: 8,
    title: '数据库系统',
    description: '学习数据库设计、SQL语言和数据库管理系统的基本原理。',
    image: getRandomImage(),
    teacher: '吴教授'
  },
  {
    id: 9,
    title: '前端开发',
    description: '学习HTML、CSS、JavaScript等前端技术，掌握现代前端框架和工具。',
    image: getRandomImage(),
    teacher: '郑教授'
  },
  {
    id: 10,
    title: '后端开发',
    description: '学习服务器端编程语言和框架，掌握API设计和数据库交互技术。',
    image: getRandomImage(),
    teacher: '陈教授'
  },
  {
    id: 11,
    title: '云计算',
    description: '学习云服务架构、部署和管理，掌握主流云平台的使用方法。',
    image: getRandomImage(),
    teacher: '林教授'
  },
  {
    id: 12,
    title: '区块链技术',
    description: '学习区块链的基本原理、架构和应用场景，了解加密货币和智能合约。',
    image: getRandomImage(),
    teacher: '黄教授'
  },
  {
    id: 13,
    title: '网络安全',
    description: '学习网络安全基础知识、常见攻击手段和防御策略，掌握安全编程技术。',
    image: getRandomImage(),
    teacher: '马教授'
  },
  {
    id: 14,
    title: '移动应用开发',
    description: '学习Android和iOS应用开发，掌握移动UI设计和用户体验优化技术。',
    image: getRandomImage(),
    teacher: '高教授'
  },
  {
    id: 15,
    title: '物联网技术',
    description: '学习物联网架构、传感器技术和数据处理方法，了解智能家居和工业物联网应用。',
    image: getRandomImage(),
    teacher: '杨教授'
  },
  {
    id: 16,
    title: '图形学与游戏开发',
    description: '学习计算机图形学基础和游戏引擎使用，掌握3D建模和游戏开发技术。',
    image: getRandomImage(),
    teacher: '徐教授'
  }
]

onMounted(async () => {
  try {
    const data = await getCourses()
    const list = Array.isArray(data) ? data : []
    courses.value = list.map((c, idx) => ({
      id: c.id,
      title: c.title || `课程${c.id || idx + 1}`,
      description: c.description || '该课程由后端提供描述信息。',
      image: c.image || getRandomImage(),
      teacher: c.teacher || '讲师'
    }))
    if (!courses.value.length) courses.value = sampleCourses
  } catch (e) {
    console.warn('获取课程列表失败，使用示例数据', e)
    courses.value = sampleCourses
  }
})

// 进入课程详情
const enterCourse = (courseId) => {
  router.push(`/student/course/${courseId}`)
}
</script>

<style scoped>
.courses-container {
  padding: 20px;
  height: 100%;
  overflow-y: auto;
}

.page-title {
  margin-bottom: 30px;
  color: #333;
}

.course-list {
  margin-bottom: 30px;
}

.course-card {
  margin-bottom: 20px;
  transition: transform 0.3s;
  height: 100%;
}

.course-card:hover {
  transform: translateY(-5px);
}

.course-image {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.course-info {
  padding: 15px;
}

.course-title {
  margin: 0 0 10px;
  font-size: 18px;
  color: #333;
}

.course-desc {
  color: #666;
  font-size: 14px;
  height: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  margin-bottom: 15px;
}

.course-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.teacher {
  color: #999;
  font-size: 14px;
}
</style>