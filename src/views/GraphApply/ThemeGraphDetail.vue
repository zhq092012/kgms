<template>
  <div class="container">
    <div class="left-tree" id="treeContainer">
      <OntologyTree
        ref="treeRef"
        :tree-height="treeHeight"
        :tree-data="treeData"
        :default-checked-keys="defaultCheckedKeys"
        :has-context-menu="false"
        @sync-g6-with-tree-data="syncG6WithTreeData"
      />
    </div>
    <div class="right-box">
      <div class="graph-container">
        <div class="top-bar">
          <el-text style="padding-right: 20px">图谱名称：{{ graphName }}</el-text>
          <el-radio-group v-model="currentVersion" @change="changeVersion">
            <el-radio
              v-for="(version, index) in versionsList"
              :key="index"
              :label="version"
              :value="version"
            ></el-radio>
          </el-radio-group>
          <span>显示条数:</span>
          <el-input-number
            v-model="showSize"
            @change="loadGraphData"
            :min="1000"
            :max="20000"
            :step="1000"
            size="small"
          ></el-input-number>
          <el-switch
            v-model="showLegend"
            size="large"
            inline-prompt
            active-text="显示图例"
            inactive-text="隐藏图例"
            @change="graphRef?.toggleShowLegend()"
          />
          <el-button size="small" type="primary" round style="margin-left: 30px" @click="handleReason"
            >关联知识</el-button
          >
          <el-button size="small" type="primary" round style="margin-left: 30px" @click="handleInference"
            >推理</el-button
          >
          <el-button size="small" type="success" round style="margin-left: 30px" @click="handleUpdateInference"
            >修改推理</el-button
          >
          <el-button size="small" type="primary" round style="margin-left: 30px" @click="handleSaveInference"
            >保存推理</el-button
          >
          <el-button size="small" type="danger" round style="margin-left: 30px" @click="handleRemoveInference"
            >移除推理</el-button
          >
          <el-button size="small" type="primary" round style="margin-left: 30px" @click="saveSnaps"
            >保存缩略图</el-button
          >
        </div>
        <div class="graph-content">
          <RelationGraph
            ref="graphRef"
            :graph-data="graphData"
            :hasToolBar="false"
            :has-legend="false"
            :legend-data="legendData"
            @switch-type="switchType"
            :layout="getG6Layout('force2')"
            :show-properties="true"
            @viewproperty="showProperties"
          />
        </div>
      </div>
    </div>
    <ModifyReferenceResult :table-data="infer_tuples" v-model="modifyDialogVisible" @update-graph="updateGraph" />

    <el-drawer v-model="propertyDrawerVisible" title="节点属性" direction="rtl" size="360px">
      <div class="property-drawer-content">
        <template v-if="Object.keys(propertyDetail).length">
          <div class="property-node-name">{{ propertyNodeName }}</div>
          <el-descriptions :column="1" border size="small">
            <el-descriptions-item v-for="(value, key) in propertyDetail" :key="key" :label="key">
              {{ value }}
            </el-descriptions-item>
          </el-descriptions>
        </template>
        <el-empty v-else description="暂无属性数据" />
      </div>
    </el-drawer>
  </div>
</template>
<script setup lang="ts">
import RelationGraph from '@/components/graph/RelationGraph.vue'
import { getColors, getG6Layout } from '@/utils/func/g6'
import type { EdgeConfig, Graph, GraphData, INode, Item, NodeConfig } from '@antv/g6'
import { nextTick, onMounted, ref } from 'vue'
import OntologyTree from '@/components/tree/OntologyTree.vue'
import { ElMessage, type TreeNodeData } from 'element-plus'
import type { TreeNode } from '@/types/ontology-manage'
import ModifyReferenceResult from './dialog/ModifyReferenceResult.vue'
import {
  deleteThemeKgInfer,
  getThemeGraphByTag,
  getThemeGraphDetail,
  getThemeGraphReason,
  getThemeGraphTree,
  saveThemeGraphReasoning,
  saveThemeGraphSnaps,
  themeGraphAnalysis,
  themeKgInfer,
  themeKgInferDetail,
} from '@/api/graph-apply'
import { useRoute } from 'vue-router'
import type { InferencedSixtuples, ThemeGraphCreateResult } from '@/types/graph-apply'
const showLegend = ref(false)
const propertyDrawerVisible = ref(false)
const propertyNodeName = ref('')
const propertyDetail = ref<Record<string, string>>({})
// 生成快照图片
const generateSnapsHotImg = () => {
  graphRef.value?.graph?.paint()
  const canvas = graphRef.value?.graph?.get('canvas')
  const nativeCanvas = canvas.get('el')
  const base64 = nativeCanvas.toDataURL('image/png', 1.0)
  return base64
}

// 保存快照
const saveSnaps = async () => {
  try {
    const snapImg = generateSnapsHotImg()
    console.log(snapImg)
    //  调用接口
    await saveThemeGraphSnaps({ theme_name: graphName.value, base64_data: snapImg })
  } catch (error) {
    console.log(error)
  }
}

// 显示属性抽屉
const showProperties = (item: Item) => {
  propertyNodeName.value = (item.getModel().label as string) || (item.getModel().id as string) || ''
  propertyDetail.value = {}

  const rawProperties = item.getModel().properties
  if (rawProperties) {
    let properties: Record<string, unknown> | null
    try {
      properties =
        typeof rawProperties === 'string' ? JSON.parse(rawProperties) : (rawProperties as Record<string, unknown>)
    } catch (error) {
      console.log(error)
      properties = null
    }
    if (properties) {
      propertyDetail.value = Object.fromEntries(
        Object.entries(properties).map(([key, value]) => [
          key,
          typeof value === 'string' ? value : JSON.stringify(value),
        ])
      )
    }
  }
  propertyDrawerVisible.value = true
}

const versionsList = ref<string[]>([])
const currentVersion = ref()
const changeVersion = () => {
  loadThemeGraphTree()
  loadGraphDataAnalysis()
}
const route = useRoute()
// 计算树高度
const treeHeight = ref('')
nextTick(() => {
  const height = document.getElementById('treeContainer')?.clientHeight
  if (height) {
    treeHeight.value = height - 50 + 'px'
  }
})
// 树数据
interface Expose {
  clearChecked: () => void
  getCheckedNodes: () => TreeNodeData[]
  checkedKeys: (number | string)[]
  selectedNode: TreeNode
}
const defaultCheckedKeys = ref<number[]>([])
const treeRef = ref<Expose>()
const treeData = ref<TreeNode[]>([])

// 选中的树节点
const checkedTreeNodeNamesSet = new Set<string>()
// 在图上筛选选中的数节点
const syncG6WithTreeData = () => {
  return
  // // 清空Set
  // checkedTreeNodeNamesSet.clear()
  // const _checkedTreeNodes = treeRef.value?.getCheckedNodes()
  // const allGraphNodes = graphRef.value?.graph.getNodes()
  // if (_checkedTreeNodes && allGraphNodes) {
  //   _checkedTreeNodes.forEach((node) => {
  //     checkedTreeNodeNamesSet.add(node.name)
  //   })
  //   allGraphNodes.forEach((node) => {
  //     const category = node._cfg?.model?.category as string
  //     if (checkedTreeNodeNamesSet.has(category)) {
  //       graphRef.value?.graph.showItem(node)
  //     } else {
  //       graphRef.value?.graph.hideItem(node)
  //     }
  //   })
  // }
}

const graphData = ref<GraphData>()
const graphRef = ref<{
  graph: Graph
  selectedNode: NodeConfig
  translateToCenter: (graph: Graph) => void
  toggleShowLegend: () => void
}>()
//节点分类
const nodeCategorySet = new Set<string>()

//图例数据
const legendData = ref<GraphData>()
const sixTuples = ref<ThemeGraphCreateResult[]>()
// 图谱名称
const graphName = ref('')
// 标签名称
const tagName = ref('')
// 每次显示条数
const showSize = ref(1000)
async function loadGraphData() {
  if (graphName.value) {
    if (tagName.value) {
      const res = await getThemeGraphByTag({ theme_name: graphName.value, types: [tagName.value], relations: [] })
      if (res.data && res.data.length > 0) {
        sixTuples.value = res.data
        // 制作图数据结构
        getGraphData()
      }
    } else {
      const res = await getThemeGraphDetail(graphName.value, currentVersion.value, showSize.value)
      const { projection } = res.data
      sixTuples.value = projection
      // 制作图数据结构
      getGraphData()
    }
  }
}

const getGraphData = async () => {
  if (sixTuples.value) {
    sixTuples.value.forEach((tuple: ThemeGraphCreateResult) => {
      // 保存节点分类
      if (tuple.head_type) {
        nodeCategorySet.add(tuple.head_type)
      }
      if (tuple.tail_type) {
        nodeCategorySet.add(tuple.tail_type)
      }
    })
    const categoryNodes: NodeConfig[] = []
    Array.from(nodeCategorySet).forEach((category, i) => {
      //图例数据
      categoryNodes?.push({
        id: category,
        label: category,
        order: i,
        style: {
          fill: getColors(category),
        },
      })
    })
    if (categoryNodes.length > 0) {
      legendData.value = { nodes: categoryNodes }
    }
    graphData.value = convertSixTupleToG6Data(sixTuples.value)
  }
}

// 六元组转G6数据结构
const convertSixTupleToG6Data = (tuples: ThemeGraphCreateResult[], inferenced: boolean = false): GraphData => {
  const nodes: NodeConfig[] = []
  const edges: EdgeConfig[] = []
  const centralityObj = centrality.value
  let headSize = 5,
    tailSize = 5
  tuples.forEach((tuple) => {
    if (centralityObj) {
      headSize = Number(centralityObj[tuple.head]) * 0.5
      tailSize = Number(centralityObj[tuple.tail]) * 0.5
    }
    if (tuple.head) {
      nodes.push({
        id: tuple.head,
        label: tuple.head,
        size: headSize,
        category: tuple.head_type,
        style: {
          fill: getColors(tuple.head_type),
        },
        properties: tuple.head_properties,
      })
    }
    if (tuple.tail) {
      nodes.push({
        id: tuple.tail,
        label: tuple.tail,
        size: tailSize,
        category: tuple.tail_type,
        style: {
          fill: getColors(tuple.tail_type),
        },
        properties: tuple.tail_properties,
      })
    }

    const style = inferenced ? { stroke: '#00ffcc', lineWidth: 1, lineDash: [5, 5] } : {}
    const labelCfg = inferenced
      ? {
          style: {
            fill: '#00ffcc',
          },
        }
      : {}
    if (tuple.head && tuple.tail) {
      //添加边
      edges.push({
        source: tuple.head,
        target: tuple.tail,
        label: tuple.relation,
        time: tuple.core_time,
        labelCfg: labelCfg,
        style: style,
      })
    }
  })

  return {
    nodes,
    edges,
  }
}

// 默认勾选节点Label
const checkedTreeNodeLabels = ref<string[]>([])
const switchType = (type: string) => {
  if (type === 'filterNode') {
    syncG6WithTreeData()
  }
}
async function loadThemeGraphTree() {
  const res = await getThemeGraphTree({ theme_name: graphName.value, creater_version: currentVersion.value })
  if (res.code === 200) {
    const { core_onto_class, rule_types } = res.data
    treeData.value = core_onto_class
    checkedTreeNodeLabels.value = rule_types
    //设置默认选中
    defaultCheckedKeys.value = getDefaultCheckedKeys(core_onto_class, rule_types, [])
  }
}

// 设置默认选中
const getDefaultCheckedKeys = (tree: TreeNode[], searchStr: string[], checkedKeys: number[]): number[] => {
  return tree.reduce((acc: number[], t) => {
    if (searchStr.includes(t.name!)) {
      acc.push(t.id)
    }
    if (t.children) {
      getDefaultCheckedKeys(t.children, searchStr, checkedKeys)
    }
    return acc
  }, checkedKeys)
}
// 节点权重
const centrality = ref<Record<string, number>>()
async function loadGraphDataAnalysis() {
  const res = await themeGraphAnalysis({ theme_name: graphName.value, query_version: currentVersion.value })
  if (res.code === 200) {
    const { scaled_centrality_log } = res.data
    centrality.value = scaled_centrality_log

    setTimeout(() => {
      loadGraphData()
    }, 1000)
  } else {
    ElMessage.warning(res.detail)
  }
}
// 关联知识
const handleReason = async () => {
  const res = await getThemeGraphReason(graphName.value, currentVersion.value, showSize.value)
  if (res.code === 200) {
    const { theme_tuples } = res.data
    sixTuples.value = theme_tuples
    getGraphData()
  }
}

// 推理
const handleInference = async () => {
  let graphData: GraphData = { nodes: [], edges: [] }

  const inferenced = await themeKgInferDetail(graphName.value, currentVersion.value || 'v1')
  if (inferenced.code === 200 && inferenced.data.infer_tuples.length > 0) {
    infer_tuples.value = inferenced.data.infer_tuples
    graphData = convertSixTupleToG6Data(inferenced.data.infer_tuples as ThemeGraphCreateResult[], true)
  } else {
    const res = await themeKgInfer(graphName.value, currentVersion.value || 'v1')
    if (res.code === 200) {
      const inferenced = res.data.theme_tuples.filter((s) => s.inferred === true)
      if (inferenced.length > 0) {
        infer_tuples.value = inferenced
        graphData = convertSixTupleToG6Data(inferenced as ThemeGraphCreateResult[], true)
      }
    }
  }

  const oldGraphData = graphRef.value?.graph.save()
  const oldNodes = oldGraphData?.nodes as NodeConfig[]
  const oldEdges = oldGraphData?.edges as EdgeConfig[]
  graphData.nodes?.push(...oldNodes)
  graphData.edges?.push(...oldEdges)
  graphRef.value?.graph.read(graphData)
}
// 移除推理
const handleRemoveInference = async () => {
  const res = await deleteThemeKgInfer([graphName.value], currentVersion.value || 'v1')
  if (res.code === 200) {
    ElMessage.success('移除成功')
    loadGraphDataAnalysis()
  }
}

// 修改推理
const infer_tuples = ref<InferencedSixtuples[]>([])
const modifyDialogVisible = ref(false)
const handleUpdateInference = () => {
  modifyDialogVisible.value = true
}
// 更新推理
const updateGraph = (row: InferencedSixtuples) => {
  // const { head, tail, relation } = row
  // const { nodes, edges } = graphRef.value?.graph.save()
}
// 保存推理
const handleSaveInference = async () => {
  const res = await saveThemeGraphReasoning({ theme_name: graphName.value, query_version: currentVersion.value })
  if (res.code === 200) {
    ElMessage.success('保存推理成功')
  }
}

onMounted(() => {
  const params = JSON.parse(route.params.name as string)
  const name = params[0]
  const tag = params[1]
  const versions = params[2] as string[]
  currentVersion.value = params[3] as string
  versionsList.value = versions
  graphName.value = name
  tagName.value = tag

  loadThemeGraphTree()
  loadGraphDataAnalysis()
})
</script>
<style lang="scss" scoped>
.container {
  border-radius: 5px;
  display: grid;
  grid-template-columns: auto 1fr;
  height: calc(100vh - 80px);
  .left-tree {
    display: flex;
    flex-direction: column;
    border-radius: 5px;
    padding: 10px;
    background: var(--nav-bar-background);
    height: calc(100% - 20px);
    .name {
      padding: 2px;
      margin: 2px;
      border-radius: 5px;

      &:hover {
        cursor: pointer;
      }

      &.active {
        background: var(--menu-bg-color--active);
      }
    }
  }
  .right-box {
    width: 100%;
    height: 100%;
    padding-left: 5px;
    .graph-container {
      height: calc(100vh - 80px);
      .top-bar {
        display: flex;
        gap: 10px;
        justify-content: start;
        height: 35px;
        align-items: center;
      }
      .graph-content {
        height: calc(100vh - 120px);
      }
    }
    .filter-group {
      display: flex;
      align-items: center;

      .filter-btn {
        width: 100px;
        background: var(--nav-bar-background);
        padding: 5px;
        border-radius: 5px;
        margin-right: 5px;
      }
      .radio-btn {
        background: var(--nav-bar-background);
      }
    }
  }
}

.property-drawer-content {
  display: flex;
  flex-direction: column;
  gap: 16px;

  .property-node-name {
    font-size: 16px;
    font-weight: 600;
    color: white;
    word-break: break-all;
  }
}
</style>
