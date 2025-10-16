<template>
  <div class="learning-container">
    <!-- 设置阶段：选择知识点 -->
    <div v-if="!activeSession && !reviewMode" class="learning-setup">
      <!-- 推荐卡片：放置在选择区域上方，标签漂浮且悬停放大发光 -->
      <div class="floating-recommend-card">
        <div class="recommend-graph">
          <svg :viewBox="viewBox" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0a3b66" />
                <stop offset="50%" stop-color="#0d4b82" />
                <stop offset="100%" stop-color="#0a3b66" />
              </linearGradient>
              <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <!-- 星空背景的微小星点 -->
            <g class="star-group">
              <circle
                v-for="(s, si) in starField"
                :key="'s'+si"
                :cx="s.x" :cy="s.y" :r="s.r"
                fill="#cfe9ff" fill-opacity="0.7"
              />
            </g>

            <g class="node-group">
              <g
                v-for="(node,i) in graphNodes"
                :key="node.id"
                class="graph-node float-node"
                :style="{ animationDelay: `${i * 0.25}s` }"
                @click="pickTopic(node.id)"
              >
                <circle
                  :cx="node.x" :cy="node.y" :r="node.r"
                  fill="url(#blueGrad)" stroke="#4db8ff" stroke-width="1.2"
                  filter="url(#glow)"
                />
                <text
                  :x="node.x" :y="node.y"
                  text-anchor="middle"
                  class="node-label-inner"
                  dy="0.35em"
                >{{ node.label }}</text>
              </g>
            </g>
          </svg>
        </div>
        <div class="recommend-tip">点击圈圈可一键选择</div>
      </div>

      <el-card class="setup-card">
        <div class="setup-body">
          <el-form label-position="left" label-width="100px">
            <el-form-item label="选择知识点">
              <el-select v-model="selectedTopic" placeholder="请选择知识点" style="width: 240px;">
                <el-option v-for="topic in topicList" :key="topic.id" :label="topic.label" :value="topic.id" />
              </el-select>
              <el-button class="inline-learn-btn" type="primary" :disabled="!selectedTopic" @click="startLearning">学习</el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-card>
    </div>

    <!-- 学习阶段：与测验答题界面一致（五题同屏、右侧计时器） -->
    <div v-if="activeSession && !reviewMode" class="quiz-taking">
      <div class="quiz-header">
        <h2 class="quiz-title-center">{{ activeSession.title }}</h2>
        <div class="quiz-timer">
          <el-icon class="timer-icon"><AlarmClock /></el-icon>
          <span>剩余时间: {{ formatTime(remainingTime) }}</span>
        </div>
      </div>

      <div class="questions-grid">
        <div v-for="(question, qIndex) in activeSession.questions" :key="qIndex" class="question-card">
          <h3>问题 {{ qIndex + 1 }}: {{ question.text }}</h3>

          <div v-if="question.type === 'single'" class="options">
            <el-radio-group v-model="userAnswers[qIndex]">
              <el-radio v-for="(option, optIndex) in question.options" :key="optIndex" :label="optIndex" class="option-item">
                {{ option }}
              </el-radio>
            </el-radio-group>
          </div>

          <div v-else-if="question.type === 'multiple'" class="options">
            <el-checkbox-group v-model="userAnswers[qIndex]">
              <el-checkbox v-for="(option, optIndex) in question.options" :key="optIndex" :label="optIndex" class="option-item">
                {{ option }}
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </div>
      </div>

      <div class="quiz-actions-row">
        <el-button type="success" @click="submitLearning()" :disabled="!allAnswered">提交</el-button>
      </div>
    </div>

    <!-- 回顾阶段：与测验回顾界面一致（选项列表高亮） -->
    <div v-if="reviewMode" class="quiz-review">
      <div class="quiz-header">
        <h2 class="quiz-title-center">{{ activeSession.title }} - 回顾</h2>
      </div>

      <div class="questions-grid">
        <div v-for="(question, qIndex) in activeSession.questions" :key="qIndex" class="question-card">
          <h3>问题 {{ qIndex + 1 }}: {{ question.text }}</h3>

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
        <el-button type="primary" @click="backToSelection">返回选择页面</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { AlarmClock } from '@element-plus/icons-vue'
import { getKnowledgePoints, startSession as startSessionApi, submitSession as submitSessionApi, getSessionReview } from '../../../api/personalized'

// 预置知识点与题目（示例，作为回退）
const sampleTopics = [
  {
    id: 'overview',
    label: '大数据概述',
    title: '个性化学习 - 大数据概述',
    questions: [
      { text: '大数据的典型特征是哪组？', type: 'single', options: ['4V', '3C', 'ABC', 'CRUD'], correctAnswer: 0 },
      { text: '以下哪个不是大数据常见应用？', type: 'single', options: ['用户画像', '实时监控', '图像修饰', '推荐系统'], correctAnswer: 2 },
      { text: '大数据与传统数据分析的主要区别包括？', type: 'single', options: ['数据规模与处理方式', '只看可视化', '只看结构化数据', '只看离线处理'], correctAnswer: 0 },
      { text: 'Veracity指的是？', type: 'single', options: ['真实性', '速度', '体量', '多样性'], correctAnswer: 0 },
      { text: '下面哪项与大数据生态关系更紧密？', type: 'single', options: ['Hadoop', 'Word', 'PPT', 'Photoshop'], correctAnswer: 0 }
    ]
  },
  {
    id: 'acquisition',
    label: '数据获取',
    title: '个性化学习 - 数据获取',
    questions: [
      { text: '从Web抓取数据常用的方式是？', type: 'single', options: ['爬虫', 'EXCEL导入', '手写录入', '截图'], correctAnswer: 0 },
      { text: '采集API数据常见协议？', type: 'single', options: ['HTTP/REST', 'FTP', 'SMTP', 'SSH'], correctAnswer: 0 },
      { text: '传感器采集属于哪类数据源？', type: 'single', options: ['物联网设备', '文本文件', '日志', '数据库'], correctAnswer: 0 },
      { text: '采集数据时首要考虑的是？', type: 'single', options: ['合规与授权', '颜色搭配', '字体选择', '页面布局'], correctAnswer: 0 },
      { text: '批量采集的调度常用？', type: 'single', options: ['定时任务', '手动触发', '随机执行', '一次性脚本'], correctAnswer: 0 }
    ]
  },
  {
    id: 'preprocess',
    label: '数据预处理',
    title: '个性化学习 - 数据预处理',
    questions: [
      { text: '去重属于哪类操作？', type: 'single', options: ['数据清洗', '模型训练', '可视化', '部署'], correctAnswer: 0 },
      { text: '缺失值常见处理方法不包括？', type: 'single', options: ['均值/中位数填充', '删除记录', '随机填充无依据', '插值'], correctAnswer: 2 },
      { text: '标准化的目标是？', type: 'single', options: ['统一尺度', '增加噪声', '降低维度', '压缩文件'], correctAnswer: 0 },
      { text: '异常值处理通常需要？', type: 'single', options: ['业务语境与规则', '随意删除', '忽略', '扩大样本'], correctAnswer: 0 },
      { text: '特征工程的核心在于？', type: 'single', options: ['提升可解释性与效果', '改变颜色', '改变界面', '增加字体'], correctAnswer: 0 }
    ]
  },
  {
    id: 'storage_compute',
    label: '存储与计算',
    title: '个性化学习 - 存储与计算',
    questions: [
      { text: 'HDFS的主要作用是？', type: 'single', options: ['分布式存储', '流式计算', '数据清洗', '模型部署'], correctAnswer: 0 },
      { text: 'Spark的核心组件是？', type: 'single', options: ['RDD', 'HTML', 'CSS', 'TCP'], correctAnswer: 0 },
      { text: '计算框架中批处理代表？', type: 'single', options: ['Spark', 'Photoshop', 'Word', 'Excel'], correctAnswer: 0 },
      { text: '容错常用机制是？', type: 'single', options: ['副本/重试', '随缘', '手动保存', '随机删除'], correctAnswer: 0 },
      { text: '数据分区有助于？', type: 'single', options: ['并行处理', '更慢', '只显示界面', '增加噪声'], correctAnswer: 0 }
    ]
  },
  {
    id: 'datavis',
    label: '数据可视化',
    title: '个性化学习 - 数据可视化',
    questions: [
      { text: '常见的可视化图表不包括？', type: 'single', options: ['散点图', '柱状图', '折线图', '编译器'], correctAnswer: 3 },
      { text: '颜色选择主要考虑？', type: 'single', options: ['可读性与对比度', '炫酷', '随机', '品牌Logo'], correctAnswer: 0 },
      { text: '指标仪表盘常用工具？', type: 'single', options: ['ECharts/Plotly', 'PS', 'PPT', 'Word'], correctAnswer: 0 },
      { text: '交互式可视化优势在于？', type: 'single', options: ['探索与过滤', '增加体积', '减少信息', '固定展示'], correctAnswer: 0 },
      { text: '数据故事强调？', type: 'single', options: ['结构与叙事', '字体大小', '图片质量', '窗口尺寸'], correctAnswer: 0 }
    ]
  },
  {
    id: 'streaming',
    label: '流处理',
    title: '个性化学习 - 流处理',
    questions: [
      { text: '典型流处理引擎是？', type: 'single', options: ['Flink', 'Excel', 'MySQL Workbench', 'PS'], correctAnswer: 0 },
      { text: 'Exactly-once保障指？', type: 'single', options: ['结果不重复不丢失', '速度最快', '图形最美', '数据最大'], correctAnswer: 0 },
      { text: '消息队列常用？', type: 'single', options: ['Kafka', 'FTP', 'SMTP', 'SSH'], correctAnswer: 0 },
      { text: '窗口计算的维度包括？', type: 'single', options: ['时间与计数', '颜色与形状', '字体与字号', '路径与大小'], correctAnswer: 0 },
      { text: '低延迟的关键是？', type: 'single', options: ['背压控制与资源管理', '更多图表', '更多颜色', '更多日志'], correctAnswer: 0 }
    ]
  },
  {
    id: 'modeling',
    label: '建模与评估',
    title: '个性化学习 - 建模与评估',
    questions: [
      { text: '分类模型常用评估指标？', type: 'single', options: ['精确率/召回率', '分辨率', '帧率', '像素'], correctAnswer: 0 },
      { text: '过拟合的解决方法不包括？', type: 'single', options: ['正则化', '更多数据', '交叉验证', '随意增加噪声'], correctAnswer: 3 },
      { text: '回归任务常用损失函数？', type: 'single', options: ['MSE', 'F1', 'AUC', 'BLEU'], correctAnswer: 0 },
      { text: '特征选择目的？', type: 'single', options: ['降维与泛化', '改变配色', '增加展示', '仅美观'], correctAnswer: 0 },
      { text: '交叉验证的作用？', type: 'single', options: ['稳定评估', '加快渲染', '增强对比', '输出图片'], correctAnswer: 0 }
    ]
  },
  {
    id: 'deployment',
    label: '部署与监控',
    title: '个性化学习 - 部署与监控',
    questions: [
      { text: '容器化常用工具？', type: 'single', options: ['Docker', 'Photoshop', 'Illustrator', 'Flash'], correctAnswer: 0 },
      { text: '持续集成的目标？', type: 'single', options: ['快速可靠发布', '更炫UI', '更多色彩', '更大体量'], correctAnswer: 0 },
      { text: '在线监控关注？', type: 'single', options: ['延迟与错误率', '字体大小', '页面宽度', '图片数量'], correctAnswer: 0 },
      { text: '滚动更新的好处？', type: 'single', options: ['平滑上线', '增加失败', '中断服务', '降低可用性'], correctAnswer: 0 },
      { text: '灰度发布用于？', type: 'single', options: ['小范围验证', '随机试验', '一次性全量', '关闭服务'], correctAnswer: 0 }
    ]
  }
  ,
  {
    id: 'datagov',
    label: '数据治理',
    title: '个性化学习 - 数据治理',
    questions: [
      { text: '数据治理的核心是？', type: 'single', options: ['标准与流程', '随机试验', '色彩搭配', '文案设计'], correctAnswer: 0 },
      { text: '主数据管理关注？', type: 'single', options: ['统一关键实体', '增加页面数量', '缩小字体', '提高分辨率'], correctAnswer: 0 },
      { text: '数据质量常见维度不包括？', type: 'single', options: ['准确性', '完整性', '及时性', '风格化'], correctAnswer: 3 },
      { text: '数据血缘用于？', type: 'single', options: ['追踪流向与来源', '改版UI', '删库', '加颜色'], correctAnswer: 0 },
      { text: '数据标准化的意义在于？', type: 'single', options: ['提升一致性与可用性', '增加噪声', '减少可读性', '改变配色'], correctAnswer: 0 }
    ]
  },
  {
    id: 'privacy',
    label: '隐私与合规',
    title: '个性化学习 - 隐私与合规',
    questions: [
      { text: '隐私保护常见方法不包括？', type: 'single', options: ['差分隐私', '匿名化', '拟合曲线', '访问控制'], correctAnswer: 2 },
      { text: '数据合规关键遵循是？', type: 'single', options: ['法律法规与授权', '随机试用', '视觉规范', '配色手册'], correctAnswer: 0 },
      { text: '个人数据处理需？', type: 'single', options: ['明确目的与最小化采集', '尽量多采集', '不告知用户', '随意共享'], correctAnswer: 0 },
      { text: '敏感数据传输应？', type: 'single', options: ['加密与审计', '非加密传输', '明文记录', '公开分享'], correctAnswer: 0 },
      { text: '访问控制模型包括？', type: 'single', options: ['RBAC/ABAC', 'RGB', 'CMYK', 'HSV'], correctAnswer: 0 }
    ]
  }
]

// 路由与状态变量
const route = useRoute()
const selectedTopic = ref('')
const activeSession = ref(null)
const userAnswers = ref([])
const remainingTime = ref(0)
const reviewMode = ref(false)
let timerInterval = null
const sessionId = ref(null)

// 后端知识点列表（失败时回退到 sampleTopics）
const availableTopics = ref([])
const topicList = computed(() => {
  if (availableTopics.value && availableTopics.value.length) return availableTopics.value
  return sampleTopics.map(t => ({ id: t.id, label: t.label, title: t.title }))
})

// 推荐知识点：显示更多（最多20个），标签点击一键选择
const MAX_RECOMMENDED = 20
const recommendedTopics = computed(() => topicList.value.slice(0, Math.min(MAX_RECOMMENDED, topicList.value.length)))
const pickTopic = (id) => {
  selectedTopic.value = id
  const label = topicList.value.find(t => t.id === id)?.label || '该知识点'
  ElMessage.success(`已选择：${label}`)
}

// 根据标签长度自适应圈圈半径（保证文字可容纳）
const radiusForLabel = (label) => {
  const charCount = Array.from(label).length
  const CHAR_W = 11 // 估算每字宽度（px，配合12px字体）
  const padding = 8
  const r = Math.ceil((charCount * CHAR_W) / 2 + padding)
  return Math.max(22, Math.min(48, r))
}

// 星空画布尺寸与布局（更大以铺满大半屏幕）
const graphSize = { width: 1000, height: 480 }
const viewBox = `0 0 ${graphSize.width} ${graphSize.height}`
// 稳定的伪随机（基于字符串种子），使布局随机但可复现
const unitRand = (seed, salt = 0) => {
  let h = 0
  const s = `${seed}:${salt}`
  for (let i = 0; i < s.length; i++) h = Math.imul(31, h) + s.charCodeAt(i) | 0
  return ((h >>> 0) % 10000) / 10000
}

// 均匀网格+抖动的随机分布（避免排成直线，整体更均匀）
const graphNodes = computed(() => {
  const list = recommendedTopics.value
  if (!list.length) return []
  // 稳定随机打乱顺序，避免规则排列
  const shuffled = list.slice().sort((a, b) => unitRand(a.id, 99) - unitRand(b.id, 99))
  const N = shuffled.length
  const cols = Math.ceil(Math.sqrt(N))
  const rows = Math.ceil(N / cols)
  const pad = 16
  const innerW = graphSize.width - 2 * pad
  const innerH = graphSize.height - 2 * pad
  const cw = innerW / cols
  const ch = innerH / rows
  const nodes = shuffled.map((t, i) => {
    const c = i % cols
    const rIndex = Math.floor(i / cols)
    const r = radiusForLabel(t.label)
    const jx = (unitRand(t.id, 3) - 0.5) * cw * 0.6
    const jy = (unitRand(t.id, 4) - 0.5) * ch * 0.6
    let x = pad + (c + 0.5) * cw + jx
    let y = pad + (rIndex + 0.5) * ch + jy
    x = Math.max(r + pad, Math.min(graphSize.width - r - pad, x))
    y = Math.max(r + pad, Math.min(graphSize.height - r - pad, y))
    return { id: t.id, label: t.label, x, y, r }
  })
  return nodes
})

// 星空背景星点（更大面积，星点更多）
const STAR_COUNT = 80
const starField = computed(() => {
  const arr = []
  for (let i = 0; i < STAR_COUNT; i++) {
    const x = unitRand('starX', i) * graphSize.width
    const y = unitRand('starY', i) * graphSize.height
    const r = 0.6 + 1.4 * unitRand('starR', i)
    arr.push({ x, y, r })
  }
  return arr
})

// 计算属性：必须全部作答
const allAnswered = computed(() => {
  if (!activeSession.value) return false
  return activeSession.value.questions.every((question, index) => {
    const ans = userAnswers.value[index]
    if (question.type === 'single') return typeof ans === 'number'
    if (question.type === 'multiple') return Array.isArray(ans) && ans.length > 0
    return false
  })
})

// 时间格式化
const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 启动学习
const startLearning = async () => {
  const topicMeta = topicList.value.find(t => t.id === selectedTopic.value)
  if (!topicMeta) {
    ElMessage.warning('请选择知识点')
    return
  }

  // 优先请求后端启动会话
  try {
    const data = await startSessionApi(route.params.id, selectedTopic.value)
    if (data && Array.isArray(data.questions) && data.questions.length) {
      activeSession.value = {
        id: data.id || selectedTopic.value,
        title: data.title || (topicMeta.title || `个性化学习 - ${topicMeta.label}`),
        questions: data.questions,
        timeLimit: data.timeLimit || 10
      }
      sessionId.value = data.id || selectedTopic.value
      userAnswers.value = activeSession.value.questions.map(q => q.type === 'multiple' ? [] : null)
      remainingTime.value = activeSession.value.timeLimit * 60
      reviewMode.value = false
      startTimer()
      return
    }
  } catch (e) {
    console.warn('启动个性化学习会话失败，使用示例题目', e)
  }

  // 回退到示例题目
  const fallback = sampleTopics.find(t => t.id === selectedTopic.value) || sampleTopics[0]
  activeSession.value = {
    id: fallback.id,
    title: fallback.title,
    questions: JSON.parse(JSON.stringify(fallback.questions)),
    timeLimit: 10
  }
  userAnswers.value = new Array(activeSession.value.questions.length).fill(null)
  activeSession.value.questions.forEach((q, idx) => {
    if (q.type === 'multiple') userAnswers.value[idx] = []
  })
  remainingTime.value = activeSession.value.timeLimit * 60
  reviewMode.value = false
  startTimer()
}

// 启动计时器（到时自动提交）
const startTimer = () => {
  clearInterval(timerInterval)
  timerInterval = setInterval(() => {
    if (remainingTime.value > 0) {
      remainingTime.value--
    } else {
      clearInterval(timerInterval)
      ElMessage.warning('时间到！正在自动提交')
      submitLearning(true)
    }
  }, 1000)
}

// 提交学习
const submitLearning = async (auto = false) => {
  // 手动提交需要全部作答
  if (!auto) {
    const incomplete = activeSession.value.questions.some((q, idx) => {
      const ans = userAnswers.value[idx]
      if (q.type === 'single') return typeof ans !== 'number'
      if (q.type === 'multiple') return !Array.isArray(ans) || ans.length === 0
      return true
    })
    if (incomplete) {
      ElMessage.warning('请完成所有题目后再提交')
      return
    }

    try {
      await ElMessageBox.confirm('确定要提交吗？', '提交确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
    } catch {
      startTimer()
      return
    }
  }

  clearInterval(timerInterval)
  
  // 优先提交到后端，并尝试拉取回顾数据
  try {
    const sid = sessionId.value || activeSession.value.id
    const result = await submitSessionApi(sid, userAnswers.value)
    if (result) {
      try {
        const review = await getSessionReview(sid)
        if (review && Array.isArray(review.questions) && review.questions.length) {
          // 用后端回顾题目（应包含正确答案）
          activeSession.value.questions = review.questions
        }
      } catch (re) {
        console.warn('获取会话回顾失败，保留当前题目', re)
      }
      reviewMode.value = true
      ElMessage.success(auto ? '时间到，已自动提交！' : '已提交！')
      return
    }
  } catch (e) {
    console.warn('提交个性化学习会话失败，切换到本地回顾', e)
  }

  // 后端失败时直接进入本地回顾（示例题目包含正确答案）
  reviewMode.value = true
  ElMessage.success(auto ? '时间到，已自动提交！' : '已提交！')
}

// 回顾辅助：选项状态
const isOptionSelected = (qIndex, oIndex) => {
  const q = activeSession.value.questions[qIndex]
  const ans = userAnswers.value[qIndex]
  if (q.type === 'single') return ans === oIndex
  if (q.type === 'multiple') return Array.isArray(ans) && ans.includes(oIndex)
  return false
}

const isCorrectAnswer = (qIndex, oIndex) => {
  const q = activeSession.value.questions[qIndex]
  if (q.type === 'single') return q.correctAnswer === oIndex
  if (q.type === 'multiple') return Array.isArray(q.correctAnswer) && q.correctAnswer.includes(oIndex)
  return false
}

const isWrongAnswer = (qIndex, oIndex) => {
  const q = activeSession.value.questions[qIndex]
  const ans = userAnswers.value[qIndex]
  if (q.type === 'single') return ans === oIndex && oIndex !== q.correctAnswer
  if (q.type === 'multiple') return Array.isArray(ans) && ans.includes(oIndex) && !q.correctAnswer.includes(oIndex)
  return false
}

// 返回选择页面
const backToSelection = () => {
  activeSession.value = null
  reviewMode.value = false
  selectedTopic.value = ''
  remainingTime.value = 0
}

onUnmounted(() => {
  clearInterval(timerInterval)
})

// 首次加载：获取后端知识点，失败时回退到示例
onMounted(async () => {
  try {
    const data = await getKnowledgePoints(route.params.id)
    availableTopics.value = Array.isArray(data) ? data.map((kp, idx) => ({
      id: kp.id ?? `${idx + 1}`,
      label: kp.label || kp.name || `知识点${idx + 1}`,
      title: kp.title || `个性化学习 - ${kp.label || kp.name || '专题'}`
    })) : []
    if (!availableTopics.value.length) {
      availableTopics.value = sampleTopics.map(t => ({ id: t.id, label: t.label, title: t.title }))
    }
  } catch (e) {
    console.warn('获取知识点失败，使用示例数据', e)
    availableTopics.value = sampleTopics.map(t => ({ id: t.id, label: t.label, title: t.title }))
  }
})
</script>

<style scoped>
.learning-container {
  height: 100%;
  overflow-y: auto;
}

.learning-setup {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 18px;
  min-height: 80vh;
  padding-top: 8vh;
}

.setup-card {
  width: 44%;
  max-width: 640px;
  margin: 0 auto;
}

.inline-learn-btn {
  margin-left: 12px;
}

.setup-actions {
  display: flex;
  justify-content: center;
  margin-top: 10px;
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

.questions-grid {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 70%;
  max-width: 900px;
  margin: 0 auto;
}

.question-card {
  background-color: #ffffff;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  padding: 12px;
}

.question-card h3 {
  font-weight: normal;
  margin: 0 0 8px 0;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-item {
  margin-bottom: 6px;
  display: block;
}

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

.review-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 15px;
}

.review-option {
  padding: 8px;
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

.review-actions {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 减少设置卡片内部留白 */
.setup-card :deep(.el-card__body) {
  padding: 14px 16px;
}

/* 漂浮推荐卡片样式 */
.floating-recommend-card {
  position: relative;
  width: 82%;
  max-width: 1200px;
  margin: 0 auto;
  background: transparent; /* 去掉卡片背景 */
  border: none; /* 去掉卡片边框 */
  border-radius: 12px;
  box-shadow: 0 8px 18px rgba(10, 59, 102, 0.22);
  padding: 12px 14px;
  animation: floatY 4s ease-in-out infinite;
}
.recommend-header {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 6px;
}
.recommend-graph { width: 100%; height: 480px; background: radial-gradient(120% 100% at 50% 45%, #0c2b4e 0%, #081f3c 55%, #061a33 100%); border-radius: 8px; overflow: hidden; }
.recommend-graph svg { width: 100%; height: 100%; display: block; }
.edge-line { stroke: #4db8ff; stroke-opacity: 0.35; stroke-width: 1; }
.graph-node { cursor: pointer; transform-box: fill-box; transform-origin: center; }
.float-node { animation: floatNode 4.5s ease-in-out infinite; }
.node-label-inner { font-size: 12px; fill: #ffffff; pointer-events: none; }
.recommend-tag {
  cursor: pointer;
  transition: transform 180ms ease, box-shadow 180ms ease, background-position 6s linear;
  animation: floatTag 3.5s ease-in-out infinite, shimmer 6s linear infinite;
  background-image: linear-gradient(90deg, rgba(10,59,102,0.95), rgba(13,75,130,0.95), rgba(10,59,102,0.95));
  background-size: 200% 100%;
  border-radius: 4px;
  color: #fff;
  border: 1px solid #4db8ff; /* 与知识图谱连线同色 */
}
.recommend-tag:hover {
  transform: scale(1.08);
  box-shadow: 0 0 14px rgba(77, 184, 255, 0.35);
}

/* 知识图谱风格的推荐标签（深蓝节点、轻微漂浮与光效）*/
.node-pill {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  border-radius: 999px;
  color: #fff;
  border: 1px solid #4db8ff;
  background-image: linear-gradient(90deg, rgba(10,59,102,0.95), rgba(13,75,130,0.95), rgba(10,59,102,0.95));
  background-size: 200% 100%;
  transition: transform 180ms ease, box-shadow 180ms ease, background-position 6s linear;
  animation: floatTag 3.5s ease-in-out infinite, shimmer 6s linear infinite;
  box-shadow: 0 2px 8px rgba(10, 59, 102, 0.2);
}
.node-pill:hover {
  transform: scale(1.06);
  box-shadow: 0 0 14px rgba(77, 184, 255, 0.35);
}
.pill-sm { font-size: 12px; padding: 6px 10px; }
.pill-md { font-size: 13px; padding: 6px 12px; }
.pill-lg { font-size: 14px; padding: 7px 14px; }
.recommend-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #c0d0e0;
}
@keyframes floatY {
  0% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
  100% { transform: translateY(0); }
}
@keyframes floatTag {
  0% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
  100% { transform: translateY(0); }
}
@keyframes shimmer {
  0% { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
}

@keyframes floatNode {
  0% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
  100% { transform: translateY(0); }
}
</style>