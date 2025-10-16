<template>
  <div class="quizzes-container">
    <div v-if="!activeQuiz && !reviewMode" class="quiz-list">
      <el-card v-for="quiz in quizzes" :key="quiz.id" class="quiz-card">
        <div class="quiz-info">
          <div class="quiz-title">{{ quiz.title }}</div>
          <div class="quiz-meta">
            <span>题目数量: {{ quiz.questionCount }}</span>
            <span>时间限制: {{ quiz.timeLimit }}分钟</span>
          </div>
          <div class="quiz-description">{{ quiz.description }}</div>
        </div>
        <div class="quiz-actions">
          <el-button 
            type="primary" 
            @click="startQuiz(quiz.id)"
          >开始测验</el-button>
        </div>
      </el-card>
    </div>

    <div v-if="activeQuiz && !reviewMode" class="quiz-taking">
      <div class="quiz-header">
        <h2 class="quiz-title-center">{{ activeQuiz.title }}</h2>
        <div class="quiz-timer">
          <el-icon class="timer-icon"><AlarmClock /></el-icon>
          <span>剩余时间: {{ formatTime(remainingTime) }}</span>
        </div>
      </div>
      <div class="questions-grid">
        <div 
          v-for="(question, qIndex) in activeQuiz.questions" 
          :key="qIndex" 
          class="question-card">
          <h3>问题 {{ qIndex + 1 }}: {{ question.text }}</h3>
          
          <div v-if="question.type === 'single'" class="options">
            <el-radio-group v-model="userAnswers[qIndex]">
              <el-radio 
                v-for="(option, optIndex) in question.options" 
                :key="optIndex" 
                :label="optIndex"
                class="option-item"
              >
                {{ option }}
              </el-radio>
            </el-radio-group>
          </div>
          
          <div v-else-if="question.type === 'multiple'" class="options">
            <el-checkbox-group v-model="userAnswers[qIndex]">
              <el-checkbox 
                v-for="(option, optIndex) in question.options" 
                :key="optIndex" 
                :label="optIndex"
                class="option-item"
              >
                {{ option }}
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </div>
      </div>

      <div class="quiz-actions-row">
        <el-button type="success" @click="submitQuiz()" :disabled="!allAnswered">提交测验</el-button>
      </div>
    </div>

    <div v-if="reviewMode" class="quiz-review">
      <div class="quiz-header">
        <h2 class="quiz-title-center">{{ activeQuiz.title }} - 回顾</h2>
      </div>

      <div class="questions-grid">
        <div v-for="(question, qIndex) in activeQuiz.questions" :key="qIndex" class="question-card">
          <h3>问题 {{ qIndex + 1 }}: {{ question.text }}</h3>

          <!-- 回顾：列举所有选项，标出我的选择与正确答案 -->
          <div class="review-options">
            <div 
              v-for="(option, oIndex) in question.options" 
              :key="oIndex"
              class="review-option"
              :class="{
                'user-selected': isOptionSelected(qIndex, oIndex),
                'correct-answer': isCorrectAnswer(qIndex, oIndex),
                'wrong-answer': isWrongAnswer(qIndex, oIndex)
              }"
            >
              {{ option }}
            </div>
          </div>
        </div>
      </div>

      <div class="review-actions">
        <el-button type="primary" @click="backToQuizList">返回测验列表</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { AlarmClock } from '@element-plus/icons-vue'
import { listQuizzes, startQuiz as startQuizApi, submitQuiz as submitQuizApi, getReview } from '../../../api/quizzes'

// 测验数据（后端获取，失败时使用本地示例）
const quizzes = ref([])
const sampleQuizzes = [
  {
    id: 1,
    title: '第1章 大数据概述',
    description: '理解大数据的定义、特征与应用场景。',
    questionCount: 5,
    timeLimit: 10,
    completed: false,
    questions: [
      { text: '大数据的典型特征是哪组？', type: 'single', options: ['4V', '3C', 'ABC', 'CRUD'], correctAnswer: 0, explanation: '4V：Volume、Velocity、Variety、Veracity。' },
      { text: '以下哪个不是大数据常见应用？', type: 'single', options: ['用户画像', '实时监控', '图像修饰', '推荐系统'], correctAnswer: 2, explanation: '图像修饰不属于大数据分析典型应用。' },
      { text: '大数据与传统数据分析的主要区别包括？', type: 'single', options: ['数据规模与处理方式', '只看可视化', '只看结构化数据', '只看离线处理'], correctAnswer: 0, explanation: '大数据强调海量、异构与分布式处理。' },
      { text: 'Veracity指的是？', type: 'single', options: ['真实性', '速度', '体量', '多样性'], correctAnswer: 0, explanation: '4V中的Veracity表示真实性与不确定性。' },
      { text: '下面哪项与大数据生态关系更紧密？', type: 'single', options: ['Hadoop', 'Word', 'PPT', 'Photoshop'], correctAnswer: 0, explanation: 'Hadoop是大数据生态核心之一。' }
    ]
  },
  {
    id: 2,
    title: '第2章 数据获取',
    description: '掌握数据采集与抓取的常用方法与渠道。',
    questionCount: 5,
    timeLimit: 10,
    completed: false,
    questions: [
      { text: '从Web抓取数据常用的方式是？', type: 'single', options: ['爬虫', 'EXCEL导入', '手写录入', '截图'], correctAnswer: 0, explanation: '爬虫是常用的网页数据采集方式。' },
      { text: '采集API数据常见协议？', type: 'single', options: ['HTTP/REST', 'FTP', 'SMTP', 'SSH'], correctAnswer: 0, explanation: 'REST/HTTP最常见。' },
      { text: '传感器采集属于哪类数据源？', type: 'single', options: ['物联网设备', '文本文件', '日志', '数据库'], correctAnswer: 0, explanation: 'IoT设备是重要数据获取渠道。' },
      { text: '采集数据时首要考虑的是？', type: 'single', options: ['合规与授权', '颜色搭配', '字体选择', '页面布局'], correctAnswer: 0, explanation: '数据合规与隐私非常关键。' },
      { text: '批量采集的调度常用？', type: 'single', options: ['定时任务', '手动触发', '随机执行', '一次性脚本'], correctAnswer: 0, explanation: '定时任务适合稳定批量采集。' }
    ]
  },
  {
    id: 3,
    title: '第3章 数据预处理',
    description: '了解清洗、缺失值处理、标准化与特征工程。',
    questionCount: 5,
    timeLimit: 10,
    completed: false,
    questions: [
      { text: '去重属于哪类操作？', type: 'single', options: ['数据清洗', '模型训练', '可视化', '部署'], correctAnswer: 0, explanation: '数据清洗常包含去重与纠错。' },
      { text: '缺失值常见处理方法不包括？', type: 'single', options: ['均值/中位数填充', '删除记录', '随机填充无依据', '插值'], correctAnswer: 2, explanation: '随机填充会带来偏差。' },
      { text: '标准化的目标是？', type: 'single', options: ['统一尺度', '增加噪声', '降低维度', '压缩文件'], correctAnswer: 0, explanation: '统一尺度利于模型训练。' },
      { text: '异常值处理通常需要？', type: 'single', options: ['业务语境与规则', '随意删除', '忽略', '扩大样本'], correctAnswer: 0, explanation: '需结合业务判断。' },
      { text: '特征工程的核心在于？', type: 'single', options: ['提升可解释性与效果', '改变颜色', '改变界面', '增加字体'], correctAnswer: 0, explanation: '高质量特征能显著提升效果。' }
    ]
  },
  {
    id: 4,
    title: '第4章 数据存储系统',
    description: '熟悉数据库、数据仓库与数据湖的适用场景。',
    questionCount: 5,
    timeLimit: 10,
    completed: false,
    questions: [
      { text: '数据湖的特点之一是？', type: 'single', options: ['支持非结构化数据', '只能结构化', '仅小数据', '无需权限'], correctAnswer: 0, explanation: '数据湖可存多种数据类型。' },
      { text: 'OLAP通常用于？', type: 'single', options: ['分析查询', '事务写入', '图片编辑', '网页设计'], correctAnswer: 0, explanation: 'OLAP面向分析。' },
      { text: 'NoSQL常用于？', type: 'single', options: ['灵活Schema与高伸缩', '强事务固定Schema', '图像修饰', '打印'], correctAnswer: 0, explanation: 'NoSQL适合海量与灵活结构。' },
      { text: '数据仓库强调？', type: 'single', options: ['结构化与主题建模', '实时流处理', '图片渲染', 'UI美化'], correctAnswer: 0, explanation: 'DW用于结构化分析。' },
      { text: '冷热数据分层的目标是？', type: 'single', options: ['优化成本与性能', '改变颜色', '提升分辨率', '增加字体'], correctAnswer: 0, explanation: '分层存储能平衡成本性能。' }
    ]
  },
  {
    id: 5,
    title: '第5章 数据处理系统',
    description: '理解批处理与流处理框架的差异与应用。',
    questionCount: 5,
    timeLimit: 10,
    completed: false,
    questions: [
      { text: '批处理的典型特点是？', type: 'single', options: ['离线、吞吐高', '毫秒级实时', '只处理图片', '只处理文本'], correctAnswer: 0, explanation: '批处理适合大批量离线。' },
      { text: '流处理强调？', type: 'single', options: ['低延迟持续计算', '仅一次性任务', '手动操作', '静态报表'], correctAnswer: 0, explanation: '流处理面向实时数据。' },
      { text: 'Spark属于？', type: 'single', options: ['分布式处理框架', '图像工具', 'IDE', '浏览器'], correctAnswer: 0, explanation: 'Spark是常用分布式计算框架。' },
      { text: '作业调度常见工具？', type: 'single', options: ['Airflow', 'PS', 'Word', 'Chrome'], correctAnswer: 0, explanation: 'Airflow擅长工作流调度。' },
      { text: '实时告警通常结合？', type: 'single', options: ['流处理+规则引擎', '批处理+PPT', '手工巡检', '随机抽查'], correctAnswer: 0, explanation: '实时告警依赖流处理与规则。' }
    ]
  },
  {
    id: 6,
    title: '第6章 大数据计算平台和应用',
    description: '了解Hadoop/Spark平台与行业落地案例。',
    questionCount: 5,
    timeLimit: 10,
    completed: false,
    questions: [
      { text: 'HDFS的主要作用是？', type: 'single', options: ['分布式存储', '模型训练', '渲染图片', '编写文档'], correctAnswer: 0, explanation: 'HDFS提供分布式文件存储。' },
      { text: 'YARN负责？', type: 'single', options: ['资源管理与调度', '数据可视化', '图像识别', '内容排版'], correctAnswer: 0, explanation: 'YARN是Hadoop的资源管理器。' },
      { text: 'Spark的RDD是？', type: 'single', options: ['弹性分布式数据集', '图像滤镜', '数据库表', '网页模板'], correctAnswer: 0, explanation: 'RDD是Spark核心抽象。' },
      { text: '推荐系统常见场景不包括？', type: 'single', options: ['电商商品推荐', '视频内容推荐', '办公文档拼写', '新闻个性化'], correctAnswer: 2, explanation: '拼写检查不是推荐系统场景。' },
      { text: '平台落地关键在于？', type: 'single', options: ['数据治理与价值闭环', '只堆技术', '只做报表', '只看指标'], correctAnswer: 0, explanation: '治理、业务结合与价值闭环至关重要。' }
    ]
  }
]

const route = useRoute()
onMounted(async () => {
  try {
    const data = await listQuizzes(route.params.id)
    quizzes.value = Array.isArray(data) ? data.map((q, idx) => ({
      id: q.id,
      title: q.title || `测验${idx + 1}`,
      description: q.description || '该测验由后端提供描述信息。',
      questionCount: q.questionCount || (q.questions ? q.questions.length : 0),
      timeLimit: q.timeLimit || 10,
      completed: !!q.completed,
      questions: q.questions || []
    })) : []
    if (!quizzes.value.length) quizzes.value = sampleQuizzes
  } catch (e) {
    console.warn('获取测验列表失败，使用示例数据', e)
    quizzes.value = sampleQuizzes
  }
})

// 状态变量
const activeQuiz = ref(null)
const currentQuestionIndex = ref(0)
const userAnswers = ref([])
const remainingTime = ref(0)
const reviewMode = ref(false)
const quizScore = ref({ score: 0, total: 0 })
let timerInterval = null

// 计算属性（已改为同屏展示，移除当前题计算）
const allAnswered = computed(() => {
  if (!activeQuiz.value) return false
  return activeQuiz.value.questions.every((question, index) => {
    const ans = userAnswers.value[index]
    if (question.type === 'single') return typeof ans === 'number'
    if (question.type === 'multiple') return Array.isArray(ans) && ans.length > 0
    return false
  })
})

// 格式化时间
const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 已不使用逐题进度格式化

// 开始测验
const startQuiz = async (quizId) => {
  // 优先从后端开始测验并获取题目
  try {
    const data = await startQuizApi(quizId)
    if (data && data.questions && data.questions.length) {
      activeQuiz.value = {
        id: data.id || quizId,
        title: data.title || '测验',
        timeLimit: data.timeLimit || 10,
        questions: data.questions
      }
      userAnswers.value = activeQuiz.value.questions.map(q => q.type === 'multiple' ? [] : null)
      remainingTime.value = activeQuiz.value.timeLimit * 60
      reviewMode.value = false
      startTimer()
      return
    }
  } catch (e) {
    console.warn('后端开始测验失败，使用本地题目', e)
  }
  const quiz = quizzes.value.find(q => q.id === quizId)
  if (quiz) {
    activeQuiz.value = JSON.parse(JSON.stringify(quiz))
    userAnswers.value = quiz.questions.map(q => q.type === 'multiple' ? [] : null)
    remainingTime.value = quiz.timeLimit * 60
    reviewMode.value = false
    startTimer()
  }
}

// 启动计时器
const startTimer = () => {
  clearInterval(timerInterval)
  timerInterval = setInterval(() => {
    if (remainingTime.value > 0) {
      remainingTime.value--
    } else {
      clearInterval(timerInterval)
      ElMessage.warning('时间到！正在自动提交测验')
      submitQuiz(true)
    }
  }, 1000)
}

// 逐题导航已移除（同屏展示）

// 提交测验
const submitQuiz = async (auto = false) => {
  // 手动提交前校验：必须全部作答
  if (!auto) {
    const incomplete = activeQuiz.value.questions.some((question, index) => {
      const ans = userAnswers.value[index]
      if (question.type === 'single') return typeof ans !== 'number'
      if (question.type === 'multiple') return !Array.isArray(ans) || ans.length === 0
      return true
    })
    if (incomplete) {
      ElMessage.warning('请完成所有题目后再提交')
      return
    }
  }

  // 确认提交（自动提交不弹框）
  if (!auto) {
    try {
      await ElMessageBox.confirm('确定要提交测验吗？', '提交确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
    } catch {
      // 用户取消提交，继续计时
      startTimer()
      return
    }
  }

  clearInterval(timerInterval)

  // 优先提交到后端获取评分与回顾
  try {
    const result = await submitQuizApi(activeQuiz.value.id, userAnswers.value)
    if (result && (typeof result.score === 'number')) {
      quizScore.value = { score: result.score, total: result.total || activeQuiz.value.questions.length }
      reviewMode.value = true
      const quizIndex = quizzes.value.findIndex(q => q.id === activeQuiz.value.id)
      if (quizIndex !== -1) quizzes.value[quizIndex].completed = true
      ElMessage.success(auto ? '时间到，已自动提交！' : '测验已提交！')
      return
    }
  } catch (e) {
    console.warn('提交测验到后端失败，执行本地评分', e)
  }

  // 后端失败时本地计算得分
  let score = 0
  activeQuiz.value.questions.forEach((question, index) => { if (isCorrect(index)) score++ })
  quizScore.value = { score, total: activeQuiz.value.questions.length }
  
  // 更新测验状态
  const quizIndex = quizzes.value.findIndex(q => q.id === activeQuiz.value.id)
  if (quizIndex !== -1) {
    quizzes.value[quizIndex].completed = true
  }
  
  // 切换到回顾模式
  reviewMode.value = true
  
  ElMessage.success(auto ? '时间到，已自动提交！' : '测验已提交！')
}

// 查看测验结果
const reviewQuiz = (quizId) => {
  const quiz = quizzes.value.find(q => q.id === quizId)
  if (quiz) {
    activeQuiz.value = JSON.parse(JSON.stringify(quiz))
    reviewMode.value = true
    
    // 模拟用户答案和得分（实际应从后端获取）
    userAnswers.value = activeQuiz.value.questions.map((question, index) => {
      if (question.type === 'single') {
        // 模拟80%的正确率
        return Math.random() < 0.8 ? question.correctAnswer : (question.correctAnswer + 1) % 4
      } else {
        // 多选题，模拟部分正确
        if (Math.random() < 0.8) {
          return [...question.correctAnswer]
        } else {
          // 随机错误答案
          return [Math.floor(Math.random() * question.options.length)]
        }
      }
    })
    
    // 计算得分
    let score = 0
    activeQuiz.value.questions.forEach((question, index) => {
      if (isCorrect(index)) {
        score++
      }
    })
    
    quizScore.value = {
      score,
      total: activeQuiz.value.questions.length
    }
  }
}

// 返回测验列表
const backToQuizList = () => {
  activeQuiz.value = null
  reviewMode.value = false
}

// 检查答案是否正确
const isCorrect = (questionIndex) => {
  const question = activeQuiz.value.questions[questionIndex]
  const userAnswer = userAnswers.value[questionIndex]
  
  if (question.type === 'single') {
    return userAnswer === question.correctAnswer
  } else if (question.type === 'multiple') {
    if (!userAnswer || !Array.isArray(userAnswer)) return false
    
    // 检查多选题答案
    if (userAnswer.length !== question.correctAnswer.length) return false
    
    return question.correctAnswer.every(answer => userAnswer.includes(answer)) &&
           userAnswer.every(answer => question.correctAnswer.includes(answer))
  }
  
  return false
}

// 检查选项是否被选中
const isOptionSelected = (questionIndex, optionIndex) => {
  const userAnswer = userAnswers.value[questionIndex]
  const question = activeQuiz.value.questions[questionIndex]
  
  if (question.type === 'single') {
    return userAnswer === optionIndex
  } else if (question.type === 'multiple') {
    return userAnswer && userAnswer.includes(optionIndex)
  }
  
  return false
}

// 检查选项是否是正确答案
const isCorrectAnswer = (questionIndex, optionIndex) => {
  const question = activeQuiz.value.questions[questionIndex]
  
  if (question.type === 'single') {
    return question.correctAnswer === optionIndex
  } else if (question.type === 'multiple') {
    return question.correctAnswer.includes(optionIndex)
  }
  
  return false
}

// 检查选项是否是错误选择
const isWrongAnswer = (questionIndex, optionIndex) => {
  const userAnswer = userAnswers.value[questionIndex]
  const question = activeQuiz.value.questions[questionIndex]
  
  if (question.type === 'single') {
    return userAnswer === optionIndex && userAnswer !== question.correctAnswer
  } else if (question.type === 'multiple') {
    return userAnswer && 
           userAnswer.includes(optionIndex) && 
           !question.correctAnswer.includes(optionIndex)
  }
  
  return false
}

// 格式化我的作答文本（支持单选与多选）
const formatUserAnswer = (question, index) => {
  if (!question) return ''
  const userAnswer = userAnswers.value[index]
  if (question.type === 'single') {
    if (typeof userAnswer === 'number') return question.options[userAnswer] ?? '未作答'
    return '未作答'
  }
  if (question.type === 'multiple') {
    if (Array.isArray(userAnswer) && userAnswer.length > 0) {
      return userAnswer.map((idx) => question.options[idx]).join('，')
    }
    return '未作答'
  }
  return '未作答'
}
// 格式化正确答案文本（支持单选与多选）
const formatCorrectAnswer = (question) => {
  if (!question) return ''
  if (question.type === 'multiple' && Array.isArray(question.correctAnswer)) {
    return question.correctAnswer.map((idx) => question.options[idx]).join('，')
  }
  return question.options[question.correctAnswer]
}

// 组件卸载时清除计时器
onUnmounted(() => {
  clearInterval(timerInterval)
})
</script>

<style scoped>
.quizzes-container {
  height: 100%;
  overflow-y: auto;
}

.quiz-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.quiz-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  margin-bottom: 15px;
}

.quiz-info {
  flex: 1;
}

.quiz-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 10px;
}

.quiz-meta {
  display: flex;
  gap: 15px;
  color: #666;
  margin-bottom: 10px;
}

.quiz-description {
  color: #666;
}

.quiz-actions {
  margin-left: 20px;
  margin-top: 12px;
}

.quiz-taking {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.quiz-header {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.quiz-title-center {
  margin: 0;
  font-size: 20px;
  text-align: center;
}

.quiz-timer {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 20px;
  background-color: #fff;
  color: #333;
  font-size: 14px;
}

.timer-icon {
  color: #409EFF;
}

.question-container {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  min-height: 300px;
}

.question-content h3 {
  margin-top: 0;
  margin-bottom: 20px;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.option-item {
  margin-bottom: 10px;
  display: block;
}

/* 逐题导航已移除，改为同屏展示 */
.quiz-actions-row {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.quiz-review {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.score-display {
  font-size: 18px;
  font-weight: bold;
}

.review-question {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #dcdfe6;
}

.question-header.correct {
  color: #67c23a;
}

.question-header.incorrect {
  color: #f56c6c;
}

.question-status {
  font-weight: bold;
}

.review-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 15px;
}

.review-option {
  padding: 10px;
  border-radius: 4px;
  background-color: #fff;
  border: 1px solid #dcdfe6;
}

.user-selected {
  border-width: 2px;
}

.correct-answer {
  background-color: rgba(103, 194, 58, 0.1);
  border-color: #67c23a;
}

.wrong-answer {
  background-color: rgba(245, 108, 108, 0.1);
  border-color: #f56c6c;
}

.explanation {
  margin-top: 15px;
  padding: 10px;
  background-color: #fdf6ec;
  border-radius: 4px;
  color: #e6a23c;
}

.review-actions {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 新增：同屏问题列表样式 */
.questions-grid {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 70%;
  max-width: 900px;
  margin: 0 auto;
}

.question-card {
  background-color: #ffffff;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  padding: 16px;
}

.question-card h3 {
  font-weight: normal;
  margin: 0 0 12px 0;
}

.options {
  margin-top: 4px;
}

/* 回顾模式：正确答案块 */
.answer-block {
  margin-top: 12px;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  background-color: #fff;
}

.answer-label {
  margin-right: 6px;
  color: #666;
}

.answer-text {
  font-size: 14px;
}

.answer-match {
  border-color: #67c23a;
  color: #67c23a;
  background-color: rgba(103, 194, 58, 0.08);
}

.answer-mismatch {
  border-color: #ff4d4f;
  color: #ff4d4f;
  background-color: rgba(255, 77, 79, 0.08);
}
</style>