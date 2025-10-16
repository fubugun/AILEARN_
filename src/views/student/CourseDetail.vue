<template>
  <div class="course-detail-container">
    <router-view />
  </div>
  
</template>

<script setup>
// 课程详情页仅承载子路由内容，导航复用学生布局左侧菜单
</script>

<style scoped>
.course-detail-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>