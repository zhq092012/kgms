<template>
  <div ref="pdcontainer" class="pd-container"></div>
</template>
<script setup lang="ts">
import { Graph, Cell, Shape } from '@antv/x6'
import { nextTick, onMounted, ref, watch } from 'vue'
const props = defineProps<{
  data: any[]
}>()
const pdcontainer = ref<HTMLElement | null>(null)
const LINE_HEIGHT = 24
const NODE_WIDTH = 250
Graph.registerPortLayout(
  'erPortPosition',
  (portsPositionArgs) => {
    return portsPositionArgs.map((_, index) => {
      return {
        position: {
          x: 0,
          y: (index + 1) * LINE_HEIGHT,
        },
        angle: 0,
      }
    })
  },
  true
)
Graph.registerNode(
  'er-rect',
  {
    inherit: 'rect',
    markup: [
      { tagName: 'rect', selector: 'body' },
      { tagName: 'rect', selector: 'headerBg' },
      { tagName: 'text', selector: 'label' },
    ],
    attrs: {
      body: {
        strokeWidth: 1,
        stroke: '#5F95FF',
        fill: '#EFF4FF',
        width: NODE_WIDTH,
      },
      headerBg: {
        width: NODE_WIDTH,
        height: LINE_HEIGHT,
        fill: '#5F95FF',
        stroke: '#5F95FF',
        x: 0,
        y: 0,
      },
      label: {
        fontWeight: 'bold',
        fill: '#ffffff',
        fontSize: 12,
        ref: 'headerBg',
        refX: NODE_WIDTH / 2,
        refY: LINE_HEIGHT / 2 + 1,
        textAnchor: 'middle',
        textVerticalAnchor: 'middle',
      },
    },
    ports: {
      groups: {
        list: {
          markup: [
            { tagName: 'rect', selector: 'portBody' },
            { tagName: 'text', selector: 'portNameLabel' },
            { tagName: 'text', selector: 'portTypeLabel' },
          ],
          attrs: {
            portBody: {
              width: NODE_WIDTH,
              height: LINE_HEIGHT,
              strokeWidth: 1,
              stroke: '#5F95FF',
              fill: '#EFF4FF',
              magnet: true,
            },
            portNameLabel: {
              ref: 'portBody',
              refX: 12,
              refY: 6,
              fontSize: 10,
            },
            portTypeLabel: {
              ref: 'portBody',
              refX: 240,
              refY: 6,
              fontSize: 10,
              textAnchor: 'end',
            },
          },
          position: 'erPortPosition',
        },
      },
    },
  },
  true
)
onMounted(() => {
  initGraph()
})
watch(
  () => props.data,
  (newVal) => {
    console.log(newVal)
    nextTick(() => {
      if (pdcontainer.value) {
        initGraph()
      }
    })
  },
  {
    deep: true,
  }
)

let graph: Graph
function initGraph() {
  if (props.data.length) {
    graph && graph.dispose(true)
    graph = new Graph({
      panning: true,
      mousewheel: {
        enabled: true,
        modifiers: ['ctrl', 'meta'],
      },
      container: pdcontainer.value as HTMLElement,
      connecting: {
        router: {
          name: 'er',
          args: {
            offset: 25,
            direction: 'H',
          },
        },
        createEdge() {
          return new Shape.Edge({
            attrs: {
              line: {
                stroke: '#A2B1C3',
                strokeWidth: 2,
              },
            },
          })
        },
      },
    })

    const layoutData = autoLayout(props.data.filter((item) => item.shape !== 'edge'))
    const cells: Cell[] = []
    layoutData.forEach((item) => {
      cells.push(graph.createNode(item))
    })
    props.data
      .filter((item) => item.shape === 'edge')
      .forEach((item) => {
        cells.push(graph.createEdge(item))
      })
    graph.resetCells(cells)
    graph.zoomToFit({ padding: 10, maxScale: 1 })
  } else {
    graph && graph.dispose(true)
  }
}
function disposeGraph() {
  graph && graph.dispose(true)
}
function autoLayout(data: any[]) {
  const gapX = 300,
    gapY = 320
  data.forEach((item, i) => {
    item.x = gapX * (i % 3) + 50
    item.y = gapY * Math.floor(i / 3) + 50
  })
  return data
}

defineExpose({ disposeGraph, initGraph })
</script>
<style lang="scss" scoped>
.pd-container {
  width: 100%;
  min-height: 700px;
}
</style>
