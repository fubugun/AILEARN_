<template>
  <div class="quiz-container">
    <div v-if="!showResults" class="quiz-section">
      <div class="chapter-selector">
        <el-select v-model="selectedChapter" placeholder="选择章节" @change="loadQuestions">
          <el-option
            v-for="chapter in chapters"
            :key="chapter.id"
            :label="chapter.title"
            :value="chapter.id"
          />
        </el-select>
        <el-button type="primary" @click="startQuiz" :disabled="!selectedChapter">开始答题</el-button>
      </div>
      
      <div v-if="quizStarted" class="questions-container">
        <div v-for="(question, index) in questions" :key="index" class="question-card">
          <h3>{{ index + 1 }}. {{ question.text }}</h3>
          <el-radio-group v-model="userAnswers[index]">
            <el-radio v-for="(option, optIndex) in question.options" :key="optIndex" :label="optIndex">
              {{ option }}
            </el-radio>
          </el-radio-group>
        </div>
        
        <div class="submit-container">
          <el-button type="success" @click="submitQuiz">提交答案</el-button>
        </div>
      </div>
    </div>
    
    <div v-else class="results-section">
      <h2>测验结果</h2>
      <div class="score-display">
        <div class="score">得分: {{ score }}/{{ questions.length }}</div>
      </div>
      
      <div class="review-questions">
        <div v-for="(question, index) in questions" :key="index" class="review-question-card">
          <h3>{{ index + 1 }}. {{ question.text }}</h3>
          <div class="options-review">
            <div v-for="(option, optIndex) in question.options" :key="optIndex" 
                 :class="['option', 
                          {'correct': optIndex === question.correctAnswer}, 
                          {'incorrect': userAnswers[index] === optIndex && optIndex !== question.correctAnswer}]">
              {{ option }}
            </div>
          </div>
          <div class="explanation">
            <h4>知识点解析:</h4>
            <p>{{ question.explanation }}</p>
          </div>
        </div>
      </div>
      
      <div class="action-buttons">
        <el-button type="primary" @click="resetQuiz">重新测验</el-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Quiz',
  data() {
    return {
      selectedChapter: null,
      chapters: [
        { id: 1, title: '第1章 大数据概述' },
        { id: 2, title: '第2章 数据获取' },
        { id: 3, title: '第3章 数据预处理' },
        { id: 4, title: '第4章 数据存储系统' },
        { id: 5, title: '第5章 数据处理系统' },
        { id: 6, title: '第6章 大数据计算平台和应用' },
      ],
      questions: [],
      userAnswers: [],
      quizStarted: false,
      showResults: false,
      score: 0
    }
  },
  methods: {
    loadQuestions() {
      // 模拟从后端加载题目
      // 在实际应用中，这里应该调用API获取题目
      this.questions = [
        {
          text: '大数据分析的主要特点不包括以下哪一项？',
          options: ['数据量大', '数据类型多样', '处理速度快', '数据精确度高'],
          correctAnswer: 3,
          explanation: '大数据的特点通常被描述为"4V"：Volume（数据量大）、Variety（数据类型多样）、Velocity（处理速度快）、Veracity（数据真实性）。大数据往往包含噪声和不确定性，精确度不一定高。'
        },
        {
          text: '以下哪种工具不是用于大数据处理的？',
          options: ['Hadoop', 'Spark', 'Excel', 'MongoDB'],
          correctAnswer: 2,
          explanation: 'Excel是传统的电子表格工具，主要用于小型数据集的处理和分析，不适合处理大数据。Hadoop、Spark和MongoDB都是为大数据场景设计的工具。'
        },
        {
          text: '数据清洗的主要目的是什么？',
          options: ['提高数据处理速度', '删除所有异常值', '提高数据质量和一致性', '减少数据存储空间'],
          correctAnswer: 2,
          explanation: '数据清洗的主要目的是提高数据质量和一致性，包括处理缺失值、去除重复数据、纠正错误数据等，而不是简单地删除所有异常值或减少存储空间。'
        },
        {
          text: '以下哪种算法不属于监督学习？',
          options: ['线性回归', '决策树', 'K-means聚类', '支持向量机'],
          correctAnswer: 2,
          explanation: 'K-means聚类是一种无监督学习算法，它不需要标记数据进行训练。线性回归、决策树和支持向量机都是监督学习算法，需要有标记的训练数据。'
        },
        {
          text: '数据可视化的主要价值在于？',
          options: ['美化报告', '发现数据中的模式和趋势', '减少数据存储需求', '加快数据处理速度'],
          correctAnswer: 1,
          explanation: '数据可视化的主要价值在于帮助人们更直观地理解数据，发现数据中的模式、趋势、异常和关系，从而支持更好的决策制定。'
        }
      ];
      
      // 重置用户答案
      this.userAnswers = new Array(this.questions.length).fill(null);
      this.quizStarted = false;
      this.showResults = false;
    },
    startQuiz() {
      if (this.selectedChapter && this.questions.length > 0) {
        this.quizStarted = true;
      } else {
        this.$message.warning('请先选择章节');
      }
    },
    submitQuiz() {
      // 检查是否所有题目都已回答
      const unanswered = this.userAnswers.findIndex(answer => answer === null);
      if (unanswered !== -1) {
        this.$message.warning(`请回答第 ${unanswered + 1} 题`);
        return;
      }
      
      // 计算得分
      this.score = this.userAnswers.reduce((score, answer, index) => {
        return answer === this.questions[index].correctAnswer ? score + 1 : score;
      }, 0);
      
      // 显示结果
      this.showResults = true;
    },
    resetQuiz() {
      this.showResults = false;
      this.quizStarted = false;
      this.userAnswers = new Array(this.questions.length).fill(null);
      this.score = 0;
    }
  }
}
</script>

<style scoped>
.quiz-container {
  padding: 20px;
  height: 100%;
  overflow-y: auto;
}

.chapter-selector {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
  gap: 20px;
}

.questions-container {
  margin-top: 20px;
}

.question-card {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.submit-container {
  display: flex;
  justify-content: center;
  margin-top: 30px;
  margin-bottom: 30px;
}

.results-section {
  text-align: center;
}

.score-display {
  margin: 30px 0;
}

.score {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
}

.review-questions {
  text-align: left;
  margin-top: 30px;
}

.review-question-card {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.options-review {
  margin: 15px 0;
}

.option {
  padding: 10px;
  margin: 5px 0;
  border-radius: 4px;
}

.correct {
  background-color: rgba(103, 194, 58, 0.2);
  border: 1px solid #67C23A;
}

.incorrect {
  background-color: rgba(245, 108, 108, 0.2);
  border: 1px solid #F56C6C;
}

.explanation {
  margin-top: 15px;
  padding: 15px;
  background-color: #ecf5ff;
  border-radius: 4px;
}

.action-buttons {
  margin-top: 30px;
}
</style>