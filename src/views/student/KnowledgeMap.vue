<template>
  <div class="knowledge-map-container">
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

  // 设置节点数据
  const nodes = [
    { id: "数据结构", group: 1, r: 45 },
    { id: "算法设计", group: 1, r: 42 },
    { id: "计算机组成原理", group: 2, r: 48 },
    { id: "操作系统", group: 2, r: 46 },
    { id: "计算机网络", group: 3, r: 44 },
    { id: "数据库系统", group: 3, r: 43 },
    { id: "编译原理", group: 4, r: 40 },
    { id: "软件工程", group: 4, r: 45 },
    { id: "人工智能", group: 5, r: 50 },
    { id: "机器学习", group: 5, r: 47 }
  ]

  // 设置连接数据
  const links = [
    { source: "数据结构", target: "算法设计" },
    { source: "数据结构", target: "数据库系统" },
    { source: "算法设计", target: "人工智能" },
    { source: "计算机组成原理", target: "操作系统" },
    { source: "操作系统", target: "计算机网络" },
    { source: "计算机网络", target: "数据库系统" },
    { source: "编译原理", target: "计算机组成原理" },
    { source: "软件工程", target: "数据库系统" },
    { source: "人工智能", target: "机器学习" }
  ]

  // 创建SVG元素
  const svg = d3.select(knowledgeMapRef.value)
    .append("svg")
    .attr("width", width)
    .attr("height", height)

  // 创建力导向图
  simulation = d3.forceSimulation(nodes)
    .force("link", d3.forceLink(links).id(d => d.id).distance(200))
    .force("charge", d3.forceManyBody().strength(-200))
    .force("center", d3.forceCenter(width / 2, height / 2))
    .force("collision", d3.forceCollide().radius(d => d.r + 15))
    // 添加更强的边界力，限制节点在可视区域内
    .force("x", d3.forceX(width / 2).strength(0.12))
    .force("y", d3.forceY(height / 2).strength(0.12))
    // 减慢速度
    .velocityDecay(0.3)

  // 绘制连接线
  const link = svg.append("g")
    .selectAll("line")
    .data(links)
    .join("line")
    .attr("stroke", "#4db8ff")
    .attr("stroke-opacity", 0.6)
    .attr("stroke-width", 1.5)
    .attr("stroke-dasharray", "5,5")

  // 绘制节点
  const node = svg.append("g")
    .selectAll("g")
    .data(nodes)
    .join("g")
    .call(d3.drag()
      .on("start", dragstarted)
      .on("drag", dragged)
      .on("end", dragended))
    .on("mouseover", handleMouseOver)
    .on("mouseout", handleMouseOut)
  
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
  
  // 添加圆形
  node.append("circle")
    .attr("r", d => d.r)
    .attr("fill", "#0a3b66")
    .attr("stroke", "#4db8ff")
    .attr("stroke-width", 2)
    .attr("class", "node-circle")
    
  // 添加文本标签
  node.append("text")
    .text(d => d.id)
    .attr("text-anchor", "middle")
    .attr("dy", ".35em")
    .attr("fill", "#fff")
    .attr("font-size", "10px")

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
    if (!event.active) simulation.alphaTarget(0.01) // 保持低强度的运动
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
      .attr("fill", "#0d4b82")
      .attr("filter", "url(#glow)")
  }

  function handleMouseOut(event, d) {
    d3.select(this).select("circle")
      .transition()
      .duration(300)
      .attr("r", d.r)
      .attr("fill", "#0a3b66")
      .attr("filter", null)
  }
}
</script>

<style scoped>
.knowledge-map-container {
  width: 100%;
  height: 100vh;
  position: relative;
  overflow: hidden;
}

.title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 20px;
  text-align: center;
}

.knowledge-map {
  width: 100%;
  height: 100%;
  background-color: #f9f9f9;
  border-radius: 8px;
  overflow: hidden;
}
</style>