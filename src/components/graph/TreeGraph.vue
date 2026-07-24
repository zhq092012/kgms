<template>
  <div class="relation-graph">
    <div ref="graphContainer" class="graph-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import G6, { TreeGraph, type EdgeConfig, type Item, type TreeGraphData } from '@antv/g6'
import type { OntologyEdge } from '@/types/ontology-manage'

interface Props {
  data: TreeGraphData | null
  extraEdges: OntologyEdge[] | null
  layout: Record<string, any>
  anchorPoints?: number[][] | null
}
const props = defineProps<Props>()

interface Emits {
  (e: 'switchType', type: string): void
  (e: 'contextMenuClick', item: Item): void
}
//Emits
const emit = defineEmits<Emits>()
const graphContainer = ref<HTMLElement>()
const graph = ref<TreeGraph | null>(null)
// 实例化 Menu 插件
const menu = new G6.Menu({
  itemTypes: ['node'],
  getContent(e) {
    // e.domEvent 为原生事件
    if (e) {
      // 获取鼠标坐标
      const { clientX, clientY } = e
      // 设置菜单位置
      const menuDom = document.querySelector('.g6-component-contextmenu') as HTMLDivElement
      if (menuDom) {
        menuDom.style.left = `${clientX}px`
        menuDom.style.top = `${clientY}px`
        menuDom.style.position = 'fixed'
      }
    }
    const outDiv = document.createElement('div')
    outDiv.style.width = '120px'
    outDiv.innerHTML = `<ul style='list-style-type: none; display:flex;flex-direction:column;font-size:14px;font-weight:bold;gap:10px;align-items:flex-start;padding-left: 30px;'>
      <li style='cursor:pointer;' code='addProperty'>添加属性</li>
      <li style='cursor:pointer;' code='showProperty'>查看属性</li>
      <li style='cursor:pointer;' code='addchildren'>添加节点</li>
      <li style='cursor:pointer;' code='removechildren'>移除节点</li>
    </ul>`
    return outDiv
  },
  async handleMenuClick(target: HTMLElement, item: Item) {
    const type = target.getAttribute('code')
    switch (type) {
      case 'addProperty':
        await addNodeProperty(target, item)
        break
      case 'showProperty':
        await viewNodeProperty(target, item)
        break

      default:
        break
    }
  },
})

const addNodeProperty = async (target: HTMLElement, item: Item) => {
  console.log(target, item)
  emit('contextMenuClick', item)
}
const viewNodeProperty = async (target: HTMLElement, item: Item) => {
  console.log(target, item)
}
// 初始化图表
const initGraph = () => {
  if (!graphContainer.value) return

  graph.value = new G6.TreeGraph({
    fitView: true,
    container: graphContainer.value,
    width: graphContainer.value.clientWidth,
    height: graphContainer.value.clientHeight,
    modes: {
      default: ['drag-canvas', 'drag-node', 'zoom-canvas'],
    },
    plugins: [menu],
    defaultNode: {
      size: 60,
      anchorPoints: [
        [0, 0.5],
        [1, 0.5],
      ],
      style: {
        fill: '#5F95FF',
        stroke: '#5F95FF',
        lineWidth: 3,
      },
      labelCfg: {
        style: {
          fill: '#fff',
        },
      },
    },
    defaultEdge: {
      type: 'line',
      style: {
        lineWidth: 2,
        endArrow: true,
        stroke: '#ccc',
      },
      labelCfg: {
        autoRotate: true,
        style: {
          fill: '#ccc',
          background: {
            fill: 'rgb(96,104,106)',
            padding: [4, 4, 2, 4],
            radius: 2,
          },
        },
      },
    },
    layout: props.layout,
    nodeStateStyles: {
      selected: {
        fill: '#61DDAA',
        stroke: '#ff0',
        lineWidth: 10,
      },
      highlight: {
        fill: '#7262FD',
        stroke: '#ff0',
        lineWidth: 10,
      },
    },
  })
  // 选中节点
  graph.value?.on('node:click', (e) => {
    graph.value?.getNodes().forEach((node) => {
      graph.value?.setItemState(node, 'selected', false)
    })
    if (e.item) {
      graph.value?.setItemState(e.item, 'selected', true)
    }
  })
  // 节点点击事件
  graph.value.on('node:dblclick', (evt) => {
    const node = evt.item!
    const model = node.getModel() as TreeGraphData

    // 切换折叠状态
    if (model.children) {
      graph.value!.updateItem(node, {
        collapsed: !model.collapsed,
      })
      // 手动触发布局更新
      graph.value!.layout()
    }
  })
  if (props.data) {
    graph.value.data(props.data)
    graph.value.render()
    graph.value.fitView()
  }
}
watch([() => props.data, () => props.extraEdges], ([newData, newEdges]) => {
  if (newData) {
    graph.value?.changeData(newData)
  }
  if (newEdges) {
    newEdges.forEach((edge) => {
      const _edge: EdgeConfig = {
        source: String(edge.headClassId),
        target: String(edge.tailClassId),
        label: edge.relationName,
        type: 'cubic-horizontal',
        style: {
          stroke: '#eaff8f',
          lineWidth: 2,
          endArrow: true,
        },
      }
      const nodeHead = graph.value?.findById(String(edge.headClassId))
      const nodeTail = graph.value?.findById(String(edge.tailClassId))
      if (nodeHead) {
        nodeHead.setState('highlight', true)
      }
      if (nodeTail) {
        nodeTail.setState('highlight', true)
      }
      graph.value?.addItem('edge', _edge)
    })
  }
})

// 暴露方法
defineExpose({ graph })
onMounted(() => {
  initGraph()
})

onBeforeUnmount(() => {
  graph.value?.destroy()
})
</script>

<style scoped>
.relation-graph {
  /* 新增容器样式 */
  width: 100%;
  height: 100%;

  .graph-container {
    /* 修改为相对定位 */
    width: 100%;
    height: 100%;
    overflow: hidden;
  }
}
</style>
