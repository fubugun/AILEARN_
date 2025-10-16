<template>
  <div class="course-videos-container">
    <div class="video-header">
      <el-select v-model="selectedChapter" placeholder="选择章节" class="chapter-select">
        <el-option
          v-for="chapter in chapters"
          :key="chapter.id"
          :label="chapter.title"
          :value="chapter.id"
        />
      </el-select>
      <el-button type="primary" @click="downloadMaterials">下载课件</el-button>
    </div>
    
    <div class="video-player">
      <div v-if="currentVideo" class="player-container">
        <video 
          ref="videoPlayer" 
          controls 
          class="video-element"
          :src="currentVideo.url"
        ></video>
        <div class="video-info">
          <h3>{{ currentVideo.title }}</h3>
          <p>{{ currentVideo.description }}</p>
        </div>
      </div>
      <div v-else class="no-video">
        <el-empty description="请选择一个章节开始学习" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCourseChapters, downloadMaterials as downloadMaterialsApi } from '../../../api/courses'

// 章节数据（后端获取，失败时使用本地示例）
const chapters = ref([])
const fallbackChapters = [
  {
    id: 1,
    title: '第1章 大数据概述',
    videoUrl: 'https://example.com/videos/big-data-intro.mp4',
    description: '本章概述大数据的定义、特征与典型应用场景。',
    materials: 'chapter1_materials.pdf'
  },
  {
    id: 2,
    title: '第2章 数据获取',
    videoUrl: 'https://example.com/videos/data-acquisition.mp4',
    description: '讲解数据采集方式、数据源接入与抓取策略。',
    materials: 'chapter2_materials.pdf'
  },
  {
    id: 3,
    title: '第3章 数据预处理',
    videoUrl: 'https://example.com/videos/data-preprocessing.mp4',
    description: '涵盖数据清洗、缺失值处理、标准化与特征工程基础。',
    materials: 'chapter3_materials.pdf'
  },
  {
    id: 4,
    title: '第4章 数据存储系统',
    videoUrl: 'https://example.com/videos/data-storage-systems.mp4',
    description: '介绍数据库、数据仓库、数据湖等存储系统与选型。',
    materials: 'chapter4_materials.pdf'
  },
  {
    id: 5,
    title: '第5章 数据处理系统',
    videoUrl: 'https://example.com/videos/data-processing-systems.mp4',
    description: '讲解批处理、流处理框架及典型数据处理流程。',
    materials: 'chapter5_materials.pdf'
  },
  {
    id: 6,
    title: '第6章 大数据计算平台和应用',
    videoUrl: 'https://example.com/videos/big-data-platforms.mp4',
    description: '介绍计算平台（如Hadoop/Spark）与在行业场景中的应用。',
    materials: 'chapter6_materials.pdf'
  }
]

const selectedChapter = ref(null)
const currentVideo = ref(null)
const videoPlayer = ref(null)
const route = useRoute()

onMounted(async () => {
  try {
    const data = await getCourseChapters(route.params.id)
    chapters.value = Array.isArray(data) ? data.map((c, idx) => ({
      id: c.id,
      title: c.title || `第${idx + 1}章`,
      videoUrl: c.videoUrl || c.url || '',
      description: c.description || '该章节由后端提供描述信息。',
      materials: c.materials || `chapter${idx + 1}_materials.pdf`
    })) : []
    if (!chapters.value.length) chapters.value = fallbackChapters
  } catch (e) {
    console.warn('获取章节失败，使用示例数据', e)
    chapters.value = fallbackChapters
  }
  selectedChapter.value = chapters.value.length ? chapters.value[0].id : null
})

// 监听章节选择变化
watch(selectedChapter, (newChapterId) => {
  const chapter = chapters.value.find(c => c.id === newChapterId)
  if (chapter) {
    currentVideo.value = {
      url: chapter.videoUrl,
      title: chapter.title,
      description: chapter.description
    }
    
    // 重置视频播放器
    if (videoPlayer.value) {
      setTimeout(() => {
        videoPlayer.value.load()
      }, 100)
    }
  }
}, { immediate: true })

// 下载课件
const downloadMaterials = async () => {
  const chapter = chapters.value.find(c => c.id === selectedChapter.value)
  if (chapter) {
    try {
      const blob = await downloadMaterialsApi(route.params.id, chapter.id)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = chapter.materials || `${chapter.title}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
      ElMessage.success(`已开始下载课件: ${chapter.materials}`)
    } catch (e) {
      console.warn('下载课件失败，提示用户稍后重试', e)
      ElMessage.error('下载失败，请稍后重试')
    }
  }
}
</script>

<style scoped>
.course-videos-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 20px;
}

.video-header {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 12px;
  width: 70%;
  max-width: 900px;
  margin: 0 auto;
}

.chapter-select {
  width: 300px;
}

.video-player {
  flex: 1;
  background-color: #f5f7fa;
  border-radius: 8px;
  overflow: hidden;
  min-height: 360px;
  margin-top: 24px;
}

.player-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  width: 70%;
  max-width: 900px;
  margin: 0 auto;
}

.video-element {
  width: 100%;
  max-height: 360px;
  background-color: #000;
  aspect-ratio: 16 / 9;
}

.video-info {
  padding: 15px;
}

.video-info h3 {
  margin-top: 0;
  margin-bottom: 10px;
}

.video-info p {
  margin: 0;
  color: #666;
}

.no-video {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>