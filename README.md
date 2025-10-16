# MOOC 智能学习平台

基于Vue3和Element Plus构建的智能学习平台，集成了知识图谱、个性化学习和AI助手功能。

## 功能特点

- **知识图谱可视化**：使用D3.js实现动态知识点关联展示
- **个性化学习路径**：根据学习进度和掌握情况推荐学习内容
- **AI学习助手**：提供实时学习辅导和问题解答
- **课程视频学习**：支持章节选择和课件下载
- **智能测验系统**：包含单选、多选题型和自动评分功能

## 安装与运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

## 技术栈

- Vue 3 + Vite
- Element Plus UI库
- Vue Router
- Pinia 状态管理
- D3.js 数据可视化
- ECharts 图表库
- Axios HTTP客户端

## 项目结构

```
mooc-platform/
├── public/              # 静态资源
├── src/
│   ├── api/             # API接口
│   ├── assets/          # 项目资源
│   ├── components/      # 公共组件
│   ├── router/          # 路由配置
│   ├── store/           # 状态管理
│   ├── views/           # 页面视图
│   │   ├── student/     # 学生端页面
│   │   └── teacher/     # 教师端页面(待实现)
│   ├── App.vue          # 根组件
│   └── main.js          # 入口文件
├── index.html           # HTML模板
└── package.json         # 项目配置
```

## 登录信息

可使用以下测试账号登录系统：

- **学生账号**：student / 123456
- **教师账号**：teacher / 123456

## 后续开发计划

- 完善教师端功能
- 添加实时数据分析和学习进度追踪
- 集成更多AI辅助学习功能
- 优化移动端适配