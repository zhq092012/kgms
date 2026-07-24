<template>
  <el-dialog v-model="dialogVisible" title="" width="1200">
    <div class="child-container">
      <div class="graph-container">
        <RelationGraph :graph-data="graphData" :layout="getG6Layout('force2')" />
      </div>
      <div class="table-container">
        <div class="table-panel">
          <el-table :data="tableData" border stripe highlight-current-row>
            <el-table-column prop="head" label="头实体"> </el-table-column>
            <el-table-column prop="head_type" label="头实体类型"> </el-table-column>
            <el-table-column prop="rel" label="关系"> </el-table-column>
            <el-table-column prop="tail" label="尾实体"> </el-table-column>
            <el-table-column prop="tail_type" label="尾实体类型"> </el-table-column>
          </el-table>
        </div>
        <div class="form-box">
          <el-form ref="formRef" :model="form" label-width="120px">
            <el-form-item label="头实体" prop="head">
              <el-input v-model="form.head" placeholder=""></el-input>
            </el-form-item>
            <el-form-item label="头实体类型" prop="head_type">
              <div style="display: flex; width: 100%">
                <el-tree-select
                  :props="treeProps"
                  :data="treeData"
                  v-model="form.head_type"
                  check-strictly
                  filterable
                />
              </div>
            </el-form-item>
            <el-form-item label="关系" prop="rel">
              <el-input v-model="form.rel" placeholder=""></el-input>
            </el-form-item>
            <el-form-item label="尾实体" prop="tail">
              <el-input v-model="form.tail" placeholder=""></el-input>
            </el-form-item>
            <el-form-item label="尾实体类型" prop="tail_type">
              <div style="display: flex; width: 100%">
                <el-tree-select
                  :props="treeProps"
                  :data="treeData"
                  v-model="form.tail_type"
                  check-strictly
                  filterable
                />
              </div>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button type="primary" @click="cancel" plain round>取消</el-button>
      <el-button type="success" @click="confirm" plain round>确定</el-button>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import RelationGraph from '@/components/graph/RelationGraph.vue'
import type { EdgeConfig, GraphData, NodeConfig } from '@antv/g6'
import type { SixTuple } from '@/types/graph-manage'
import { getColors, getG6Layout } from '@/utils/func/g6'

import { getCoreOntologyTreeData } from '@/api/ontology-manage/ontology'
import type { TreeNode } from '@/types/ontology-manage'
const dialogVisible = defineModel()
interface Props {
  rowData: SixTuple
}
// 树配置
const treeProps = {
  children: 'children',
  label: 'name',
  value: 'name',
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'updateEditRow', row: SixTuple): void
}>()
const confirm = () => {
  emit('updateEditRow', form)
  dialogVisible.value = false
}
// 树数据
const treeData = ref<TreeNode[]>([])
async function loadTreeData() {
  const res = await getCoreOntologyTreeData()
  if (res) {
    const { data, result } = res
    if (result) {
      treeData.value = [data as TreeNode]
    }
  }
}

const form = reactive({
  head: '',
  head_type: '',
  rel: '',
  tail: '',
  tail_type: '',
})
const graphData = ref<GraphData>()
const tableData = ref<SixTuple[]>([])

watch(
  () => props.rowData,
  () => {
    loadTableData()
    loadGraphData()
  },
  {
    deep: true,
  }
)
// 加载图数据
function loadGraphData() {
  getGraphData([props.rowData])
}
const cancel = () => {
  dialogVisible.value = false
}
function loadTableData() {
  tableData.value = []
  tableData.value = [props.rowData]
  const sixTuple = props.rowData
  if (sixTuple) {
    form.head = sixTuple.head
    form.head_type = sixTuple.head_type
    form.rel = sixTuple.rel
    form.tail = sixTuple.tail
    form.tail_type = sixTuple.tail_type
  }
}

//节点分类
const nodeCategorySet = new Set<string>()

//图例数据
const legendData = ref<GraphData>()
// 类别配置对象
const categoryConfig: Record<string, Partial<NodeConfig>> = {}
const getGraphData = async (tuples: SixTuple[]) => {
  tuples.forEach((tuple: SixTuple) => {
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
    //配置对象
    categoryConfig[category] = {
      type: 'circle',
      size: 30,
      style: {
        fill: getColors(category),
      },
    }
    //图例数据
    categoryNodes?.push({
      id: category,
      label: category,
      order: i,
      ...categoryConfig[category],
    })
  })
  if (categoryNodes.length > 0) {
    legendData.value = { nodes: categoryNodes }
  }
  const gfdata = convertSixTupleToG6Data(tuples)
  if (gfdata) {
    setTimeout(() => {
      graphData.value = gfdata
    }, 1000)
  }
}

// 六元组转G6数据结构
const convertSixTupleToG6Data = (tuples: SixTuple[]): GraphData => {
  const nodeSet = new Set<NodeConfig>()
  const edges: EdgeConfig[] = []
  tuples.forEach((tuple) => {
    const head_category = tuple.head_type
    const head_node = { id: tuple.head, label: tuple.head, category: head_category, ...categoryConfig[head_category] }
    nodeSet.add(head_node)
    const tail_category = tuple.tail_type
    const tail_node = { id: tuple.tail, label: tuple.tail, category: tail_category, ...categoryConfig[tail_category] }
    nodeSet.add(tail_node)
    //添加边
    edges.push({
      source: tuple.head,
      target: tuple.tail,
      label: tuple.rel,
    })
  })
  return {
    nodes: Array.from(nodeSet),
    edges: edges,
  }
}
onMounted(() => {
  loadTreeData()
})
</script>

<style lang="scss" scoped>
.child-container {
  display: grid;
  grid-template-columns: 400px 1fr;
  .graph-container {
    height: 300px;
  }
  .table-container {
    padding: 10px;
    .table-panel {
      padding-left: 120px;
    }
    .radio-box {
      padding: 10px 0;
      padding-left: 120px;
      display: flex;
      justify-content: flex-start;
      gap: 10px;
    }
    .form-box {
      padding: 10px 0;
    }
    .footer {
      display: flex;
      padding: 10px 0;
      justify-content: flex-end;
    }
  }
}
</style>
