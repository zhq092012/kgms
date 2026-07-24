<template>
  <div class="relation-graph-container">
    <div id="graphContainer" ref="graphContainer" class="graph-canvas">
      <div class="legend" v-if="hasLegend && legendData.nodes && legendData.nodes.length > 0 && showLegend">
        <el-tag
          class="tag"
          v-for="legend in legendArray"
          :key="legend.id"
          :color="legend.style?.fill"
          @click="activeCategory(legend)"
          >{{ legend.label && String(legend.label).substring(0, 8) }}</el-tag
        >
      </div>

      <div v-if="hasContextMenu" id="contextMenu">
        <ul v-html="menusComputed"></ul>
      </div>
    </div>
    <template class="toolbar">
      <ul>
        <li code="undo" v-if="toolbars && toolbars.includes('undo')">
          <el-tooltip effect="dark" content="撤销" placement="top">
            <el-button type="primary" circle :icon="ArrowLeft" />
          </el-tooltip>
        </li>
        <li code="redo" v-if="toolbars && toolbars.includes('redo')">
          <el-tooltip effect="dark" content="重做" placement="top">
            <el-button type="primary" circle :icon="ArrowRight" />
          </el-tooltip>
        </li>
        <li code="zoomin" v-if="toolbars && toolbars.includes('zoomin')">
          <el-tooltip effect="dark" content="缩小" placement="top">
            <el-button type="primary" circle :icon="ZoomOut" />
          </el-tooltip>
        </li>
        <li code="zoomout" v-if="toolbars && toolbars.includes('zoomout')">
          <el-tooltip effect="dark" content="放大" placement="top">
            <el-button type="primary" circle :icon="ZoomIn" />
          </el-tooltip>
        </li>
        <li code="autozoom" v-if="toolbars && toolbars.includes('autozoom')">
          <el-tooltip effect="dark" content="居中显示" placement="top">
            <el-button type="primary" circle :icon="Monitor" />
          </el-tooltip>
        </li>
        <li code="clear" v-if="toolbars && toolbars.includes('clear')">
          <el-tooltip effect="dark" content="清空" placement="top">
            <el-button type="primary" circle :icon="Delete" />
          </el-tooltip>
        </li>
        <li code="snaps" v-if="toolbars && toolbars.includes('snaps')">
          <el-tooltip effect="dark" content="快照" placement="top">
            <el-button type="primary" circle :icon="Postcard" />
          </el-tooltip>
        </li>
        <li code="layout" v-if="toolbars && toolbars.includes('layout')">
          <el-tooltip effect="dark" content="布局" placement="top">
            <el-popover placement="bottom" title="" width="200" trigger="click">
              <template #reference>
                <el-button type="primary" circle :icon="CopyDocument" />
              </template>
              <div
                style="
                  display: grid;
                  gap: 5px;
                  grid-template-columns: repeat(2, 1fr);
                  justify-self: flex-end;
                  justify-items: flex-end;
                "
              >
                <el-button
                  type="primary"
                  plain
                  round
                  size="small"
                  style="width: 80px"
                  v-for="(layout, index) in layouts"
                  :key="index"
                  @click="switchLayout(layout.value)"
                  >{{ layout.label }}</el-button
                >
              </div>
            </el-popover>
          </el-tooltip>
        </li>
        <li code="filter" v-if="toolbars && toolbars.includes('filter')">
          <el-tooltip effect="dark" content="筛选" placement="top">
            <el-button type="primary" circle :icon="Filter" />
          </el-tooltip>
        </li>
        <li code="addnode" v-if="toolbars && toolbars.includes('addnode')">
          <el-tooltip effect="dark" content="添加实体" placement="top">
            <el-button type="primary" circle :icon="Plus" />
          </el-tooltip>
        </li>
        <li code="addedge" v-if="toolbars && toolbars.includes('addedge')">
          <el-tooltip effect="dark" content="添加关系" placement="top">
            <el-button type="primary" circle :icon="Connection" />
          </el-tooltip>
        </li>
        <li code="search" v-if="toolbars && toolbars.includes('search')">
          <el-tooltip effect="dark" content="节点搜索" placement="top">
            <el-button type="primary" circle :icon="Search" />
          </el-tooltip>
        </li>
        <li code="reset" v-if="toolbars && toolbars.includes('reset')">
          <el-tooltip effect="dark" content="重置" placement="top">
            <el-button type="primary" circle :icon="RefreshLeft" />
          </el-tooltip>
        </li>
        <li code="expand" v-if="toolbars && toolbars.includes('expand')">
          <el-tooltip effect="dark" content="节点拓展" placement="top">
            <el-button type="primary" circle :icon="More" />
          </el-tooltip>
        </li>
        <li code="path" v-if="toolbars && toolbars.includes('path')">
          <el-tooltip effect="dark" content="路径查找" placement="top">
            <el-button type="primary" circle :icon="Location" />
          </el-tooltip>
        </li>
        <li code="social" v-if="toolbars && toolbars.includes('social')">
          <el-tooltip effect="dark" content="社群发现" placement="top">
            <el-button type="primary" circle :icon="User" />
          </el-tooltip>
        </li>
        <li code="logic" v-if="toolbars && toolbars.includes('logic')">
          <el-tooltip effect="dark" content="节点推理" placement="top">
            <el-button type="primary" circle :icon="Opportunity" />
          </el-tooltip>
        </li>
        <li code="history" v-if="toolbars && toolbars.includes('history')">
          <el-tooltip effect="dark" content="历史记录" placement="top">
            <el-button type="primary" circle :icon="Clock" />
          </el-tooltip>
        </li>
        <li code="prop" v-if="toolbars && toolbars.includes('prop')">
          <el-switch
            v-model="showProperty"
            size="large"
            inline-prompt
            active-text="展示属性"
            inactive-text="不展示属性"
          />
        </li>
        <li code="legend" v-if="toolbars && hasLegend">
          <el-switch v-model="showLegend" size="large" inline-prompt active-text="显示图例" inactive-text="隐藏图例" />
        </li>
        <li code="mode" v-if="toolbars && toolbars.includes('mode')">
          <el-switch
            v-model="isEdit"
            size="large"
            inline-prompt
            active-text="编辑"
            inactive-text="只读"
            @change="setGraphMode"
          />
        </li>
        <li code="limit" v-if="toolbars && toolbars.includes('limit')">
          <el-text>显示条数：</el-text>
          <el-input-number v-model="limit" :min="1" :max="20000" @change="showLimitChange" :step="1000" />
        </li>
      </ul>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed, nextTick, reactive } from 'vue'
import G6, { Graph } from '@antv/g6'
import type { EdgeConfig, GraphData, IEdge, Item, LayoutConfig, NodeConfig } from '@antv/g6'
import {
  Filter,
  Plus,
  Search,
  More,
  Location,
  User,
  Opportunity,
  ArrowLeft,
  ArrowRight,
  Delete,
  Postcard,
  CopyDocument,
  ZoomIn,
  ZoomOut,
  Monitor,
  Connection,
  Clock,
  RefreshLeft,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getG6Layout, mapNodeSize, processParallelEdges } from '@/utils/func/g6'
const graph = ref<Graph | null>(null)
const graphContainer = ref<HTMLDivElement>()
const selectedNode = ref<NodeConfig>()
const selectedEdge = ref<EdgeConfig>()
const layouts = [
  {
    label: '力导向布局',
    value: 'fruchterman',
  },
  {
    label: '环形布局',
    value: 'circular',
  },
  {
    label: '同心圆布局',
    value: 'concentric',
  },
  {
    label: '网格布局',
    value: 'grid',
  },
  {
    label: '辐射布局',
    value: 'radial',
  },
]
const showLegend = ref(true)
const toggleShowLegend = () => {
  showLegend.value = !showLegend.value
}
const switchLayout = (layoutName: string) => {
  const layout = getG6Layout(layoutName)
  graph.value?.updateLayout(layout)
  graph.value?.render()
}
// Props
interface IProps {
  hasToolBar?: boolean
  toolbars?: string[]
  hasContextMenu?: boolean
  menus?: string[]
  graphData?: GraphData
  hasLegend?: boolean
  legendData?: GraphData
  layout?: LayoutConfig
  showProperties?: boolean
}
const props = withDefaults(defineProps<IProps>(), {
  toolbar: false,
  hasContextMenu: false,
  menus: () => [],
  tooltip: false,
  hasLegend: false,
  graphData: () => {
    return { nodes: [], edges: [], combos: [] } as GraphData
  },
  legendData: () => {
    return { nodes: [], edges: [], combos: [] } as GraphData
  },
  layout: () => {
    return getG6Layout('fruchterman') as Record<string, any>
  },
  showProperties: false,
})
// 图例增加ALL
const legendArray = ref<NodeConfig[]>([])
watch(
  () => props.legendData,
  (newData) => {
    const legendAll: NodeConfig[] = [{ id: 'all', label: '全部' }]
    if (newData && newData.nodes) {
      legendArray.value = legendAll.concat(newData.nodes)
    } else {
      legendArray.value = []
    }
  }
)

//Emits
const emit = defineEmits<{
  (e: 'switchType', type: string): void
  (e: 'addEdge', edge: IEdge): void
  (e: 'addproperty', item: Item): void
  (e: 'viewproperty', item: Item): void
  (e: 'showLimitChange', value: number): void
}>()

// 图谱显示条数
const limit = ref(1000)
// 图谱显示条数改变
const showLimitChange = (value: number | undefined) => {
  if (value) {
    emit('showLimitChange', value)
  }
}
// 平移graph
const translateToCenter = (graph: Graph) => {
  // 记录当前缩放比例（例如初始为1）
  const originalZoom = graph.getZoom()

  // 调用 fitView 并获取其计算后的参数
  const { minX, minY, width, height } = graph?.getGroup().getCanvasBBox()

  // 计算 fitView 的平移逻辑
  const viewCenter = {
    x: graph?.getWidth() / 2,
    y: graph?.getHeight() / 2,
  }
  const graphCenter = {
    x: minX + width / 2,
    y: minY + height / 2,
  }

  // 计算平移量
  const dx = viewCenter.x - graphCenter.x * originalZoom
  const dy = viewCenter.y - graphCenter.y * originalZoom

  // 直接应用平移（不改变缩放）
  graph.translate(dx, dy)
  graph.paint()
}
// 是否展示属性
const showProperty = ref(false)
// 是否显示属性面板
const showPeropertyPanel = defineModel()
watch(showProperty, (newVal) => {
  showPeropertyPanel.value = newVal
  const height = graphContainer.value?.clientHeight
  const width = graphContainer.value?.clientWidth
  if (height && width) {
    if (newVal) {
      graph.value?.changeSize(width - 500, height)
    } else {
      graph.value?.changeSize(width + 500, height)
    }

    graph.value?.fitView(50)
  }
})
// 设置编辑模式
const isEdit = ref(false)
watch(isEdit, () => setGraphMode())
// 设置Graph Mode
const setGraphMode = () => {
  if (isEdit.value) {
    graph?.value?.setMode('edit')
  } else {
    graph?.value?.setMode('default')
  }
}

// 定义工具栏
const toolbar = new G6.ToolBar({
  container: graphContainer.value,
  getContent: () => {
    return document.querySelector('.toolbar') as HTMLDivElement
  },
  handleClick: (code, graph) => {
    if (code === 'undo') {
      // 自定义 undo
      toolbar.undo()
    } else if (code === 'redo') {
      toolbar.redo()
    } else if (code === 'zoomin') {
      toolbar.zoomIn()
    } else if (code === 'zoomout') {
      toolbar.zoomOut()
    } else if (code === 'autozoom') {
      toolbar.autoZoom()
    } else if (code === 'clear') {
      graph.clear()
      emit('switchType', 'clear')
    } else if (code === 'snaps') {
      emit('switchType', 'snapshot')
    } else if (code === 'layout') {
      emit('switchType', 'layout')
    } else if (code === 'filter') {
      emit('switchType', 'filter')
    } else if (code === 'addnode') {
      emit('switchType', 'addnode')
    } else if (code === 'addedge') {
      isEdit.value = true
    } else if (code === 'search') {
      emit('switchType', 'search')
    } else if (code === 'reset') {
      emit('switchType', 'reset')
    } else if (code === 'history') {
      emit('switchType', 'history')
    } else if (code === 'expand') {
      emit('switchType', 'nodeexpand')
    } else if (code === 'path') {
      emit('switchType', 'pathsearch')
    } else if (code === 'social') {
      emit('switchType', 'social')
    } else if (code === 'logic') {
      emit('switchType', 'logic')
    } else {
      // 其他操作保持默认不变
      toolbar.handleDefaultOperator(code)
    }
  },
})
// 计算右键菜单
const menusComputed = computed(() => {
  let menustr = ``
  if (props.menus?.includes('expand')) {
    menustr += `<li style='cursor:pointer;' code='expand'>节点拓展</li>`
  }
  if (props.menus?.includes('path')) {
    menustr += `<li style='cursor:pointer;' code='path'>路径查找</li>`
  }
  if (props.menus?.includes('view')) {
    menustr += `<li style='cursor:pointer;' code='view'>查看</li>`
  }
  if (props.menus?.includes('remove')) {
    menustr += `<li style='cursor:pointer;' code='remove'>移除</li>`
  }
  if (props.menus?.includes('addproperty')) {
    menustr += `<li style='cursor:pointer;' code='addproperty'>添加属性</li>`
  }
  if (props.menus?.includes('viewproperty')) {
    menustr += `<li style='cursor:pointer;' code='viewproperty'>查看属性</li>`
  }
  return menustr
})

//节点拓展
const handleNodeExpand = (item: Item) => {
  graph.value?.getNodes().forEach((node) => {
    graph.value?.setItemState(node, 'selected', false)
  })
  //选中
  graph.value?.setItemState(item, 'selected', true)
  emit('switchType', 'nodeexpand')
}
//路径查找
const handleNodePath = (item: Item) => {
  graph.value?.getNodes().forEach((node) => {
    graph.value?.setItemState(node, 'selected', false)
  })
  //选中
  graph.value?.setItemState(item, 'selected', true)
  emit('switchType', 'pathsearch')
}
//查看
const handleNodeView = (item: Item) => {
  graph.value?.getNodes().forEach((node) => {
    graph.value?.setItemState(node, 'selected', false)
  })
  selectedNode.value = item.getModel() as NodeConfig
  //选中
  graph.value?.setItemState(item, 'selected', true)
  // 展示节点信息
  emit('switchType', 'node')
}
//移除
const removeGraphItem = (item: Item) => {
  graph.value?.removeItem(item, false)
  emit('switchType', 'removeItem')
}

// 添加属性
const handleAddProperty = (item: Item) => {
  graph.value?.getNodes().forEach((item) => {
    item.setState('selected', false)
  })
  item.setState('selected', true)
  selectedNode.value = item.getModel() as NodeConfig
  emit('addproperty', item)
}
// 查看属性
const handleViewProperty = (item: Item) => {
  graph.value?.getNodes().forEach((item) => {
    item.setState('selected', false)
  })
  item.setState('selected', true)
  selectedNode.value = item.getModel() as NodeConfig
  emit('viewproperty', item)
}

const lineDash = [4, 2, 1, 2]
// 右键菜单点击的对象
let currentItem: Item
const showCtxMenu = ref(false)
const initGraph = () => {
  if (!graphContainer.value) return
  if (graph.value) {
    graph.value.destroy()
  }
  const width = graphContainer.value.scrollWidth || 800
  const height = graphContainer.value.scrollHeight || 500
  graph.value = new G6.Graph({
    container: graphContainer.value,
    width,
    height,
    modes: {
      default: [
        {
          type: 'drag-node',
        },
        {
          type: 'drag-canvas',
          enableOptimize: true,
        },
        {
          type: 'zoom-canvas',
          enableOptimize: true,
          optimizeZoom: 0.9,
        },
        'click-select',
      ],
      edit: [{ type: 'create-edge', trigger: 'drag' }],
    },
    plugins: [props.hasToolBar ? toolbar : ''],
    defaultNode: {
      style: {
        fill: '#5B8bb9',
        stroke: '#5B8FF9',
        lineWidth: 0.5,
      },
      labelCfg: {
        position: 'bottom',
        offset: props.layout.type === 'fruchterman' ? 1 : 2,
        style: {
          fill: '#eee',
          fontSize: props.layout.type === 'fruchterman' ? 1 : 5,
        },
      },
    },
    defaultEdge: {
      style: {
        lineWidth: props.layout.type === 'fruchterman' ? 0.1 : 0.5,
        endArrow:
          props.layout.type === 'fruchterman'
            ? {
                path: G6.Arrow.triangle(0.5, 0.8, 0.2),
                d: 0,
              }
            : {
                path: G6.Arrow.triangle(1.2, 2, 0.2),
                d: 0,
              },
        stroke: '#ccc',
      },
      type: 'line',
      labelCfg: {
        autoRotate: true,
        refY: props.layout.type === 'fruchterman' ? 1 : 5,
        offset: props.layout.type === 'fruchterman' ? 1 : 2,
        style: {
          fill: '#eee',
          fontSize: props.layout.type === 'fruchterman' ? 1 : 5,
        },
      },
    },
    layout: props.layout,
    // 节点选中样式
    nodeStateStyles: {
      selected: {
        fill: '#61DDAA',
        stroke: '#ff0',
        lineWidth: 1,
      },
      highlight: {
        fill: '#7262FD',
        stroke: '#ff0',
        lineWidth: 1,
      },
      activeByLegend: {
        lineWidth: 1,
        strokeOpacity: 0.5,
      },
      inactiveByLegend: {
        opacity: 0.5,
      },
    },
    edgeStateStyles: {
      selected: {
        stroke: '#ff0',
        lineWidth: 1,
      },
      highlight: {
        stroke: '#F08BB4',
        lineWidth: 1,
        lineDash: lineDash,
      },
    },
  })

  // 渲染完成筛选
  graph.value?.on('afterrender', () => {
    emit('switchType', 'filterNode')
  })
  // 选中节点
  graph.value?.on('node:click', (e) => {
    if (e.item) {
      graph.value?.setItemState(e.item, 'selected', true)
    }
    //设置选中的节点
    selectedNode.value = e.item?.getModel() as NodeConfig
    // 查看属性模式
    if (showProperty.value || props.showProperties) {
      handleViewProperty(e.item as Item)
    }
  })
  // 选中关系
  graph.value?.on('edge:click', (e) => {
    if (e.item) {
      graph.value?.setItemState(e.item, 'selected', true)
      graph.value?.setItemState(e.item, 'active', false)
    }
    selectedEdge.value = e.item?.getModel() as EdgeConfig
  })

  //右键菜单
  graph.value.on('contextmenu', (ev) => {
    ev.preventDefault() // 阻止原生右键
    if (ev.target && ev.target.isCanvas && ev.target.isCanvas()) {
      const menu = document.getElementById('contextMenu')
      if (menu) {
        menu.style.display = 'none'
      }
      graph.value?.getNodes().forEach((node) => {
        graph.value?.setItemState(node, 'selected', false)
      })
      graph.value?.getEdges().forEach((edge) => {
        graph.value?.setItemState(edge, 'selected', false)
      })
    }
    const item = ev.item
    if (!item) return
    currentItem = item
    const menu = document.getElementById('contextMenu')
    if (menu) {
      menu.style.left = ev.canvasX + 'px'
      menu.style.top = ev.canvasY + 'px'
      menu.style.display = 'block'
    }
    showCtxMenu.value = true
  })

  graph.value.on('combo:dragstart', () => {
    console.log(graph.value?.save())
  })

  // 添加边
  graph.value.on('aftercreateedge', (evt) => {
    console.log(evt)
    // 对所有的边重新计算偏移量
    const edges = graph.value?.save().edges as EdgeConfig[]
    processParallelEdges(edges)
    graph.value?.getEdges().forEach((edge, i) => {
      graph.value?.updateItem(edge, {
        curveOffset: edges[i].curveOffset,
        curvePosition: edges[i].curvePosition,
      })
    })
    const edge = evt.edge as IEdge
    //添加操作栈
    ElMessageBox.prompt('请输入关系名称', '', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
    })
      .then(({ value }) => {
        if (value) {
          edge?.update({ label: value })
          emit('addEdge', edge)
        }
      })
      .catch(() => {
        graph.value?.removeItem(edge)
        ElMessage.warning('用户取消输入')
      })
  })
}

watch(
  () => props.graphData,
  () => {
    if (props.graphData) {
      loadGraphData()
    }
  }
)
function loadGraphData() {
  const nodes = props.graphData.nodes
  const edges = props.graphData.edges
  if (nodes && edges) {
    if (props.layout.type === 'fruchterman') {
      nodes.forEach((node: any) => {
        if (!node.labelCfg) {
          node.labelCfg = {}
        }
        node.labelCfg.style = {
          fontSize: 1.3,
        }
        node.degree = 0
        edges.forEach((edge) => {
          if (edge.source === node.id || edge.target === node.id) {
            node.degree++
          }
        })
      })

      mapNodeSize(nodes, 'degree', [1, 15])
    }
    processParallelEdges(edges)
    graph.value?.read({ nodes, edges })
    graph.value?.layout()
  }
}
onMounted(() => {
  nextTick(() => {
    initGraph()

    // 绑定右键点击事件
    bindContextMenuEvent()
  })
})
const bindContextMenuEvent = () => {
  const menu = document.getElementById('contextMenu')
  if (menu) {
    menu.addEventListener('click', (e) => {
      const type = (e.target as HTMLDivElement).getAttribute('code')
      switch (type) {
        case 'expand':
          handleNodeExpand(currentItem)
          break
        case 'path':
          handleNodePath(currentItem)
          break
        case 'view':
          handleNodeView(currentItem)
          break
        case 'remove':
          removeGraphItem(currentItem)
          break
        case 'addproperty':
          handleAddProperty(currentItem)
          break
        case 'viewproperty':
          handleViewProperty(currentItem)
          break
        default:
          break
      }

      // 4. 用完清空 + 隐藏菜单
      menu.style.display = 'none'
    })
  }
}
const activeLegends = reactive<string[]>(['全部'])
watch(
  () => props.legendData,
  () => {}
)
const activeCategory = (legend: NodeConfig) => {
  if (legend.label === '全部') {
    graph.value?.getNodes().forEach((node) => {
      node.show()
    })
    graph.value?.getEdges().forEach((edge) => {
      edge.show()
    })
    return
  }
  const category = legend.id
  if (!activeLegends.includes(category)) {
    activeLegends.push(category)
  }

  const showNodeIds: string[] = []
  graph.value?.getNodes().forEach((node) => {
    if (activeLegends.includes(node.getModel().category as string)) {
      node.show()
      showNodeIds.push(String(node.getModel().id))
    } else {
      node.hide()
    }
  })
  graph.value?.getEdges().forEach((edge) => {
    const target = edge.getModel().target
    const source = edge.getModel().source
    if (showNodeIds.includes(String(target)) && showNodeIds.includes(String(source))) {
      edge.show()
    } else {
      edge.hide()
    }
  })
}
// 暴露方法
defineExpose({ graph, selectedNode, removeGraphNode: removeGraphItem, translateToCenter, toggleShowLegend })
</script>

<style lang="scss" scoped>
.relation-graph-container {
  width: 100%;
  height: 100%;
  overflow: hidden;

  .graph-canvas {
    width: 100%;
    height: 100%;
    position: relative;
    .legend {
      width: 100%;
      max-height: 200px;
      overflow-y: auto;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      position: absolute;
      bottom: 0px;
      left: 0px;

      .tag {
        width: 90px;

        &:hover {
          cursor: pointer;
        }
      }

      :deep(.atlas-app-tag__content) {
        color: #fff;
      }
    }

    .graph-name {
      width: 98.8%;
      position: absolute;
      top: 0;
      text-align: center;
      background: var(--nav-bar-background);
      height: 40px;
      line-height: 40px;
      border-radius: 5px;
    }
    :deep(.g6-component-toolbar) {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border: none;
      background: var(--nav-bar-background);
      li:not([code='limit']) {
        width: 60px;
        display: inline-flex;
        align-items: center;
      }

      li[code='mode'],
      li[code='prop'],
      li[code='legend'] {
        width: 100px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      li[code='limit'] {
        width: 240px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
    }
    #contextMenu {
      position: absolute;
      padding: 10px;
      background-color: rgba(255, 255, 255, 0.9);
      border: 1px solid #e2e2e2;
      border-radius: 4px;
      font-size: 12px;
      color: #1d1d1d;
      display: none;
      ul {
        margin: 0;
        padding: 0;
        width: 100px;
        list-style-type: none;
      }
    }
    :deep(.g6-legend-container) {
      width: 200px;
    }
  }
}
</style>
