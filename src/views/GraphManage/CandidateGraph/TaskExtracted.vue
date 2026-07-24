<template>
  <div class="container">
    <el-card>
      <div class="nav-bar">
        <div>
          <el-button type="primary" icon="Document" @click="showDocumentExtract" plain round :disabled="loading"
            >文档抽取</el-button
          >
          <el-button type="primary" icon="List" @click="showTextExtract" plain round :disabled="loading"
            >文本抽取</el-button
          >
          <el-button type="primary" icon="Upload" @click="save" plain round :disabled="loading">保存</el-button>
          <!-- <el-button type="danger" icon="Delete" @click="removeNode" plain round :disabled="loading"
            >移除节点</el-button
          > -->
        </div>
        <el-segmented v-model="mode" :options="options"></el-segmented>
      </div>
    </el-card>

    <div class="tabcontent-table" v-show="mode === '表视图'">
      <TableWithPage :table-data="extractedSixtuple" row-key="id" ref="tbRef">
        <el-table-column prop="head" label="头实体" :show-overflow-tooltip="true" />
        <el-table-column prop="head_type" label="头实体类型" :show-overflow-tooltip="true" />
        <el-table-column prop="rel" label="关系" :show-overflow-tooltip="true" />
        <el-table-column prop="tail" label="尾实体" :show-overflow-tooltip="true" />
        <el-table-column prop="tail_type" label="尾实体类型" :show-overflow-tooltip="true" />
        <el-table-column prop="time" label="时间" :show-overflow-tooltip="true">
          <template #default="scope">
            {{ scope.row.time ? dayjs(scope.row.time).format('YYYY-MM-DD HH:mm:ss') : '' }}
          </template>
        </el-table-column>
        <el-table-column prop="" label="操作">
          <template #default="scope">
            <el-button type="primary" round plain icon="Edit" size="small" @click="handleEditRow(scope.row)">
              编辑</el-button
            >
            <el-button type="danger" round plain icon="Delete" size="small" @click="deleteRow(scope.row)">
              删除</el-button
            >
          </template>
        </el-table-column>
      </TableWithPage>
    </div>
    <div class="graph-box" v-show="mode === '图视图'">
      <RelationGraph
        :graphData="graphData"
        :hasToolBar="true"
        :has-legend="true"
        :legend-data="legendData"
        :has-tool-tip="false"
        :toolbars="toolbars"
        @switch-type="switchType"
        @viewproperty="showNodeProperty"
        :has-context-menu="true"
        :menus="menus"
        v-model="showPeropertyPanel"
        ref="graphRef"
        :layout="getG6Layout('force2')"
        @show-limit-change="showLimitChange"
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
                    !isNaN(Date.parse(value)) ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : value
                  }}</el-descriptions-item
                >
              </el-descriptions>
            </div>
          </div>
        </el-scrollbar>
      </el-card>
    </div>
    <div class="loading" v-show="loading">
      <img :src="gridSvg" alt="" />
      <span>{{ loadingText }}</span>
    </div>
  </div>
  <EditSixtuple v-model="editDialogVisible" :row-data="editingRow" @update-edit-row="updateRow" />
  <DocumentExtractDialog v-model="documentDialogVisible" @start-document-task="startSyncTaskResult" />
  <TextExtractDialog v-model="textDialogVisible" @start-document-task="startSyncTaskResult" />
  <GenerateDialog
    v-model="generateDialogVisible"
    :sixtuples="sixtuples"
    :ontologys="Array.from(nodeCategorySet)"
    :page-no="graphStore.stopPageNo"
    :is-from-db="isFromDb"
    :connection-id="graphStore.dataSource"
    :database-name="graphStore.dataBase"
    :table-list="graphStore.tables"
    :is-event-extract="false"
  />
</template>
<script setup lang="ts">
import type { INodeProps, SixGraphTuple, SixTuple, SixTupleFromDB } from '@/types/graph-manage'
import RelationGraph from '@/components/graph/RelationGraph.vue'
import { nextTick, onMounted, reactive, ref } from 'vue'
import type { EdgeConfig, Graph, GraphData, Item, NodeConfig } from '@antv/g6'
import { getColors, getG6Layout } from '@/utils/func/g6'
import dayjs from 'dayjs'
import { useDataManageStore } from '@/store/modules/data-manage'
import TableWithPage from '@/components/table/TableWithPage.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getTaskDetail, getTaskResult } from '@/api/graph-manage/graphmanage'
import EditSixtuple from '@/views/GraphManage/CandidateGraph/dialog/EditSixtuple.vue'
import DocumentExtractDialog from './dialog/DocumentExtractDialog.vue'
import TextExtractDialog from './dialog/TextExtractDialog.vue'
import GenerateDialog from './dialog/GenerateDialog.vue'
import { useGraphStore } from '@/store/modules/graph-manage'
import { extractFromDbV2 } from '@/api/data-manage/datamanage'
import gridSvg from '@/assets/icons/svg/grid.svg'
const loadingText = ref('正在加载数据...')
const graphStore = useGraphStore()
const menus = ref(['remove'])
// 抽取的数据
const extractedSixtuple = ref<SixTuple[]>([])
const mode = ref('图视图')
const options = ref(['图视图', '表视图'])
const store = useDataManageStore()

// 展示属性
const showPeropertyPanel = ref(false)
const nodeProps: INodeProps = reactive({
  title: '',
})
const showNodeProperty = (item: Item) => {
  nodeProps.imgs = []
  nodeProps.introduce = ''
  nodeProps.tags = []
  nodeProps.properties = item.getModel().properties as Record<string, string>
}
// 图谱显示条数改变
const showLimitChange = async (size: number) => {
  if (store.taskId) {
    const { status } = await getTaskDetail(store.taskId)
    if (status !== 'completed') {
      return
    }
    startSyncTaskResult(store.taskId, size)
  }
}
const switchType = (type: string) => {
  if (type === 'search') {
    ElMessageBox.prompt('请输入节点名称', '', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
    })
      .then(({ value }) => {
        if (value) {
          graphRef.value?.graph.getNodes().forEach((node) => {
            node.setState('selected', false)
            if (String(node.getModel().label).indexOf(value) > -1) {
              node?.setState('selected', true)
            }
          })
        }
      })
      .catch(() => {
        ElMessage.warning('用户取消输入')
      })
  }
  if (type === 'removeItem') {
    const graphData = graphRef.value?.graph.save() as GraphData
    extractedSixtuple.value = graphToSixTuple(graphData)
  }
}

function graphToSixTuple(graphData: GraphData): SixTuple[] {
  const { nodes, edges } = graphData
  if (!nodes || !edges) return []
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))

  // 1. 先处理所有边 → 生成 head/rel/tail
  const edgeTuples: SixTuple[] = edges.map((e) => {
    const src = nodeMap.get(String(e.source))!
    const dst = nodeMap.get(String(e.target))!
    return {
      head: String(src.label),
      headProperties: { ...(src.properties || {}) },
      head_type: String(src.category),
      id: String(e.id),
      rel: String(e.label),
      tail: String(dst.label),
      tailProperties: { ...(dst.properties || {}) },
      tail_type: String(dst.category),
      time: String(e.time) ?? '',
      properties: { ...(e.properties ?? {}) },
    }
  })

  // 2. 再处理孤立节点 → 只填 head，其余空串
  const usedIds = new Set(edges.flatMap((e) => [e.source, e.target]))
  const isolatedTuples: SixTuple[] = nodes
    .filter((n) => !usedIds.has(n.id))
    .map((n) => ({
      head: String(n.label),
      headProperties: { ...(n.properties || {}) },
      head_type: String(n.category),
      id: n.id,
      rel: '',
      tail: '',
      tailProperties: {},
      tail_type: '',
      time: '',
      properties: {},
    }))

  return [...edgeTuples, ...isolatedTuples]
}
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
// 图表数据
const graphData = ref<GraphData>()
const graphRef = ref<{
  graph: Graph
  selectedNode: NodeConfig
  removeGraphNode: (item: Item) => void
  translateToCenter: (graph: Graph) => void
}>()
//图例数据
const legendData = ref<GraphData>()
//节点分类
const nodeCategorySet = new Set<string>()

// 绘制graph
const initGraph = async (nodes: NodeConfig[], edges: EdgeConfig[]) => {
  if (nodes.length > 0) {
    nodes.forEach((node: NodeConfig) => {
      // 保存节点分类
      nodeCategorySet.add(String(node.category))
      node.style = {
        fill: getColors(String(node.category)),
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

    graphRef.value?.graph.read({
      nodes,
      edges,
    })
  }
}

// 移除选中的节点
// const removeNode = () => {
//   const selectedNodes = graphRef.value?.graph.findAllByState('node', 'selected')
//   if (selectedNodes) {
//     selectedNodes.forEach((node) => {
//       // 先删表
//       const label = node.getModel().label
//       extractedSixtuple.value = extractedSixtuple.value.filter((s) => s.head !== label && s.tail !== label)
//       // 后删图
//       graphRef.value?.graph.removeItem(node)
//     })
//   }
// }
// 编辑dialog
const editDialogVisible = ref(false)
// 编辑的行
const editingRow = ref<SixTuple>({
  head: '',
  head_type: '',
  rel: '',
  tail: '',
  tail_type: '',
  time: '',
})
const editingId = ref()
// 弹出编辑行
const handleEditRow = (row: SixTuple) => {
  editingRow.value = row
  editingId.value = row.id
  editDialogVisible.value = true
}
// 编辑后更新行
const updateRow = (row: SixTuple) => {
  extractedSixtuple.value = extractedSixtuple.value.map((r) => {
    if (r.id === editingId.value) {
      return {
        ...r,
        time: editingRow.value.time || dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss'),
        head: row.head,
        head_type: row.head_type,
        rel: row.rel,
        tail: row.tail,
        tail_type: row.tail_type,
      }
    } else {
      return r
    }
  })
  //更新图
  updateGraphData(extractedSixtuple.value)
}
// 删除行
const deleteRow = (index: number) => {
  extractedSixtuple.value.splice(index, 1)
  //删除图
  // deleteGraphData()
}
function updateGraphData(rows: SixTuple[]) {
  let nodes: NodeConfig[] = []
  let edges: EdgeConfig[] = []

  if (rows && rows.length) {
    for (const row of rows) {
      nodes.push({
        id: row.head,
        label: row.head,
        category: row.head_type,
        labels: [],
        time: row.time,
        properties: row.headProperties,
      })
      nodes.push({
        id: row.tail,
        label: row.tail,
        category: row.tail_type,
        labels: [],
        time: row.time,
        properties: row.tailProperties,
      })
      edges.push({
        id: `${row.id}`,
        label: row.rel,
        source: row.head,
        target: row.tail,
        time: row.time,
        properties: row.properties,
      })
    }
  }

  initGraph(nodes, edges)
}

let sixtuples: Partial<SixGraphTuple>[] = []
const generateDialogVisible = ref(false)
// 保存
const save = async () => {
  generateDialogVisible.value = true
  sixtuples = extractedSixtuple.value.map((item, index) => {
    let timeNumber
    const time = item.time
    if (time && typeof time === 'number') {
      timeNumber = time
    }
    if (time && typeof time === 'string') {
      const timeStr = time?.replace(' ', 'T')
      timeNumber = new Date(timeStr).getTime()
    }

    const newSixTuple: Partial<SixGraphTuple> = {
      id: Date.now() + index,
      head: item.head,
      headProperties: JSON.stringify(item.headProperties),
      headCategory: item.head_type,
      relation: item.rel,
      tail: item.tail,
      tailProperties: item.tailProperties ? JSON.stringify(item.tailProperties) : '',
      tailCategory: item.tail_type,
      time: timeNumber,
    }
    return newSixTuple
  })
  console.log(sixtuples)
}
const documentDialogVisible = ref(false)
// 文档抽取
const showDocumentExtract = () => {
  documentDialogVisible.value = true
}

const loading = ref(false)

// 异步获取文档抽取结果
const startSyncTaskResult = async (taskId: string, size: number = 1000) => {
  nextTick(() => {
    nodeCategorySet.clear()
    legendData.value = { nodes: [] }
    graphRef.value?.graph.clear()
  })
  const res = await getTaskResult(taskId, size)
  if (res) {
    // 保存任务Id
    store.saveExtractingTaskId(taskId)
    // 保存抽取结果，导出用
    store.saveTaskExtractResult(res)
    let nodes: NodeConfig[] = []
    let edges: EdgeConfig[] = []
    if (res && res.nodes) {
      nodes = res.nodes.map((item) => ({
        id: String(item.id),
        label: item.name,
        category: item.category,
        labels: item.labels,
        time: item.time,
        properties: item.properties,
      }))
    }
    if (res && res.relationships) {
      edges = res.relationships.map((item) => ({
        id: `edge_${item.id}`,
        label: item.type,
        source: String(item.source),
        target: String(item.target),
        time: item.time,
        properties: item.properties,
      }))
    }

    initGraph(nodes, edges)

    const { status, children } = await getTaskDetail(taskId)
    if (children) {
      graphStore.saveChildrenTaskIds(children)
    }
    // console.log(children)
    if (status !== 'completed') {
      loading.value = true
      loadingText.value = '正在抽取中...'

      setTimeout(() => {
        startSyncTaskResult(taskId)
      }, 5 * 1000)
    } else {
      loading.value = false
      loadingText.value = '即将完成抽取...'

      // 将关系添加到六元组表，导出用
      const _cacheSixtuples: SixTuple[] = []

      // 收集所有边的 source 和 target id
      const edgeNodeIds = new Set<string>()
      edges.forEach((e) => {
        if (e.source) edgeNodeIds.add(e.source)
        if (e.target) edgeNodeIds.add(e.target)
      })
      // 只保留未在边中出现的节点（孤立节点）
      const isolatedNodes = nodes.filter((n) => !edgeNodeIds.has(n.id))

      // 遍历边，并为每个边创建一个六元组对象
      if (edges.length) {
        edges.forEach((e) => {
          const headNode = nodes.find((n) => n.id === e.source)
          const tailNode = nodes.find((n) => n.id === e.target)
          if (headNode && tailNode) {
            const sixTuple: SixTuple = {
              id: e.id,
              head: String(headNode.label),
              headProperties: headNode.properties as Record<string, string>,
              head_type: String(headNode.category),
              rel: String(e.label),
              properties: e.properties as Record<string, string>,
              tail: String(tailNode.label),
              tailProperties: tailNode.properties as Record<string, string>,
              tail_type: String(tailNode.category),
              time: String(e.time),
            }
            _cacheSixtuples.push(sixTuple)
          }
        })
      }
      // 处理孤立节点，为每个孤立节点创建一个六元组对象
      isolatedNodes.forEach((n) => {
        const sixTuple: SixTuple = {
          id: n.id,
          head: String(n.label),
          headProperties: n.properties as Record<string, string>,
          head_type: String(n.category),
          rel: '',
          properties: {},
          tail: '',
          tailProperties: {},
          tail_type: '',
          time: Date.now(),
        }
        _cacheSixtuples.push(sixTuple)
      })

      extractedSixtuple.value = _cacheSixtuples
    }
  }
}
// 文本抽取
const textDialogVisible = ref(false)
const showTextExtract = () => {
  textDialogVisible.value = true
}

const isFromDb = ref(false)
onMounted(() => {
  if (store.taskId) {
    // 清空类型
    nodeCategorySet.clear()
    startSyncTaskResult(store.taskId)
    isFromDb.value = false
  } else {
    if (graphStore.extractParam) {
      isFromDb.value = true
      loading.value = true
      loadingText.value = '数据抽取中...'
      extractFromDbV2(graphStore.extractParam)
        .then((res) => {
          // 保存抽取来源
          graphStore.saveExtractsource({
            sourceType: 'db',
            db: {
              datasource: graphStore.dataSource,
              database: graphStore.dataBase,
              datatable: graphStore.tables.join(','),
            },
          })
          if (res.code === 200) {
            extractedSixtuple.value = []
            // 处理成功逻辑
            res.data.forEach((item) => {
              const tuple: SixTuple = {
                head: item.head,
                head_type: item.headCategory,
                rel: item.relation,
                tail: item.tail,
                tail_type: item.tailCategory,
                time: item.time,
              }
              extractedSixtuple.value.push(tuple)
            })
            const converted = convertSixTupleToG6Data(res.data)
            if (converted.nodes && converted.edges) {
              initGraph(converted.nodes, converted.edges)
            }
          } else {
            ElMessage({
              type: 'error',
              message: res.msg,
            })
          }
        })
        .catch((err) => {
          ElMessage({
            type: 'error',
            message: err?.message || '数据抽取失败',
          })
        })
        .finally(() => {
          loading.value = false
          loadingText.value = '数据抽取完成'
        })
    }
  }
})
// 六元组转G6数据结构
const convertSixTupleToG6Data = (tuples: SixTupleFromDB[]): GraphData => {
  const nodeSet = new Set<NodeConfig>()
  const edges: EdgeConfig[] = []
  tuples.forEach((tuple) => {
    const head_category = tuple.headCategory
    const head_node = { id: tuple.head, label: tuple.head, category: head_category }
    nodeSet.add(head_node)
    const tail_category = tuple.tailCategory
    const tail_node = { id: tuple.tail, label: tuple.tail, category: tail_category }
    nodeSet.add(tail_node)
    //添加边
    edges.push({
      source: tuple.head,
      target: tuple.tail,
      label: tuple.relation,
    })
  })
  return {
    nodes: Array.from(nodeSet),
    edges: edges,
  }
}
</script>
<style lang="scss" scoped>
.container {
  .loading {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    img {
      width: 30px;
      height: 30px;
    }
    span {
      padding: 10px;
      font: 100 14px 'Microsoft YaHei Mono';
    }
  }
  position: relative;
  :deep(.atlas-app-card__body) {
    padding: 10px;
  }
  .nav-bar {
    justify-content: space-between;
    align-items: center;
    display: flex;
  }
  .progress-bar {
    padding-top: 10px;
  }

  .tabcontent-table {
    padding-top: 10px;
    .table-status__item {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2px;
    }
  }
  .graph-box {
    display: grid;
    grid-template-columns: 1fr auto;
    height: calc(100vh - 150px);
    padding-top: 10px;
    .property-panel {
      width: 500px;
      overflow-x: hidden;
      margin-left: 10px;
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
