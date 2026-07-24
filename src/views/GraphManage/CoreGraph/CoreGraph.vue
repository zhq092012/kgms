<template>
  <div class="container">
    <div class="left-content">
      <div class="nav-bar">
        <div class="select-box">
          <el-select class="select" v-model="projectId" placeholder="" filterable @change="changeProject">
            <el-option :key="99" label="请选择" :value="99" disabled> </el-option>
            <el-option v-for="item in projectStore.projectList" :key="item.id" :label="item.zh_name" :value="item.id">
            </el-option>
          </el-select>
        </div>
      </div>
      <template v-if="graphData">
        <RelationGraph
          :hasContextMenu="true"
          :hasToolBar="true"
          :graph-data="graphData"
          :group-by-types="groupByTypes"
          ref="graphRef"
          @switch-type="switchType"
        />
      </template>
    </div>
    <div id="rightPanel" class="right-content">
      <div v-if="showType === 'layout'" class="layout-panel">
        <el-tag
          class="tag"
          size="large"
          type="success"
          v-for="layout in projectStore.projectLayout?.layout"
          :key="layout.key"
          @click="changeLayout(layout.key)"
        >
          {{ layout.label }}
        </el-tag>
      </div>
      <div v-if="showType === 'node'" class="property-panel">
        <el-descriptions border :column="1" v-if="graphRef?.selectedNode">
          <el-descriptions-item label="名称">{{ graphRef.selectedNode.label }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <div v-if="showType === 'snapshot'">
        <el-scrollbar class="snaps-panel" :height="snapsPanelHeight">
          <div class="scrollbar-flex-content">
            <el-input v-model="snapsHotName" placeholder="请输入快照名称"></el-input>
            <el-button class="save-button" type="primary" @click="saveSnapsHot">保存并生成新快照</el-button>
            <el-card class="card" v-for="snap in snapHotStore.snaphotList" :key="snap.id">
              <div slot="header">
                <img :src="snap.thumbnail" alt="" srcset="" style="width: 100px; height: 100px" />
              </div>
              <div class="button-box">
                <el-button class="button" type="primary" size="small" @click="handleView(snap.id!)">查看</el-button>
                <el-button class="button" type="primary" size="small" @click="handleChoose(snap.id!)">更新</el-button>
                <el-button class="button" type="primary" size="small" @click="handleDelete(snap.id!)">删除</el-button>
                <el-button class="button" type="primary" size="small" @click="showRename(snap as Isnapshot)"
                  >重命名</el-button
                >
                <el-button class="button" type="primary" size="small" @click="handleReset(snap.id!)"
                  >设为默认</el-button
                >
              </div>
            </el-card>
          </div>
        </el-scrollbar>
      </div>
      <div v-if="showType === 'search'" class="search-panel">
        <el-form ref="searchFormRef" :model="searchForm" label-width="80px">
          <el-form-item label="节点类型">
            <el-select v-model="searchForm.index" placeholder="请选择">
              <el-option
                v-for="item in projectStore.project?.ontology_list"
                :key="item.en_name"
                :label="item.zh_name"
                :value="`${item.en_name}_${projectId}`"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="名称">
            <el-input v-model="searchForm.value" placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button class="search-btn" type="primary" @click="handleSearch">查询</el-button>
          </el-form-item>
        </el-form>
        <el-scrollbar class="scroll-bar" :height="searchPanelHeight">
          <div
            class="search-result-list drag-source"
            v-for="node in nodeSearchList"
            draggable="true"
            @dragstart="dragStart($event, node)"
            :data-name="node.name"
          >
            <span style="padding: 5px">
              <el-avatar :size="40" src="" :icon="ChromeFilled" style="color: var(--primary-color)" />
            </span>
            <span>
              <el-text>{{ node.name }}</el-text>
            </span>
          </div>
        </el-scrollbar>
      </div>
      <div v-if="showType === 'filter'" class="filter-panel">
        <el-tabs v-model="currentFilter">
          <el-tab-pane label="实体" name="entity">
            <el-form style="display: flex" ref="filterFormRef" :model="filterForm" label-width="80px" inline>
              <el-form-item label="">
                <el-input v-model="filterForm.label" placeholder="请输入查询内容" :prefix-icon="Search"></el-input>
              </el-form-item>
            </el-form>
            <el-checkbox-group class="filter-checkbox-group" v-model="filterNodes">
              <el-checkbox
                :label="node.label"
                :value="node.id"
                :checked="true"
                v-for="node in graphNodes"
                @change="(e: Event) => filterNode(node.id as string, e)"
              ></el-checkbox>
            </el-checkbox-group>
          </el-tab-pane>
          <el-tab-pane label="关系" name="edge">
            <el-checkbox-group class="filter-checkbox-group" v-model="filterEdges">
              <el-checkbox
                :label="edge.label"
                :value="edge.id"
                :checked="true"
                v-for="edge in graphEdges"
                @change="(e: Event) => filterEdge(edge.id as string, e)"
              ></el-checkbox>
            </el-checkbox-group>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div v-if="showType === 'addnode'" class="addnode-panel">
        <el-form ref="addNodeFormRef" :model="addNodeForm" label-width="80px">
          <el-form-item label="节点类型">
            <el-select v-model="addNodeForm.node_type" placeholder="请选择">
              <el-option
                v-for="item in projectStore.project?.ontology_list"
                :key="item.id"
                :label="item.zh_name"
                :value="item.id"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="名称">
            <el-input v-model="addNodeForm.name" placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item label="">
            <el-button type="primary" @click="addNodeSubmit">添加</el-button>
          </el-form-item>
        </el-form>
      </div>
      <div v-if="showType === 'addedge'" class="addedge-panel"></div>
      <div v-if="showType === 'nodeexpand'" class="nodeexpand-panel">
        <el-form ref="nodeExpandFormRef" :model="nodeExpandForm" label-width="80px">
          <el-form-item label="边类型">
            <el-select v-model="nodeExpandForm.edge_name" placeholder="请选择" multiple>
              <el-option v-for="item in compRelations" :key="item.id" :label="item.name" :value="item.name">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="拓展层数">
            <el-select v-model="nodeExpandForm.level" placeholder="请选择">
              <el-option :key="1" :label="1" :value="1"> </el-option>
              <el-option :key="2" :label="2" :value="2"> </el-option>
              <el-option :key="3" :label="3" :value="3"> </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="">
            <el-button type="primary" @click="handleExpand">拓展</el-button>
            <el-button type="primary" @click="handleExpandReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
      <div v-if="showType === 'pathsearch'" class="pathsearch-panel">
        <el-form ref="pathSearchFormRef" :model="pathSearchForm" label-width="80px">
          <el-form-item label="路径类型">
            <el-select v-model="pathSearchForm.edge_type" placeholder="请选择" disabled>
              <el-option label="最短路径" value="最短路径"> </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="最大层数">
            <el-select v-model="pathSearchForm.level" placeholder="请选择">
              <el-option :key="1" :label="1" :value="1"> </el-option>
              <el-option :key="2" :label="2" :value="2"> </el-option>
              <el-option :key="3" :label="3" :value="3"> </el-option>
              <el-option :key="4" :label="4" :value="4"> </el-option>
              <el-option :key="5" :label="5" :value="5"> </el-option>
              <el-option :key="6" :label="6" :value="6"> </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="">
            <el-button type="primary" @click="handlePathSearch">寻径</el-button>
          </el-form-item>
        </el-form>
      </div>
      <div v-if="showType === 'logic'" class="logic-panel">
        <el-form ref="logicFormRef" :model="logicForm" label-width="80px">
          <el-form-item label="边关系">
            <el-input v-model="logicForm.relation" placeholder="请输入边关系"></el-input>
          </el-form-item>
          <el-form-item label="">
            <el-button type="primary" @click="handleLogic">推理</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <el-dialog title="重命名快照" v-model="snapsHotRenameDialog" width="500">
      <div>
        <el-input v-model="snapsName" placeholder="请输入快照名称"></el-input>
      </div>
      <div slot="footer" style="padding-top: 20px">
        <el-button @click="snapsHotRenameDialog = false">取 消</el-button>
        <el-button type="primary" @click="handleRename">确 定</el-button>
      </div>
    </el-dialog>

    <el-dialog title="节点推理概率结果" v-model="logicDialogVisible" width="500">
      <div class="table-box">
        <el-table :data="logicTable" style="width: 100%">
          <el-table-column prop="algorithm" label="推理方法" />
          <el-table-column prop="reason" label="推理结果" />
          <el-table-column prop="probability" label="概率" />
        </el-table>
      </div>
      <div slot="footer" style="padding-top: 20px">
        <el-button @click="logicDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmLogicResult">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { useGraphApplyStore } from '@/store/modules/graph-apply'
import { useSnapHotStore } from '@/store/modules/snap-manage'
import G6, {
  Graph,
  type ComboConfig,
  type EdgeConfig,
  type GraphData,
  type IEdge,
  type INode,
  type Item,
  type ITEM_TYPE,
  type ModelConfig,
  type NodeConfig,
} from '@antv/g6'
import { ChromeFilled, Search } from '@element-plus/icons-vue'
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import {
  addNdoe,
  communityApi,
  expandRelation,
  findShortestPath,
  nodeLogic,
  searchNode,
  updateProject,
} from '@/api/graph-manage'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import type { Isnapshot } from '@/types/snap-shot'
import RelationGraph from '@/components/graph/RelationGraph.vue'
import { createSnapshot, deleteSnapshot, getSnapshotDetail, updateSnapshot } from '@/api/snap-shot'
import type { IGraphEdge } from '@/types/graph-apply'
import { duduplicateByKey } from '@/utils/func/funcs'
const projectStore = useGraphApplyStore()
const snapHotStore = useSnapHotStore()
const graphData = ref<GraphData>()
//graph 是否开启 groupByTypes
const groupByTypes = ref(true)
// 项目Id
const projectId = ref(99)
// graphRef
const graphRef = ref<{ graph: Graph; selectedNode: NodeConfig; translateToCenter: (graph: Graph) => void }>()
// 显示面板类型
const showType = ref('node')

const switchType = async (type: string) => {
  console.log(type)
  showType.value = type
  if (type === 'snapshot') {
    // 获取快照列表
    await snapHotStore.getSnapshotList({ name: '', project_id: projectId.value })
    console.log(snapHotStore.snaphotList)
  }
  if (type === 'search') {
    searchForm.index = ''
    searchForm.value = ''
  }
  if (type === 'node') {
    console.log(graphRef.value?.selectedNode)
  }
  if (type === 'pathsearch') {
    console.log('pathsearch')
  }
  if (type === 'social') {
    console.log('social')
    requestSocial()
  }
  if (type === 'addedge') {
    graphRef.value?.graph.setMode('edit')
  }
}

// 当前布局
const currentLayout = ref<any>()
const changeLayout = (key: string) => {
  currentLayout.value = projectStore.projectLayout?.layout.find((s) => s.key === key)?.layout
  graphRef.value?.graph?.updateLayout(currentLayout.value)
}

// 初始化图谱
const initGraph = () => {
  if (!projectStore.project) {
    ElMessage.warning('请选择图谱')
    return
  }
  initGraphBySnapId(projectStore.project.principal)
}
// 根据快照Id生成图谱
const initGraphBySnapId = async (snapId: number) => {
  const res = await getSnapshotDetail({ snapshot_id: snapId })
  if (res.code === 0 && res.data) {
    currentSnap.value = res.data
    const { nodes, edges, combos } = res.data.data

    const offsetDiff = 30
    const multiEdgeType = 'quadratic'
    const singleEdgeType = 'line'
    const loopEdgeType = 'loop'
    G6.Util.processParallelEdges(edges, offsetDiff, multiEdgeType, singleEdgeType, loopEdgeType)
    graphData.value = { nodes: nodes as NodeConfig[], edges: edges as EdgeConfig[], combos: combos as ComboConfig[] }
  } else {
    graphData.value = {
      nodes: [],
      edges: [],
      combos: [],
    } as GraphData
  }
}
// 选择项目
const changeProject = async () => {
  // 恢复右侧面板为node属性
  showType.value = 'node'
  graphRef.value?.graph?.clear()

  //清空节点搜索表单和结果
  searchForm.index = ''
  searchForm.value = ''
  nodeSearchList.value = []

  // 清空节点拓展表单
  nodeExpandForm.edge_name = []
  nodeExpandForm.level = 1
  // 清空节点推理
  logicForm.relation = ''
  // 获取项目详情
  await projectStore.getProjectById(projectId.value)
  // 获取项目布局
  await projectStore.getProjectLayout({ project_id: projectId.value })

  initGraph()
}

//获取项目列表
const loadData = async () => {
  await projectStore.getProjectList({ name: '' })
}
const searchFormRef = ref<FormInstance>()
// 查询节点表单
const searchForm = reactive<{ index: string; value: string }>({
  index: '',
  value: '',
})
interface NodeSearch {
  name?: string
  images?: false
  properties?: { 名称: string }
  type?: string
  vertex_id?: string
}
const nodeSearchList = ref<NodeSearch[]>([])
// 查询
const handleSearch = async () => {
  let query = {}
  if (searchForm.index === '') {
    ElMessage.warning('请选择查询类型')
    return
  }
  if (searchForm.value === '') {
    query = {
      index: searchForm.index,
      query: {},
    }
  } else {
    query = {
      index: searchForm.index,
      query: { 名称: { value: searchForm.value, option: '精确' } },
    }
  }
  const _search = await searchNode(query)
  console.log(_search)
  if (_search) {
    // 绑定canvas放置事件
    // bindDropEvent()
    nodeSearchList.value = _search.data as NodeSearch[]
  }
}

const currentFilter = ref('entity')
const filterForm = reactive({
  label: '',
})
// graph上所有的节点
const graphNodes = computed(() => {
  const nodes = graphRef.value?.graph.getNodes().map((node) => node.getModel())
  return nodes?.filter((s) => s.label?.toString().includes(filterForm.label))
})
// graph上所有的关系
const graphEdges = computed(() => {
  return graphRef.value?.graph.getEdges().map((edge) => edge.getModel())
})
// 过滤节点Id
const filterNodes = ref<string[]>()
// 过滤关系Id
const filterEdges = ref<string[]>()

const removedNodeMap = new Map<string, { node: INode; edges: IEdge[] }>()
const filterNode = (nodeId: string, e: Event) => {
  if (e) {
    const removedMapValue = removedNodeMap.get(nodeId)
    if (removedMapValue) {
      const node = removedMapValue.node
      const edges = removedMapValue.edges
      if (node) {
        graphRef.value?.graph?.addItem('node', node.getModel(), true)
      }
      if (edges) {
        edges.forEach((edge) => {
          graphRef.value?.graph?.addItem('edge', edge.getModel(), true)
        })
      }
      removedNodeMap.delete(nodeId)
      graphRef.value?.translateToCenter(graphRef.value?.graph)
      graphRef.value?.graph.layout()
    }
  } else {
    const removeNode = graphRef.value?.graph.getNodes().find((s) => s.getID() === nodeId)
    const removeEdges = removeNode?.getEdges() ?? []
    if (removeNode) {
      removedNodeMap.set(nodeId, { node: removeNode, edges: removeEdges })
      graphRef.value?.graph?.removeItem(nodeId, true)
    }
  }
}

const removedEdgeSet = new Set<IEdge>()
const filterEdge = (edgeId: string, e: Event) => {
  if (e) {
    if (removedEdgeSet) {
      removedEdgeSet.forEach((edge) => {
        if (edge.getID() === edgeId) {
          graphRef.value?.graph.addItem('edge', edge.getModel(), true)
          removedEdgeSet.delete(edge)
        }
      })
    }
  } else {
    const removedEdge = graphRef.value?.graph.getEdges().find((edge) => edge.getID() === edgeId)
    if (removedEdge) {
      removedEdgeSet.add(removedEdge)
      graphRef.value?.graph?.removeItem(edgeId, true)
    }
  }
}

// 添加节点form
const addNodeForm = reactive<{ node_type?: number | undefined; name: string }>({
  node_type: undefined,
  name: '',
})

//保存节点
const addNodeSubmit = async () => {
  const resaddNode = await addNdoe({ ontology_id: addNodeForm.node_type as number, stmt: { 名称: addNodeForm.name } })
  console.log(resaddNode)
  if (resaddNode) {
    const _nodeid = (resaddNode as any).data
    if (_nodeid) {
      graphRef.value?.graph.addItem('node', { id: _nodeid, label: addNodeForm.name })
      graphRef.value?.translateToCenter(graphRef.value?.graph)
      graphRef.value?.graph.fitCenter()
    }
  }
}

// 节点拓展
const compRelations = computed(() => {
  return duduplicateByKey(projectStore.project?.relation_list ?? [], (item: IGraphEdge) => item.name)
})

const nodeExpandForm = reactive<{ edge_name: string[]; level: number }>({
  edge_name: [],
  level: 1,
})
const handleExpand = async () => {
  let nodeIds = ''
  const vertex_ids = graphRef.value?.graph.findAllByState('node', 'selected').map((node) => node.getModel().id)
  if (!vertex_ids || vertex_ids.length <= 0) {
    ElMessage.warning('请选择需要拓展的节点')
    return
  }
  if (vertex_ids?.length > 0) {
    nodeIds = vertex_ids?.join(',')
  }
  let data = {
    direct: '双向',
    project_id: String(projectId.value),
    vertex_ids: nodeIds,
  }
  if (nodeExpandForm.edge_name.length > 0) {
    data = { ...data, ...{ steps: nodeExpandForm.level, edge_type: nodeExpandForm.edge_name } }
  }

  const resExpand = await expandRelation(data)
  console.log(resExpand)
  if (resExpand && resExpand.data) {
    const edges = resExpand.data.edge_list
    const nodes = resExpand.data.vertex_list
    const _nodes: {
      type: ITEM_TYPE
      model: ModelConfig
    }[] = []
    if (nodes && nodes.length > 0) {
      for (const node of nodes) {
        if (graphRef.value?.graph.getNodes()?.some((s) => s.getModel().id === node.vertex_id)) {
          continue
        }
        const _temp = { ...node, ...{ id: node.vertex_id, label: node.name } }
        _nodes.push({ type: 'node', model: _temp })
      }

      graphRef.value?.graph.addItems(_nodes, true)
      graphRef.value?.graph.layout()
      graphRef.value?.translateToCenter(graphRef.value?.graph)

      const _edges: {
        type: ITEM_TYPE
        model: ModelConfig
      }[] = []
      if (edges && edges.length > 0) {
        for (const edge of edges) {
          if (
            graphRef.value?.graph
              .getEdges()
              ?.some((s) => s.getModel().target === edge.dst_id && s.getModel().source === edge.src_id)
          ) {
            continue
          }
          const _temp = {
            ...edge,
            ...{
              source: edge.src_id,
              target: edge.dst_id,
              label: edge.label,
            },
          }
          _edges.push({ type: 'edge', model: _temp })
        }

        graphRef.value?.graph.addItems(_edges, true)
        graphRef.value?.graph.layout()
        graphRef.value?.translateToCenter(graphRef.value?.graph)
      }
    }
  }
}
const handleExpandReset = async () => {
  nodeExpandForm.edge_name = []
  nodeExpandForm.level = 1
}

// 路径查找
const pathSearchForm = reactive<{ edge_type: string; level: number }>({
  edge_type: '最短路径',
  level: 3,
})
//最短路径
const handlePathSearch = async () => {
  const selectedNodes = graphRef.value?.graph?.findAllByState('node', 'selected')
  if (selectedNodes?.length !== 2) {
    ElMessage.warning('请依次选择两个节点')
    return
  }
  const data = {
    dst_vid: String(selectedNodes[0].getModel().id),
    edge_type: [],
    project_id: String(projectId.value),
    src_vid: String(selectedNodes[1].getModel().id),
    steps: pathSearchForm.level,
  }
  const _path = await findShortestPath(data)

  const { vertex_list, edge_list } = _path.data

  graphRef.value?.graph?.getNodes().forEach((node) => {
    if (vertex_list.some((item) => item.vertex_id === node.getModel().id)) {
      graphRef.value?.graph?.setItemState(node, 'highlight', true)
    }
  })
  graphRef.value?.graph?.getEdges().forEach((edge) => {
    if (
      edge_list.some((item) => item.dst_id === edge.getModel().target) &&
      edge_list.some((item) => item.src_id === edge.getModel().source)
    ) {
      graphRef.value?.graph?.setItemState(edge, 'highlight', true)
    }
  })
}

//社群发现
const requestSocial = async () => {
  const param_edge = graphRef.value?.graph.getEdges().map((edge) => {
    return {
      dst_id: String(edge.getModel().dst_id),
      rank: Number(edge.getModel().rank),
      src_id: String(edge.getModel().src_id),
      type: String(edge.getModel().type),
    }
  })
  const data = {
    edges_list: param_edge!,
    weight: false,
  }
  const resCommunity = await communityApi(data)
  console.log(resCommunity)
  if (resCommunity && resCommunity[0].id !== 'undefined') {
    const _nodes = graphRef.value?.graph.getNodes().map((node) => {
      const combo = resCommunity.find((com) => com.id === node.getModel().id)
      node.getModel().comboId = String('combo' + combo?.combo)
      return node.getModel() as NodeConfig
    })

    const comboIds = resCommunity.map((com) => com.combo)
    const combIds = [...new Set(comboIds)]
    const combos = combIds.map((id, index) => {
      return {
        id: 'combo' + id,
        label: 'combo' + index,
      } as unknown as ComboConfig
    })
    const edges = graphRef.value?.graph.getEdges().map((edge) => edge.getModel())
    // 刷新布局
    groupByTypes.value = false
    graphRef.value?.graph.read({ nodes: _nodes, combos, edges })
    graphRef.value?.graph.updateLayout({ type: 'comboForce', nodeSpacing: () => 8 })
  } else {
    ElMessage.warning('没有发现社群')
  }
}
// 节点推理
const logicForm = reactive<{ relation: string }>({
  relation: '',
})
const logicTable = ref<{ algorithm: string; reason: string; probability: number }[]>([])
let vertexObj: any = {}
let edgeObj: any = {}
//节点推理
const handleLogic = async () => {
  const data = {
    project_id: String(projectId.value),
    relation_name: logicForm.relation,
    start_node_name: String(graphRef.value?.selectedNode.id),
  }
  const resLogic = await nodeLogic(data)
  console.log(resLogic)

  if (resLogic.message === '成功') {
    ElMessage.success(resLogic.message)
    const { vertex_list, score_list, edge_list } = resLogic
    if (score_list && vertexObj && edge_list) {
      logicTable.value = []
      vertexObj = vertex_list
      edgeObj = edge_list
      const keys = Object.keys(score_list)
      if (keys) {
        for (const key of keys) {
          const value = Number(score_list[key]).toFixed(2)
          logicTable.value.push({ algorithm: key, reason: vertex_list[key].name, probability: Number(value) })
        }
        console.log(logicTable.value)
        logicDialogVisible.value = true
      }
    }
  }
}
const logicDialogVisible = ref(false)
const confirmLogicResult = () => {
  console.log(vertexObj, edgeObj)
  for (const key of Object.keys(vertexObj)) {
    const { name, vertex_id } = vertexObj[key]
    if (graphData.value?.nodes?.some((node) => node.id === vertex_id)) {
      graphRef.value?.graph.findById(vertex_id).setState('selected', true)
    } else {
      const item = graphRef.value?.graph.addItem('node', { id: vertex_id, label: name }, true) as Item
      item?.setState('selected', true)
      graphRef.value?.graph.layout()
      graphRef.value?.translateToCenter(graphRef.value?.graph)
    }
  }
  for (const key of Object.keys(edgeObj)) {
    const { dst_id, src_id, label } = edgeObj[key]
    if (graphData.value?.edges?.some((edge) => edge.source === src_id && edge.target === dst_id)) {
      const edge = graphRef.value?.graph.find('edge', (ed) => {
        return ed.getModel().source === src_id && ed.getModel().target === dst_id && ed.getModel().label === label
      })
      edge?.setState('highlight', true)
    } else {
      const item = graphRef.value?.graph.addItem('edge', { label: label, source: src_id, target: dst_id }, true) as Item
      item?.setState('highlight', true)
      graphRef.value?.graph.layout()
      graphRef.value?.translateToCenter(graphRef.value?.graph)
    }
  }
  logicDialogVisible.value = false
}
// 当前快照
const currentSnap = ref<Isnapshot | null>(null)
//快照名称
const snapsHotName = ref('')

// 生成快照图片
const generateSnapsHotImg = () => {
  graphRef.value?.graph?.paint()
  const canvas = graphRef.value?.graph?.get('canvas')
  const nativeCanvas = canvas.get('el')
  const base64 = nativeCanvas.toDataURL('image/png', 1.0)
  console.log(base64)
  return base64
}
// 生成并保存当前快照
const saveSnapsHot = async () => {
  let snapImg
  try {
    snapImg = generateSnapsHotImg()
  } catch (error) {
    ElMessage.warning('图谱不能为空')
    return
  }

  if (snapsHotName.value.trim() === '') {
    ElMessage.warning('请输入快照名称')
    return
  }
  const data = graphRef.value?.graph.save()
  const resSnap = await createSnapshot({
    project_id: projectId.value,
    name: snapsHotName.value,
    thumbnail: snapImg,
    data: data as GraphData,
  })
  console.log(resSnap)
  if (resSnap.code === 0) {
    //生成成功后设置为默认
    const resUpdate = await updateProject({ id: projectId.value, principal: resSnap.data.id })
    if (resUpdate.code === 0) {
      ElMessage.success(resUpdate.message)
    }
  }
}

// 查看快照
const handleView = async (id: number) => {
  await initGraphBySnapId(id)
}
// 更新快照
const handleChoose = (id: number) => {
  ElMessageBox.confirm('将当前图谱更新到快照?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const res = await updateSnapshot({
      id: id,
      name: currentSnap.value?.name ?? '',
      thumbnail: generateSnapsHotImg(),
      data: graphRef.value?.graph.save() as GraphData,
    })
    console.log(res)
    if (res.code === 0) {
      ElMessage.success(res.message)
      initGraph()
    }
  })
}
// 删除快照
const handleDelete = async (id: number) => {
  ElMessageBox.confirm('确认删除?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    if (projectStore.project?.principal === id) {
      ElMessage.warning('默认快照不能删除')
      return
    }
    const res = await deleteSnapshot({ snapshot_id: id })
    console.log(res)
    if (res.code === 0) {
      ElMessage.success(res.message)
      initGraph()
    }
  })
}
//是否显示重命名dialog
const snapsHotRenameDialog = ref(false)
const snapsName = ref('')
//重命名快照
const showRename = (snap: Isnapshot | null) => {
  snapsHotRenameDialog.value = true
  // console.log(object)
  currentSnap.value = snap
}
//重命名快照
const handleRename = async () => {
  try {
    const res = await updateSnapshot({ ...currentSnap.value, name: snapsName.value } as Isnapshot)
    if (res.code === 0) {
      ElMessage.success(res.message)
    }
  } catch (error) {
    console.log(error)
  } finally {
    snapsHotRenameDialog.value = false
  }
}
//设为默认
const handleReset = async (id: number) => {
  console.log(id)
  console.log(projectId.value)
  const res = await updateProject({ id: projectId.value, principal: id })
  if (res.code === 0) {
    ElMessage.success(res.message)
  }
}

// 快照高度
const snapsPanelHeight = ref(0)
// 查询节点panel高度
const searchPanelHeight = ref(0)

onMounted(() => {
  projectStore.page_size = 50
  // 获取项目列表
  loadData()
  snapsPanelHeight.value = document.getElementById('rightPanel')!.offsetHeight
  searchPanelHeight.value = document.getElementById('rightPanel')!.offsetHeight - 200
})

const dragStart = (e: DragEvent, node: any) => {
  e.dataTransfer?.setData('application/json', JSON.stringify(node))
}

onUnmounted(() => {
  projectStore.page_size = 10
})
</script>
<style lang="scss" scoped>
.container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: grid;
  grid-template-columns: auto 300px;
  .left-content {
    .nav-bar {
      height: 40px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 5px;
      gap: 10px;
      background: var(--nav-bar-background);
      .select-box {
        .select {
          min-width: 200px;
        }
      }
      .option-bar {
        display: flex;
        align-items: center;
      }
      .edit-box {
        padding-right: 30px;
      }
    }

    .graph {
      width: 100%;
      height: calc(100% - 40px);
    }
  }
  .right-content {
    height: calc(100% - 50px);
    .layout-panel {
      margin-top: 50px;
      display: flex;
      gap: 10px;
      .tag {
        width: 100px;
        &:hover {
          cursor: pointer;
        }
      }
    }
    .property-panel {
      margin-top: 50px;
    }
    .snaps-panel {
      margin-top: 50px;
      padding: 0 10px;
      .scrollbar-flex-content {
        display: flex;
        flex-direction: column;
        height: fit-content;
        gap: 10px;
        .save-button {
          width: 100%;
        }
        .card {
          flex-shrink: 0;
          .button-box {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            align-items: center;
            justify-items: center;
            gap: 10px;
            :deep(.atlas-app-button) {
              margin: 0;
            }
            .button {
              width: 100px;
              overflow: hidden;
              justify-self: center;
              align-self: center;
            }
          }
        }
      }
    }
    .search-panel {
      margin-top: 50px;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      .scroll-bar {
        .search-result-list {
          padding-left: 70px;
          display: flex;
          align-items: center;
          gap: 10px;
          justify-content: flex-start;
        }
      }
    }
    .filter-panel {
      margin-top: 50px;
      .filter-checkbox-group {
        display: flex;
        flex-direction: column;
      }
    }
    .addnode-panel {
      margin-top: 50px;
    }
    .addedge-panel {
      margin-top: 50px;
    }
    .nodeexpand-panel {
      margin-top: 50px;
    }
    .pathsearch-panel {
      margin-top: 50px;
    }
    .logic-panel {
      margin-top: 50px;
    }
  }
}
</style>
