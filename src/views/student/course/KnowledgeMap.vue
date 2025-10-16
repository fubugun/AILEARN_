<template>
  <div class="course-knowledge-map-container">
    <div class="knowledge-map" ref="knowledgeMapRef"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as d3 from 'd3'

const knowledgeMapRef = ref(null)
let simulation = null

onMounted(() => {
  initKnowledgeMap()
})

onUnmounted(() => {
  if (simulation) {
    simulation.stop()
  }
})

const initKnowledgeMap = () => {
  const width = knowledgeMapRef.value.clientWidth
  const height = knowledgeMapRef.value.clientHeight

  // 创建节点和连接
  const nodes = [
    { id: "大数据分析", r: 45 },
    { id: "概率论", r: 30 },
    { id: "数理统计", r: 30 },
    { id: "线性代数", r: 30 },
    { id: "Python", r: 30 },
    { id: "SQL", r: 30 },
    { id: "Hadoop", r: 30 },
    { id: "Spark", r: 30 },
    { id: "Scrapy", r: 30 },
    { id: "数据清洗", r: 30 },
    { id: "数据转换", r: 30 },
    { id: "数据集成", r: 30 },
    { id: "MySQL", r: 30 },
    { id: "PostgreSQL", r: 30 },
    { id: "MongoDB", r: 30 },
    { id: "HBase", r: 30 },
    { id: "描述性分析", r: 30 },
    { id: "诊断性分析", r: 30 },
    { id: "预测性分析", r: 30 },
    { id: "规范性分析", r: 30 },
    { id: "回归算法", r: 30 },
    { id: "聚类算法", r: 30 },
    { id: "分类算法", r: 30 },
    { id: "Matplotlib", r: 30 },
    { id: "Seaborn", r: 30 },
    { id: "Tableau", r: 30 },
    { id: "行业指标体系", r: 30 },
    { id: "数据分析项目流程", r: 30 },
    { id: "数据合规", r: 30 },
    { id: "用户隐私保护", r: 30 }
  ]

  const links = [
    // 数学基础连接
    { source: "大数据分析", target: "概率论" },
    { source: "大数据分析", target: "数理统计" },
    { source: "大数据分析", target: "线性代数" },
    { source: "概率论", target: "数理统计" },
    { source: "线性代数", target: "回归算法" },
    
    // 编程语言连接
    { source: "大数据分析", target: "Python" },
    { source: "大数据分析", target: "SQL" },
    { source: "Python", target: "Scrapy" },
    { source: "Python", target: "Matplotlib" },
    { source: "Python", target: "Seaborn" },
    { source: "SQL", target: "MySQL" },
    { source: "SQL", target: "PostgreSQL" },
    
    // 大数据技术连接
    { source: "大数据分析", target: "Hadoop" },
    { source: "大数据分析", target: "Spark" },
    { source: "Hadoop", target: "HBase" },
    { source: "Hadoop", target: "Spark" },
    
    // 数据处理连接
    { source: "大数据分析", target: "数据清洗" },
    { source: "大数据分析", target: "数据转换" },
    { source: "大数据分析", target: "数据集成" },
    { source: "数据清洗", target: "数据转换" },
    { source: "数据转换", target: "数据集成" },
    
    // 数据库连接
    { source: "大数据分析", target: "MySQL" },
    { source: "大数据分析", target: "PostgreSQL" },
    { source: "大数据分析", target: "MongoDB" },
    { source: "大数据分析", target: "HBase" },
    
    // 分析方法连接
    { source: "大数据分析", target: "描述性分析" },
    { source: "大数据分析", target: "诊断性分析" },
    { source: "大数据分析", target: "预测性分析" },
    { source: "大数据分析", target: "规范性分析" },
    { source: "描述性分析", target: "诊断性分析" },
    { source: "诊断性分析", target: "预测性分析" },
    { source: "预测性分析", target: "规范性分析" },
    
    // 算法连接
    { source: "大数据分析", target: "回归算法" },
    { source: "大数据分析", target: "聚类算法" },
    { source: "大数据分析", target: "分类算法" },
    { source: "回归算法", target: "预测性分析" },
    { source: "聚类算法", target: "预测性分析" },
    { source: "分类算法", target: "预测性分析" },
    
    // 可视化连接
    { source: "大数据分析", target: "Matplotlib" },
    { source: "大数据分析", target: "Seaborn" },
    { source: "大数据分析", target: "Tableau" },
    { source: "Matplotlib", target: "Seaborn" },
    { source: "Seaborn", target: "Tableau" },
    
    // 业务与合规连接
    { source: "大数据分析", target: "行业指标体系" },
    { source: "大数据分析", target: "数据分析项目流程" },
    { source: "大数据分析", target: "数据合规" },
    { source: "大数据分析", target: "用户隐私保护" },
    { source: "数据合规", target: "用户隐私保护" }
  ]

  // 创建SVG元素
  const svg = d3.select(knowledgeMapRef.value)
    .append("svg")
    .attr("width", width)
    .attr("height", height)

  // 创建力导向图
  simulation = d3.forceSimulation(nodes)
    .force("link", d3.forceLink(links).id(d => d.id).distance(120))
    .force("charge", d3.forceManyBody().strength(-300))
    .force("center", d3.forceCenter(width / 2, height / 2))
    .force("collision", d3.forceCollide().radius(d => d.r + 10))
    // 添加更强的边界力，限制节点在可视区域内
    .force("x", d3.forceX(width / 2).strength(0.05))
    .force("y", d3.forceY(height / 2).strength(0.05))
    // 减慢速度，增加漂浮感
    .velocityDecay(0.3)

  // 绘制连接线
  const link = svg.append("g")
    .selectAll("line")
    .data(links)
    .enter()
    .append("line")
    .attr("stroke", "#999")
    .attr("stroke-opacity", 0.6)
    .attr("stroke-width", 2)

  // 添加发光滤镜
  const defs = svg.append("defs");
  
  // 创建发光效果
  const glow = defs.append("filter")
    .attr("id", "glow")
    .attr("x", "-50%")
    .attr("y", "-50%")
    .attr("width", "200%")
    .attr("height", "200%");
    
  glow.append("feGaussianBlur")
    .attr("stdDeviation", "5")
    .attr("result", "coloredBlur");
    
  const femerge = glow.append("feMerge");
  femerge.append("feMergeNode")
    .attr("in", "coloredBlur");
  femerge.append("feMergeNode")
    .attr("in", "SourceGraphic");

  // 绘制节点
  const node = svg.append("g")
    .selectAll(".node")
    .data(nodes)
    .enter()
    .append("g")
    .attr("class", "node")
    .call(d3.drag()
      .on("start", dragstarted)
      .on("drag", dragged)
      .on("end", dragended))
    .on("mouseover", handleMouseOver)
    .on("mouseout", handleMouseOut)

  // 添加圆形节点
  node.append("circle")
    .attr("r", d => d.r)
    .attr("fill", "#1E3A8A")
    .attr("stroke", "#fff")
    .attr("stroke-width", 2)
    .attr("filter", "url(#glow)")

  // 添加文本标签
  node.append("text")
    .attr("dy", 5)
    .attr("text-anchor", "middle")
    .text(d => d.id)
    .attr("fill", "#fff")
    .attr("font-size", "12px")

  // 更新力导向图
  simulation.on("tick", () => {
    link
      .attr("x1", d => d.source.x)
      .attr("y1", d => d.source.y)
      .attr("x2", d => d.target.x)
      .attr("y2", d => d.target.y)

    node
      .attr("transform", d => `translate(${d.x},${d.y})`)
  })

  // 拖拽事件处理函数
  function dragstarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart()
    d.fx = d.x
    d.fy = d.y
  }

  function dragged(event, d) {
    d.fx = event.x
    d.fy = event.y
  }

  function dragended(event, d) {
    if (!event.active) simulation.alphaTarget(0)
    d.fx = null
    d.fy = null
  }

  // 保持图谱持续轻微运动
  simulation.alphaTarget(0.01).alphaDecay(0.005)

  // 鼠标悬停效果
  function handleMouseOver(event, d) {
    d3.select(this).select("circle")
      .transition()
      .duration(300)
      .attr("r", d.r * 1.2)
      .attr("fill", "#2563EB")
      .attr("filter", "url(#glow)")
  }

  function handleMouseOut(event, d) {
    d3.select(this).select("circle")
      .transition()
      .duration(300)
      .attr("r", d.r)
      .attr("fill", "#1E3A8A")
      .attr("filter", "url(#glow)")
  }
}
</script>

<style scoped>
.course-knowledge-map-container {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.knowledge-map {
  flex: 1;
  background-color: #f9f9f9;
  border-radius: 8px;
  overflow: hidden;
  min-height: 500px;
}
</style>