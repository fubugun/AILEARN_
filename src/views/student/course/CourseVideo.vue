<template>
  <div class="course-video-container">
    <div class="course-header">
      <div class="chapter-selector">
        <el-select v-model="selectedChapter" placeholder="选择章节" @change="handleChapterChange">
          <el-option
            v-for="chapter in chapters"
            :key="chapter.id"
            :label="chapter.title"
            :value="chapter.id"
          />
        </el-select>
      </div>
      <div class="download-button">
        <el-button type="primary" @click="downloadMaterials">下载课件</el-button>
      </div>
    </div>
    
    <div class="video-player">
      <video ref="videoPlayer" controls class="video-element">
        <source :src="currentVideo" type="video/mp4">
        您的浏览器不支持视频播放
      </video>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CourseVideo',
  data() {
    return {
      selectedChapter: null,
      chapters: [
        { id: 1, title: '第一章：大数据分析概述', video: '/videos/chapter1.mp4', materials: '/materials/chapter1.pdf' },
        { id: 2, title: '第二章：数据收集与预处理', video: '/videos/chapter2.mp4', materials: '/materials/chapter2.pdf' },
        { id: 3, title: '第三章：数据分析基础', video: '/videos/chapter3.mp4', materials: '/materials/chapter3.pdf' },
        { id: 4, title: '第四章：数据可视化技术', video: '/videos/chapter4.mp4', materials: '/materials/chapter4.pdf' },
        { id: 5, title: '第五章：预测分析与机器学习', video: '/videos/chapter5.mp4', materials: '/materials/chapter5.pdf' },
      ],
      currentVideo: '',
      currentMaterials: ''
    }
  },
  mounted() {
    // 默认选择第一章
    if (this.chapters.length > 0) {
      this.selectedChapter = this.chapters[0].id;
      this.handleChapterChange(this.selectedChapter);
    }
  },
  methods: {
    handleChapterChange(chapterId) {
      const chapter = this.chapters.find(c => c.id === chapterId);
      if (chapter) {
        this.currentVideo = chapter.video;
        this.currentMaterials = chapter.materials;
        
        // 如果视频元素已加载，重置并播放
        if (this.$refs.videoPlayer) {
          this.$refs.videoPlayer.load();
          this.$refs.videoPlayer.play();
        }
      }
    },
    downloadMaterials() {
      if (this.currentMaterials) {
        // 在实际应用中，这里应该调用后端API下载课件
        // 这里模拟一个下载操作
        this.$message.success('课件下载中，请稍候...');
        
        // 模拟API调用
        setTimeout(() => {
          this.$message.success('课件下载成功！');
        }, 1500);
      } else {
        this.$message.warning('请先选择章节');
      }
    }
  }
}
</script>

<style scoped>
.course-video-container {
  padding: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.course-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chapter-selector {
  width: 300px;
}

.video-player {
  flex: 1;
  background-color: #000;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  overflow: hidden;
}

.video-element {
  width: 100%;
  max-height: 600px;
  background-color: #000;
}

@media (max-width: 768px) {
  .course-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .chapter-selector {
    width: 100%;
    margin-bottom: 10px;
  }
  
  .download-button {
    width: 100%;
  }
}
</style>