<template>
  <div class="child-container">
    <div class="graph-container">
      <RelationGraph :graph-data="graphData" />
    </div>
    <div class="table-container">
      <div class="table-panel">
        <el-table
          :data="tableData"
          style="width: 100%"
          border
          stripe
          highlight-current-row
          @current-change="changeCurrent"
        >
          <el-table-column prop="head" label="头实体"> </el-table-column>
          <el-table-column prop="head_typ" label="头实体类型"> </el-table-column>
          <el-table-column prop="rel" label="关系"> </el-table-column>
          <el-table-column prop="tail" label="尾实体"> </el-table-column>
          <el-table-column prop="tail_typ" label="尾实体类型"> </el-table-column>
        </el-table>
      </div>
      <div class="radio-box">
        <el-text>操作形式</el-text>
        <el-radio-group v-model="modifyKey">
          <el-radio label="删除" :value="0"></el-radio>
          <el-radio label="修改实体类别" :value="1"></el-radio>
          <el-radio label="修改链接" :value="2"></el-radio>
        </el-radio-group>
      </div>
      <div class="form-box">
        <el-form ref="formRef" :model="form" label-width="120px">
          <el-form-item label="头实体" prop="head">
            <el-input v-model="form.head" placeholder="" :disabled="headDisable"></el-input>
          </el-form-item>
          <el-form-item label="头实体类型" prop="head_typ">
            <el-input v-model="form.head_typ" placeholder="" :disabled="headTypeDisable"></el-input>
          </el-form-item>
          <el-form-item label="关系" prop="rel">
            <el-input v-model="form.rel" placeholder="" :disabled="relationDisable"></el-input>
          </el-form-item>
          <el-form-item label="尾实体" prop="tail">
            <el-input v-model="form.tail" placeholder="" :disabled="tailDisable"></el-input>
          </el-form-item>
          <el-form-item label="尾实体类型" prop="tail_typ">
            <el-input v-model="form.tail_typ" placeholder="" :disabled="tailTypeDisable"></el-input>
          </el-form-item>
        </el-form>
      </div>
      <div class="footer">
        <el-button type="success" plain round @click="confirm">确定</el-button>
        <el-button type="primary" plain round @click="back">返回</el-button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useGraphStore } from '@/store/modules/graph-manage'
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import RelationGraph from '@/components/graph/RelationGraph.vue'
import type { EdgeConfig, GraphData, NodeConfig } from '@antv/g6'
import type { EvaluationResult, RelationError, RelationErrorOfAlgorithm, SixTuple_1 } from '@/types/graph-manage'
import { getColors } from '@/utils/func/g6'
const router = useRouter()
const store = useGraphStore()
const back = () => {
  router.push({
    name: 'CoreKGQuality',
  })
}

const confirm = () => {
  // 旧数据
  const editTable = tableData.value[0]
  if (editTable) {
    const modifyTable: EvaluationResult = reactive({
      error_typ: 0,
      head: editTable.head,
      head_new: form.head,
      head_typ: editTable.head_typ,
      head_typ_new: form.head_typ,
      pointer: editTable,
      rel: editTable.rel,
      rel_new: form.rel,
      rel_radio: 0,
      tail: editTable.tail,
      tail_new: form.tail,
      tail_typ: editTable.tail_typ,
      tail_typ_new: form.tail_typ,
      update_form: modifyKey.value,
    })
    store.saveModifyTable(modifyTable)
  }
  router.push({
    name: 'CoreKGQuality',
  })
}
const headDisable = ref(true)
const headTypeDisable = ref(true)
const relationDisable = ref(true)
const tailDisable = ref(true)
const tailTypeDisable = ref(true)

const modifyKey = ref(0)
watch(modifyKey, () => {
  if (modifyKey.value === 0) {
    headDisable.value = true
    headTypeDisable.value = true
    relationDisable.value = true
    tailDisable.value = true
    tailTypeDisable.value = true
  }
  if (modifyKey.value === 1) {
    headDisable.value = true
    headTypeDisable.value = false
    relationDisable.value = true
    tailDisable.value = true
    tailTypeDisable.value = false
  }
  if (modifyKey.value === 2) {
    headDisable.value = true
    headTypeDisable.value = true
    relationDisable.value = false
    tailDisable.value = true
    tailTypeDisable.value = true
  }
})

const form = reactive({
  head: '',
  head_typ: '',
  rel: '',
  tail: '',
  tail_typ: '',
})
const graphData = ref<GraphData>()
const tableData = ref<(RelationError | RelationErrorOfAlgorithm)[]>([])
const changeCurrent = (row: RelationError) => {
  form.head = row.head
  form.head_typ = row.head_typ
  form.rel = row.rel
  form.tail = row.tail
  form.tail_typ = row.tail_typ
}
onMounted(() => {
  loadTableData()
  loadGraphData()
})
// 加载图数据
function loadGraphData() {
  getGraphData(store.relatedSixTuple)
}

function loadTableData() {
  const sixTuple = store.editingSixTuple
  if (sixTuple) {
    if ('abnormal_score' in sixTuple) {
      tableData.value.push(sixTuple as RelationErrorOfAlgorithm)
    } else {
      tableData.value.push(sixTuple as RelationError)
    }
    // // 只有一条，当前编辑
    // tableData.value.push(sixTuple)
    // form表单给默认数据
    form.head = sixTuple.head
    form.head_typ = sixTuple.head_typ
    form.rel = sixTuple.rel
    form.tail = sixTuple.tail
    form.tail_typ = sixTuple.tail_typ
  }
}

//节点分类
const nodeCategorySet = new Set<string>()

//图例数据
const legendData = ref<GraphData>()
// 类别配置对象
const categoryConfig: Record<string, Partial<NodeConfig>> = {}
const getGraphData = async (tuples: SixTuple_1[]) => {
  tuples.forEach((tuple: SixTuple_1) => {
    // 保存节点分类
    if (tuple.head_typ) {
      nodeCategorySet.add(tuple.head_typ)
    }
    if (tuple.tail_typ) {
      nodeCategorySet.add(tuple.tail_typ)
    }
  })
  const categoryNodes: NodeConfig[] = []

  Array.from(nodeCategorySet).forEach((category, i) => {
    //配置对象
    categoryConfig[category] = {
      type: 'circle',
      size: 30,
      style: {
        fill: getColors(i),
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
    graphData.value = gfdata
  }
}

// 六元组转G6数据结构
const convertSixTupleToG6Data = (tuples: SixTuple_1[]): GraphData => {
  const nodeSet = new Set<NodeConfig>()
  const edges: EdgeConfig[] = []
  tuples.forEach((tuple) => {
    const head_category = tuple.head_typ
    const head_node = { id: tuple.head, label: tuple.head, category: head_category, ...categoryConfig[head_category] }
    nodeSet.add(head_node)
    const tail_category = tuple.tail_typ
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
</script>
<style lang="scss" scoped>
.child-container {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  .graph-container {
    height: calc(100vh - 60px - 150px);
  }
  .table-container {
    width: 98%;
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
