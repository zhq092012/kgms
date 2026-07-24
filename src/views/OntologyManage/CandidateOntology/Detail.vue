<template>
  <div class="container">
    <div class="layout">
      <!-- 左侧树 -->
      <div class="left-tree" id="treeContainer">
        <OntologyTree
          ref="treeRef"
          :tree-height="treeHeight"
          :tree-data="treeData"
          :default-checked-keys="defaultCheckedkeys"
          :draggable="true"
          @show-tree-node-attribute="showTreeNodeAttribute('Tree')"
          @sync-g6-with-tree-data="syncG6WithTreeData"
          @add-tree-node="addTreeNode"
          @remove-tree-node="removeTreeNode"
          @find-on-graph="findOnGraph"
          @node-drop="handleDrop"
          v-model="addAttibuteDialogVisible"
        />
      </div>

      <!-- 图 -->

      <RelationGraph
        :graphData="graphData"
        ref="graphRef"
        :hasToolBar="true"
        :toolbars="toolbars"
        :hasContextMenu="true"
        :menus="['addproperty', 'viewproperty']"
        @switch-type="switchType"
        @add-edge="addEdge"
        @addproperty="addProperty"
        @viewproperty="showTreeNodeAttribute('Graph')"
        :layout="getG6Layout('force2')"
      />
    </div>
    <!-- 属性列表 -->
    <el-dialog v-model="attrDialogVisible">
      <TableWithPageNoCard :table-data="tableData" :has-page="false" table-title="候选本体属性数据">
        <el-table-column prop="id" label="属性Id" />
        <el-table-column prop="attributeName" label="属性名称" />
        <el-table-column prop="classId" label="类别Id" />
        <el-table-column prop="className" label="类别名称" />
        <!-- <el-table-column prop="belongCandidateId" label="所属候选本体Id" /> -->
        <el-table-column prop="comment" label="备注" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </TableWithPageNoCard>
    </el-dialog>
    <!-- 添加属性 -->
    <el-dialog title="添加节点属性" v-model="addAttibuteDialogVisible" width="500">
      <el-form :model="addAttributeForm" :rules="addAttributeFormRules" ref="addAttributeFormRef">
        <el-form-item label="属性名称" :label-width="100" prop="attributeName">
          <el-input v-model="addAttributeForm.attributeName"></el-input>
        </el-form-item>
        <el-form-item label="属性说明" :label-width="100" prop="comment">
          <el-input v-model="addAttributeForm.comment" type="textarea" :rows="2"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="addAttibuteDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {
  addAttribute,
  addOntologyClass,
  addOntologyRelation,
  deleteAttribute,
  deleteOntologyClass,
  getAttributeById,
  getOntologyEdgesById,
  getOntologyNodesById,
  getTreeDataByOntologyId,
} from '@/api/ontology-manage/ontology'
import type { OntologyEdge, OntologyNode, TreeNode } from '@/types/ontology-manage'
import { ref, onMounted, reactive, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import { Graph, type EdgeConfig, type GraphData, type IEdge, type NodeConfig } from '@antv/g6'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import OntologyTree from '@/components/tree/OntologyTree.vue'
import RelationGraph from '@/components/graph/RelationGraph.vue'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import { getG6Layout } from '@/utils/func/g6'
const route = useRoute()
interface Attibute {
  id: number
  classId: number
  className: string
  attributeName: string
  comment: string
  belongCandidateId: number
}
const treeHeight = computed(() => {
  const dom = document.getElementById('treeContainer')
  return dom?.clientHeight + 'px'
})
const graphRef = ref<{ graph: Graph; selectedNode: NodeConfig; translateToCenter: (graph: Graph) => void }>()
const graphData = ref<GraphData>()
const toolbars = ref<string[]>(['undo', 'redo', 'zoomin', 'zoomout', 'autozoom', 'clear', 'layout', 'addedge', 'mode'])
const switchType = async (type: string) => {
  console.log(type)
}
const addEdge = async (edge: IEdge) => {
  console.log(edge)
  const data = {
    belongCandidateOntologyId: Number(edge.getSource().getModel()['candidateId']),
    headClassName: String(edge.getSource().getModel().label),
    relationName: String(edge.getModel().label),
    tailClassName: String(edge.getTarget().getModel().label),
  }
  const res = await addOntologyRelation(data)
  if (res.result) {
    ElMessage({
      type: 'success',
      message: '添加成功',
    })
  } else {
    ElMessage({
      type: 'warning',
      message: res.msg,
    })
  }
}
// 本体之间的额外关系
const ontologyExtraEdges = ref<OntologyEdge[]>([])
// 本体节点
const ontologyNodes = ref<OntologyNode[]>([])

const contextMenuVisible = ref(false)
// 本体树
const treeRef = ref<{ checkedKeys: (number | string)[]; selectedNode: TreeNode }>()
// 添加树节点
const addTreeNode = () => {
  ElMessageBox.prompt('请输入节点名称', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    inputValidator: (value) => {
      return value.trim() !== ''
    },
    inputErrorMessage: '请输入节点名称',
  })
    .then(async ({ value }) => {
      console.log(value)
      const param = {
        belongCandidateId: treeRef.value?.selectedNode?.belongCandidateId,
        id: '',
        name: value,
        parentId: treeRef.value?.selectedNode?.id,
      }
      const { result, msg } = await addOntologyClass(param)
      if (result) {
        ElMessage({
          type: 'success',
          message: '添加成功',
        })
        // 重新加载数据
        loadData()
      } else {
        ElMessage({
          type: 'warning',
          message: msg,
        })
      }
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '取消输入',
      })
    })
}
// 删除树节点
const removeTreeNode = () => {
  ElMessageBox.confirm('此操作将永久删除此节点，是否继续?', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      const param = {
        belongCandidateId: treeRef.value?.selectedNode?.belongCandidateId,
        id: treeRef.value?.selectedNode?.id,
        name: treeRef.value?.selectedNode?.name,
      }
      const { result, msg } = await deleteOntologyClass(param)
      if (result) {
        ElMessage({
          type: 'success',
          message: '删除成功',
        })
        // 重新加载数据
        loadData()
      } else {
        ElMessage({
          type: 'warning',
          message: msg,
        })
      }
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '取消删除',
      })
    })
}
// 在图上查找
const findOnGraph = () => {
  try {
    const item = graphRef.value?.graph.findById(String(treeRef.value?.selectedNode?.id))
    if (item) {
      graphRef.value?.graph.getNodes().forEach((node) => {
        node.setState('selected', false)
      })
      item?.setState('selected', true)
      graphRef.value?.graph.focusItem(item)
    }
  } catch (error) {
    console.log(error)
  } finally {
    contextMenuVisible.value = false
  }
}
// type Node = RenderContentContext['node']
// 拖拽
const handleDrop = (newTreeData: any[] | undefined) => {
  // 手动获取整棵树的数据
  console.log(newTreeData)
  // 将新的本体树保存到DB
}
// 添加节点属性
const addProperty = () => {
  // 显示Dialog
  addAttibuteDialogVisible.value = true
}

const addAttibuteDialogVisible = ref(false)
// 监听并清空表单
watch(addAttibuteDialogVisible, () => {
  addAttributeForm.attributeName = ''
  addAttributeForm.comment = ''
})
const addAttributeFormRef = ref<FormInstance>()
const addAttributeForm = reactive({
  attributeName: '',
  comment: '',
})
const addAttributeFormRules = ref<
  FormRules<{
    attributeName: string
    comment: string
  }>
>({
  attributeName: [
    {
      required: true,
      message: '请输入属性名称',
      trigger: 'blur',
    },
  ],
  comment: [
    {
      required: true,
      message: '请输入属性说明',
      trigger: 'blur',
    },
  ],
})

// 提交
const submit = async () => {
  const id = Number(treeRef.value?.selectedNode?.id) || Number(graphRef.value?.selectedNode.id)
  const belongCandidateId =
    Number(treeRef.value?.selectedNode?.belongCandidateId) || Number(graphRef.value?.selectedNode.candidateId)
  await addAttributeFormRef.value?.validate(async (validate) => {
    if (validate) {
      try {
        const data = {
          attributeName: addAttributeForm.attributeName,
          belongCandidateId: belongCandidateId,
          classId: id,
          comment: addAttributeForm.comment,
        }
        const { result, msg } = await addAttribute(data)
        if (result) {
          ElMessage({
            type: 'success',
            message: '添加属性成功',
          })
          // 添加成功后查看属性
          showTreeNodeAttribute('Graph')
        } else {
          ElMessage({
            type: 'warning',
            message: msg,
          })
        }
      } catch (error) {
        if (error instanceof Error) {
          ElMessage({
            type: 'warning',
            message: error.message,
          })
        } else {
          ElMessage({
            type: 'warning',
            message: '添加属性失败',
          })
        }
      } finally {
        addAttibuteDialogVisible.value = false
      }
    }
  })
}
const attrDialogVisible = ref(false)
// 查看属性
const showTreeNodeAttribute = async (type: 'Tree' | 'Graph') => {
  const id = type === 'Tree' ? Number(treeRef.value?.selectedNode?.id) : Number(graphRef.value?.selectedNode.id)
  const belongCandidateId =
    type === 'Tree'
      ? Number(treeRef.value?.selectedNode?.belongCandidateId)
      : Number(graphRef.value?.selectedNode.candidateId)
  const { data, result, msg } = await getAttributeById(id, belongCandidateId)
  if (result) {
    tableData.value = data
    attrDialogVisible.value = true
  } else {
    ElMessage({
      type: 'warning',
      message: msg,
    })
  }
}

// 树数据
const treeData = ref<TreeNode[]>([])
// 树默认选中
const defaultCheckedkeys = ref<number[]>([])
// 属性数据
const tableData = ref<Attibute[]>([])

// 删除属性操作
const handleDelete = async (row: Attibute) => {
  console.log('删除:', row)
  // 确认删除逻辑
  const { id } = row
  try {
    const { result, msg } = await deleteAttribute(id)
    if (result) {
      ElMessage({
        type: 'success',
        message: '删除属性成功',
      })
    } else {
      ElMessage({
        type: 'warning',
        message: msg,
      })
    }
  } catch (error) {
    if (error instanceof Error) {
      ElMessage({
        type: 'warning',
        message: error.message,
      })
    }
  } finally {
    attrDialogVisible.value = false
  }
}

// 同步树和图
const syncG6WithTreeData = () => {
  const nodes = graphRef.value?.graph.getNodes()
  nodes?.forEach((node) => {
    const nodeId = node.getModel().id
    if (treeRef.value?.checkedKeys.includes(Number(nodeId))) {
      graphRef.value?.graph.showItem(nodeId!)
    } else {
      graphRef.value?.graph.hideItem(nodeId!)
    }
  })
}

const loadData = async () => {
  const id = route.params.id
  const nodes: NodeConfig[] = []
  const edges: EdgeConfig[] = []
  const res = await getTreeDataByOntologyId(Number(id))
  if (res) {
    const { data, result } = res
    if (result && data) {
      treeData.value = [data]
      defaultCheckedkeys.value = [data.id]
    }
  }
  const resEdge = await getOntologyEdgesById(Number(id))
  if (resEdge) {
    const { data, result } = resEdge
    if (result) {
      ontologyExtraEdges.value = data

      data.forEach((edge) => {
        edges.push({ label: edge.relationName, source: String(edge.headClassId), target: String(edge.tailClassId) })
      })
    }
  }
  const resNode = await getOntologyNodesById(Number(id))
  if (resNode) {
    const { data, result } = resNode
    if (result) {
      ontologyNodes.value = data
      data.forEach((node) => {
        nodes.push({ id: String(node.id), label: node.name, candidateId: node.belongCandidateId })
      })
    }
  }

  graphData.value = {
    nodes,
    edges,
  }
}
// DFS 深度优先搜索
// const renameTreeToLabel = (tree: TreeNode): TreeGraphData | null => {
//   //创建一个栈
//   const stack: [TreeNode, TreeGraphData][] = [[tree, { id: '', label: '', children: [] }]]
//   const newTree: TreeGraphData = { id: '', label: '', children: [] }
//   stack.push([tree, newTree])
//   while (stack.length > 0) {
//     const [node, newNode] = stack.pop()! //弹出栈顶节点
//     newNode.label = node.name
//     newNode.id = String(node.id)
//     //设置默认选中
//     defaultCheckedKeys.value.push(node.id)
//     if (node.children) {
//       for (const child of node.children) {
//         const newChild: TreeGraphData = { id: '', label: '', children: [] }
//         newNode.children?.push(newChild)
//         stack.push([child, newChild])
//       }
//     }
//   }
//   return newTree
// }

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.container {
  height: calc(100vh - 80px);
  .layout {
    height: 100%;
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 10px;
    overflow: hidden;
    .left-tree {
      display: flex;
      flex-direction: column;
      border-radius: 5px;
      padding: 10px;
      background: var(--nav-bar-background);
      height: calc(100vh - 80px);
      box-sizing: border-box;
    }
  }
}
</style>
