<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Graph, Shape } from '@antv/x6'
import { runLayout } from '@/utils/yum/DAG'

const container = ref<HTMLDivElement>()
let graph: Graph
interface Emit {
  (e: 'showProperty', data: string): void
}
const emit = defineEmits<Emit>()
onMounted(() => {
  const width = container.value?.clientWidth
  const height = container.value?.clientHeight
  graph = new Graph({
    container: container.value!,
    width: width,
    height: height,
    grid: true,
    panning: true,
    mousewheel: true,
    connecting: {
      // 1. 锚点：四周偏移 8px（可再加大）
      sourceAnchor: { name: 'left', args: { dx: 8 } },
      targetAnchor: { name: 'right', args: { dx: -8 } },

      // 2. 用圆角+偏移路由，线绕开节点
      router: {
        name: 'er',
        args: {
          offset: 24, // 距离节点外轮廓 24px
          direction: 'H', // 水平优先
        },
      },

      // 3. 禁止边直接穿过节点
      validateConnection({ sourceView, targetView }) {
        // 不允许自己连自己
        return sourceView !== targetView
      },
    },
  })
  /* ===== 5. 绑定点击事件 ===== */
  graph.on('node:click', ({ node }) => {
    // 取出挂在节点上的完整业务数据
    const json = JSON.stringify(node.getData(), null, 2)
    emit('showProperty', json)
  })
})
// 量字宽工具（复用同一个 canvas，性能更高）
const ruler = document.createElement('canvas').getContext('2d')!
ruler.font = 'bold 14px sans-serif' // 必须和节点 label 字体保持一致

/** 根据文字内容计算最小节点宽度 */
function calcWidth(text: string, min = 80, max = 300): number {
  const raw = ruler.measureText(text).width
  return Math.min(Math.max(Math.ceil(raw) + 24 * 2, min), max) // 24px 左右留白
}

// 创建节点
const createNode = (label: string, type: string, x: number, y: number, data: any = '') => {
  return graph?.addNode({
    shape: 'rect',
    x,
    y,
    width: calcWidth(label),
    height: 40,
    attrs: {
      body: {
        fill: getNodeColor(type),
        stroke: '#FFFFFF',
        strokeWidth: 1,
        rx: 4,
        ry: 4,
      },
      label: {
        text: label,
        fill: '#333',
        fontSize: 14,
        fontWeight: 'bold',
      },
    },
    data,
  })
}

// 创建边
const createEdge = (source: any, target: any) => {
  return new Shape.Edge({
    source: { cell: source },
    target: { cell: target },
    attrs: {
      line: {
        stroke: '#A3B1BF',
        strokeWidth: 2,
        targetMarker: {
          name: 'block',
          size: 6,
        },
      },
    },
  })
}

// 获取节点颜色
const getNodeColor = (type: string) => {
  const colors: Record<string, string> = {
    'if-else': '#F6BD16',
    start: '#5B8FF9',
    tool: '#30BF78',
    code: '#b7eb8f',
    answer: '#adc6ff',
    llm: '#ffa39e',
    assigner: '#91cc75',
  }
  return colors[type] || '#ECECCC'
}

// 渲染
function render(data: { nodes: any[]; edges: any[] }) {
  graph.clearCells()
  const positioned = runLayout(data.nodes, data.edges)
  const nodeMap = new Map<string, any>()
  for (const node of positioned.nodes!) {
    const _node = node as any
    const nodeNew = createNode(_node.label, _node.type, _node.x, _node.y, _node.data)
    nodeMap.set(_node.id, nodeNew)
  }
  for (const edge of positioned.edges!) {
    const sourceNode = nodeMap.get(edge.source)
    const targetNode = nodeMap.get(edge.target)
    if (sourceNode && targetNode) {
      graph.addEdge(createEdge(sourceNode, targetNode))
    }
  }
}

// 清除画布
function clear() {
  graph.clearCells()
}
// 导出方法
defineExpose({ render, clear })
</script>

<template>
  <div ref="container" class="flow-chart"></div>
</template>

<style scoped lang="scss">
.flow-chart {
  width: 100%;
  height: 100%;
}
</style>
