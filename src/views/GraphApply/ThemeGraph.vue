<template>
  <div class="container">
    <el-card>
      <div class="nav-bar">
        <el-button type="primary" @click="createDialogVisible = true" plain round>新建主题图谱</el-button>
        <el-button type="danger" @click="reset" plain round>清空选择</el-button>
      </div>
    </el-card>
    <div class="filter-container">
      <div class="left-tree" id="treeContainer">
        <OntologyTree
          ref="treeRef"
          :tree-height="treeHeight"
          :tree-data="treeData"
          :default-checked-keys="[]"
          :has-context-menu="false"
          @sync-g6-with-tree-data="syncG6WithTreeData"
        />
      </div>
      <div class="right-box">
        <div class="graph-container">
          <RelationGraph
            :graph-data="graphData"
            :hasToolBar="false"
            ref="graphRef"
            :has-legend="true"
            :legend-data="legendData"
          />
        </div>
      </div>
    </div>
    <el-dialog v-model="createDialogVisible" title="创建主题图谱">
      <main>
        <el-form ref="formRef" :model="createForm" label-width="80px" :rules="rules">
          <el-form-item label="图谱名称" prop="theme_name">
            <el-input v-model="createForm.theme_name" placeholder=""></el-input>
          </el-form-item>
          <el-form-item label="图谱描述" prop="description">
            <el-input type="textarea" v-model="createForm.description" placeholder=""></el-input>
          </el-form-item>
          <el-form-item label="图谱版本" prop="version">
            <el-input v-model="createForm.version" placeholder=""></el-input>
          </el-form-item>
        </el-form>
      </main>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="save"> 确定 </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { nextTick, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import RelationGraph from '@/components/graph/RelationGraph.vue'
import type { EdgeConfig, Graph, GraphData, NodeConfig } from '@antv/g6'
import { getCoreOntologyTreeData } from '@/api/ontology-manage/ontology'
import type { TreeNode } from '@/types/ontology-manage'
import OntologyTree from '@/components/tree/OntologyTree.vue'
import { getColors } from '@/utils/func/g6'
import type { CoreKG } from '@/types/graph-manage'
import { getCoreKg } from '@/api/graph-manage/graphmanage'
import { ElMessage, type FormInstance, type FormRules, type TreeNodeData } from 'element-plus'
import { createThemeGraph, saveThemeGraphSnaps } from '@/api/graph-apply'
const router = useRouter()
const graphRef = ref<{ graph: Graph; selectedNode: NodeConfig; translateToCenter: (graph: Graph) => void }>()
const graphData = ref<GraphData>()

const createDialogVisible = ref(false)

//图例数据
const legendData = ref<GraphData>()
const coreKg = ref<CoreKG[]>()
async function loadGraphData() {
  const res = await getCoreKg()
  if (res.length > 0) {
    coreKg.value = res

    initGraph()
  }
}
//节点分类
const nodeCategorySet = new Set<string>()
const categories: NodeConfig[] = []
const initGraph = async () => {
  if (coreKg.value) {
    coreKg.value.forEach((tuple: CoreKG) => {
      // 保存节点分类
      if (tuple.headType) {
        nodeCategorySet.add(tuple.headType)
      }
      if (tuple.tailType) {
        nodeCategorySet.add(tuple.tailType)
      }
    })

    Array.from(nodeCategorySet).forEach((category) => {
      //图例数据
      categories?.push({
        id: category,
        label: category,
        type: 'circle',
        style: {
          fill: getColors(category),
        },
      })
    })
    if (categories.length > 0) {
      legendData.value = { nodes: categories }
    }
    const gfdata = convertSixTupleToG6Data(coreKg.value)
    if (gfdata) {
      graphData.value = gfdata
    }
  }
}

// 六元组转G6数据结构
const convertSixTupleToG6Data = (tuples: CoreKG[]): GraphData => {
  const nodes: NodeConfig[] = []
  const edges: EdgeConfig[] = []
  tuples.forEach((tuple) => {
    if (tuple.head) {
      nodes.push({
        id: tuple.head,
        label: tuple.head,
        category: tuple.headType,
        style: {
          fill: getColors(tuple.headType),
        },
      })
    }
    if (tuple.tail) {
      nodes.push({
        id: tuple.tail,
        label: tuple.tail,
        category: tuple.tailType,
        style: {
          fill: getColors(tuple.tailType),
        },
      })
    }

    //添加边
    edges.push({
      source: tuple.head,
      target: tuple.tail,
      label: tuple.relation,
      time: tuple.time,
    })
  })

  return {
    nodes: nodes,
    edges: edges,
  }
}
// 选中的树节点
const checkedTreeNodeNamesSet = new Set<string>()
// 在图上筛选选中的数节点
const syncG6WithTreeData = () => {
  // 清空Set
  checkedTreeNodeNamesSet.clear()
  const _checkedTreeNodes = treeRef.value?.getCheckedNodes()
  const allGraphNodes = graphRef.value?.graph.getNodes()
  if (_checkedTreeNodes && allGraphNodes) {
    _checkedTreeNodes.forEach((node) => {
      checkedTreeNodeNamesSet.add(node.name)
    })
    allGraphNodes.forEach((node) => {
      const category = node._cfg?.model?.category as string
      if (checkedTreeNodeNamesSet.has(category)) {
        graphRef.value?.graph.showItem(node)
      } else {
        graphRef.value?.graph.hideItem(node)
      }
    })
  }
}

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
const treeRef = ref<Expose>()
const treeData = ref<TreeNode[]>([])
// 获取树数据
async function getTreeData() {
  const res = await getCoreOntologyTreeData()
  if (res.result) {
    const _tree = res.data
    if (_tree && _tree.children) {
      treeData.value = _tree.children
    }
  }
}
onMounted(() => {
  // 获取树数据
  getTreeData()
  // 获取图数据
  loadGraphData()
})

// 重置
const reset = () => {
  treeRef.value?.clearChecked()
}
const createForm = reactive({
  theme_name: '',
  description: '',
  version: 'v1',
})
const formRef = ref<FormInstance>()
const rules = ref<
  FormRules<{
    theme_name: string
    description: string
    version: string
  }>
>({
  theme_name: [{ required: true, message: '请输入图谱名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入图谱描述', trigger: 'blur' }],
  version: [{ required: true, message: '请输入图谱版本', trigger: 'blur' }],
})
// 生成快照图片
const generateSnapsHotImg = () => {
  graphRef.value?.graph?.paint()
  const canvas = graphRef.value?.graph?.get('canvas')
  const nativeCanvas = canvas.get('el')
  const base64 = nativeCanvas.toDataURL('image/png', 1.0)
  return base64
}
// 保存快照
const saveSnaps = async (graphName: string) => {
  try {
    const snapImg = generateSnapsHotImg()
    console.log(snapImg)
    //  调用接口
    await saveThemeGraphSnaps({ theme_name: graphName, base64_data: snapImg })
  } catch (error) {
    console.log(error)
  }
}

// 保存
const save = async () => {
  if (checkedTreeNodeNamesSet.size === 0) {
    ElMessage.warning('请选择类别')
    return
  }
  await formRef.value?.validate(async (valid) => {
    if (valid) {
      const res = await createThemeGraph({
        types: Array.from(checkedTreeNodeNamesSet),
        theme_name: createForm.theme_name,
        description: createForm.description,
        creater_version: createForm.version,
        relations: [],
      })
      if (res.code === 200) {
        saveSnaps(createForm.theme_name)
        ElMessage.success('创建成功')
        router.push({
          name: 'ThemeGraph',
        })
      } else {
        ElMessage.warning(res.detail)
      }
    }
  })
}
</script>
<style lang="scss" scoped>
.container {
  height: calc(100vh - 80px);
  overflow: hidden;
  :deep(.atlas-app-card__body) {
    padding: 5px;
  }
  .nav-bar {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    padding: 5px;
    gap: 10px;
    background: var(--nav-bar-background);
    height: 40px;
  }

  .filter-container {
    padding: 10px 0;
    border-radius: 5px;
    display: grid;
    grid-template-columns: auto 1fr;
    height: calc(100vh - 80px - 72px);
    .left-tree {
      display: flex;
      flex-direction: column;
      border-radius: 5px;
      padding: 10px;
      background: var(--nav-bar-background);
      height: calc(100vh - 80px - 92px);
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
        height: calc(100vh - 80px - 72px);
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
}
</style>
