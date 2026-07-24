<!-- ERDesigner.vue -->
<template>
  <div class="wrap">
    <div id="container" ref="containerRef"></div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { Graph, Edge } from '@antv/x6'
import { register } from '@antv/x6-vue-shape'
import TableNode from './TableNode.vue'
import type { PDTable } from 'datamanage'
import type { FK } from '@/types/data-manage/er'
interface Props {
  pdTables: PDTable[]
  relations: FK[]
}
const props = defineProps<Props>()
register({ shape: 'table-node', width: 280, height: 180, component: TableNode })
let graph: Graph
const containerRef = ref<HTMLDivElement>()
function drawTables(tables: any[], fks: FK[]) {
  if (!graph) return
  // 清空已有图元，防止重复添加
  try {
    graph.clearCells()
  } catch (e) {
    // ignore
  }

  // 自动布局：简单网格布局，防止节点重叠。后续可以替换为 DagreLayout
  const count = tables.length
  const cols = Math.ceil(Math.sqrt(count))
  const spacingX = 340
  const spacingY = 220
  const offsetX = 40
  const offsetY = 40

  tables.forEach((t, idx) => {
    const col = idx % cols
    const row = Math.floor(idx / cols)
    const x = offsetX + col * spacingX
    const y = offsetY + row * spacingY
    graph.addNode({ id: t.id, shape: 'table-node', x, y, data: t })
  })

  // ③ 画外键连线（只读）
  fks.forEach((fk) => {
    // 确保关联节点已存在
    if (graph.getCellById(fk.fromTable) && graph.getCellById(fk.toTable)) {
      graph.addEdge({
        shape: 'fk-edge',
        source: { cell: fk.fromTable, port: fk.fromField }, // 从字段锚点出发
        target: { cell: fk.toTable, port: fk.toField },
      })
    }
  })

  // 适配画布视口
  try {
    graph.zoomToFit({ padding: 20, maxScale: 1 })
  } catch (e) {
    // ignore
  }
}
watch(
  () => props.pdTables,
  (newVal) => {
    if (newVal.length) {
      const tables = formatTableData(props.pdTables)
      if (tables && tables.length) {
        drawTables(tables, props.relations)
      }
    }
  },
  {
    deep: true,
    immediate: true,
  }
)
function formatTableData(tables: PDTable[]) {
  const tableArr: any[] = []
  tables.forEach((t) => {
    const table = {
      id: t.table,
      name: t.table,
      // x: 40,
      // y: 40,
      fields: t.columns.map((c) => ({
        name: c.name,
        type: c.type,
        pk: c.isPk,
        fk: c.isFk, //{ table: fkey?.toTable, field: fkey?.toField },
      })),
    }
    tableArr.push(table)
  })
  return tableArr
}
onMounted(() => {
  nextTick(() => {
    graph = new Graph({
      container: containerRef.value!,
      background: { color: '#f5f5f5' },
      grid: true,
      panning: true,
      mousewheel: true,
      interacting: true, // 只读，不拖动整个节点
      connecting: {
        // 允许从锚点拖线
        snap: true,
        allowBlank: false,
        highlight: true,
        createEdge(): Edge {
          return graph.createEdge({ shape: 'fk-edge' })
        },
      },
    })
    try {
      Graph.unregisterEdge('fk-edge')
    } catch (e) {
      // ignore if the edge isn't registered
    }
    // ① 注册外键边的“形状”
    Graph.registerEdge('fk-edge', {
      attrs: { line: { stroke: '#ffa940', strokeWidth: 2, targetMarker: { name: 'classic', size: 8 } } },
      router: { name: 'orth' },
      connector: { name: 'rounded' },
    })
  })
})
const disposeGraph = () => {
  graph.clearCells()
}
defineExpose({ disposeGraph })
</script>

<style scoped>
.wrap {
  display: flex;
  min-height: 765px;
}
#container {
  flex: 1;
}
</style>
