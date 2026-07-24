<template>
  <div class="container">
    <el-card>
      <div class="nav-bar">
        <div>
          <el-text size="large">图谱名称: {{ graphName }}</el-text>
        </div>
        <el-space :size="20">
          <el-segmented v-model="showSegmentModel" :options="showSegmentOptions" size="default">
            <template #default="scope">
              <div class="segment-item-box">
                <el-icon size="20">
                  <component :is="scope.item.icon"></component>
                </el-icon>
                <el-text>{{ scope.item.label }}</el-text>
              </div>
            </template>
          </el-segmented>
        </el-space>
      </div>
    </el-card>
    <div class="graph-container" v-show="showSegmentModel === 'graph'">
      <RelationGraph
        :graphData="graphData"
        ref="graphRef"
        :hasToolBar="true"
        :toolbars="toolbars"
        :hasContextMenu="false"
        :has-legend="true"
        :legendData="legendData"
        @switch-type="switchType"
        @viewproperty="showNodeProperty"
        v-model="showPeropertyPanel"
        @show-limit-change="showLimitChange"
        :layout="getG6Layout('force2')"
      />
      <el-card class="property-panel" v-if="showPeropertyPanel">
        <el-scrollbar class="property-panel-scroll">
          <div class="property-inner-panel">
            <div class="img-box" v-if="nodeProps.imgs">
              <img
                v-for="(img, index) in nodeProps.imgs.splice(0, 4)"
                :key="index"
                :src="img"
                alt=""
                srcset=""
                width="80"
                height="80"
              />
            </div>
            <div class="introduce-box" v-if="nodeProps.introduce">
              <el-text>{{ nodeProps.introduce }}</el-text>
            </div>
            <div class="keywords-box" v-if="nodeProps.tags">
              <el-tag type="success" v-for="(tag, index) in nodeProps.tags" :key="index">{{ tag }}</el-tag>
            </div>
            <div class="properties-box" v-if="nodeProps.properties">
              <el-descriptions border :column="1">
                <el-descriptions-item
                  v-for="([label, value], index) of Object.entries(nodeProps.properties as Object)"
                  :key="index"
                  :label="label"
                  >{{
                    label.includes('时间') || label.includes('日期') || label.includes('time') || label.includes('date')
                      ? dayjs(value).format('YYYY-MM-DD HH:mm:ss')
                      : value
                  }}</el-descriptions-item
                >
              </el-descriptions>
            </div>
          </div>
        </el-scrollbar>
      </el-card>
    </div>
    <div class="table-container" v-show="showSegmentModel === 'table'">
      <div class="tabcontent-table">
        <TableWithPage
          :table-data="tableData"
          :count="total"
          @load-page-data="loadTableData"
          table-title="候选图谱六元组数据"
        >
          <el-table-column prop="id" label="ID" width="100" />
          <el-table-column prop="head" label="头实体" />
          <el-table-column prop="headCategory" label="头实体类别" />
          <el-table-column prop="relation" label="关系" />
          <el-table-column prop="status" label="状态" />
          <el-table-column prop="tail" label="尾实体" />
          <el-table-column prop="tailCategory" label="尾实体类别" />
          <el-table-column prop="time" label="时间">
            <template #default="scope">
              {{ dayjs(scope.row.time).format('YYYY-MM-DD HH:mm:ss') }}
            </template>
          </el-table-column>
        </TableWithPage>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import RelationGraph from '@/components/graph/RelationGraph.vue'
import type { EdgeConfig, Graph, GraphData, Item, NodeConfig } from '@antv/g6'
import type { INodeProps, SixGraphTuple } from '@/types/graph-manage'
import { deleteKg, getGraphSixTuples, getGraphSixTuplesNotPage } from '@/api/graph-manage/graphmanage'
import { dayjs, ElMessage, ElMessageBox } from 'element-plus'
import TableWithPage from '@/components/table/TableWithPage.vue'
import { getColors, getG6Layout } from '@/utils/func/g6'
const route = useRoute()
const router = useRouter()
const graphId = ref<number>(-1)
const showSegmentModel = ref('graph')
const showSegmentOptions = [
  { label: '表视图', value: 'table', icon: 'List' },
  { label: '图视图', value: 'graph', icon: 'Share' },
]

const graphData = ref<GraphData>()
const toolbars = ref<string[]>([
  'undo',
  'redo',
  'zoomin',
  'zoomout',
  'autozoom',
  'search',
  'clear',
  'layout',
  'prop',
  'limit',
])
const graphRef = ref<{
  graph: Graph
  selectedNode: NodeConfig
  removeGraphNode: (item: Item) => void
  translateToCenter: (graph: Graph) => void
}>()
const tableData = ref<SixGraphTuple[]>([])
const total = ref(0)
const loadTableData = async (page: number, page_size: number) => {
  const resTable = await getGraphSixTuples(graphId.value, page, page_size)
  if (resTable.result) {
    tableData.value = resTable.data
    total.value = resTable.count
  }
}

// 展示属性
const showPeropertyPanel = ref(false)
const nodeProps: INodeProps = reactive({
  title: '',
})
const showNodeProperty = (item: Item) => {
  nodeProps.imgs = []
  nodeProps.introduce = ''
  nodeProps.tags = []
  nodeProps.properties = JSON.parse(String(item.getModel().properties)) as Record<string, string>
}
// 图谱显示条数改变
const showLimitChange = (size: number) => {
  getGraphData(size)
}
const switchType = (type: string) => {
  if (type === 'search') {
    ElMessageBox.prompt('请输入节点名称', '', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
    })
      .then(({ value }) => {
        if (value) {
          const item = graphRef.value?.graph.find('node', (item) => String(item.getModel().label).indexOf(value) > -1)
          if (item) {
            graphRef.value?.graph.getNodes().forEach((node) => {
              node.setState('selected', false)
            })
            item?.setState('selected', true)
            graphRef.value?.graph.focusItem(item)
          }
        }
      })
      .catch(() => {
        ElMessage.warning('用户取消输入')
      })
  }
}

//节点分类
const nodeCategorySet = new Set<string>()
//图例数据
const legendData = ref<GraphData>()
// 图谱名称
const graphName = ref('')
const getGraphData = async (size: number) => {
  const resGraph = await getGraphSixTuplesNotPage(graphId.value, size)
  if (resGraph.result && resGraph.data.length > 0) {
    // 显示图谱名称
    graphName.value = resGraph.data[0].candidateName
    resGraph.data.forEach((tuple: SixGraphTuple) => {
      // 保存节点分类
      if (tuple.headCategory) {
        nodeCategorySet.add(tuple.headCategory)
      }
      if (tuple.tailCategory) {
        nodeCategorySet.add(tuple.tailCategory)
      }
    })
    const categoryNodes: NodeConfig[] = []
    Array.from(nodeCategorySet).forEach((category) => {
      //图例数据
      categoryNodes?.push({
        id: category,
        label: category,
        style: {
          fill: getColors(category),
        },
      })
    })
    if (categoryNodes.length > 0) {
      legendData.value = { nodes: categoryNodes }
    }
    const gfdata = convertSixTupleToG6Data(resGraph.data)
    if (gfdata) {
      graphData.value = gfdata
    }
  }
}

// 六元组转G6数据结构
const convertSixTupleToG6Data = (tuples: SixGraphTuple[]): GraphData => {
  const nodes: NodeConfig[] = []
  const edges: EdgeConfig[] = []
  tuples.forEach((tuple) => {
    nodes.push({
      id: tuple.head,
      label: tuple.head,
      category: tuple.headCategory,
      style: {
        fill: getColors(tuple.headCategory),
      },
      properties: tuple.headProperties,
    })

    nodes.push({
      id: tuple.tail,
      label: tuple.tail,
      category: tuple.tailCategory,
      style: {
        fill: getColors(tuple.tailCategory),
      },
      properties: tuple.tailProperties,
    })
    //添加边
    edges.push({
      source: tuple.head,
      target: tuple.tail,
      label: tuple.relation,
      time: tuple.time,
    })
  })

  return {
    nodes,
    edges,
  }
}

const loadCandidateGraphData = async () => {
  getGraphData(1000)
  loadTableData(1, 10)
}
onMounted(() => {
  graphId.value = Number(route.params.id)
  loadCandidateGraphData()
})
</script>
<style lang="scss" scoped>
.container {
  .nav-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px;
    gap: 10px;
    background: var(--nav-bar-background);
    .link-btn {
      :deep(.atlas-app-icon) {
        padding-right: 2px;
      }
    }
    .segment-item-box {
      display: flex;
      align-items: center;
      gap: 5px;
    }
  }

  .table-container {
    padding-top: 5px;
    .tabcontent-pagination {
      display: flex;
      justify-content: flex-end;
      padding-top: 10px;
    }
  }
  .graph-container {
    display: grid;
    grid-template-columns: 1fr auto;
    height: calc(100vh - 160px);
    padding-top: 10px;

    .property-panel {
      margin-left: 10px;
      width: 500px;
      overflow-x: hidden;
      .property-panel-scroll {
        height: calc(100vh - 200px);
        .property-inner-panel {
          .img-box {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: center;
            gap: 10px;
          }
          .introduce-box {
            display: flex;
            padding: 10px 0;
            font-size: 12px;
            color: var(--border-color);
          }
          .keywords-box {
            display: flex;
            gap: 10px;
          }
        }
      }
    }
  }
}
</style>
