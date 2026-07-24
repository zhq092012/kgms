<template>
  <div class="container">
    <el-dialog v-model="dialogVisible" title="抽取结果">
      <main>
        <div class="article-box" v-if="articles.length > 0">
          <el-carousel :autoplay="false" height="100px">
            <el-carousel-item v-for="(arc, idx) in articles" :key="idx" style="height: 100px">
              <template #default>
                <el-scrollbar height="100px">
                  <el-text style="padding: 20px">{{ arc }}</el-text>
                </el-scrollbar>
              </template>
            </el-carousel-item>
          </el-carousel>
        </div>
        <div class="tabcontent-table">
          <TableWithPageNoCard :table-data="tableData" row-key="id" ref="tbRef">
            <el-table-column prop="head" label="头实体" :show-overflow-tooltip="true" />
            <el-table-column prop="head_typ" label="头实体类型" :show-overflow-tooltip="true" />
            <el-table-column prop="rel" label="关系" :show-overflow-tooltip="true" />
            <el-table-column prop="tail" label="尾实体" :show-overflow-tooltip="true" />
            <el-table-column prop="tail_typ" label="尾实体类型" :show-overflow-tooltip="true" />
          </TableWithPageNoCard>
        </div>
        <div class="table-bar">
          <el-button type="primary" icon="Upload" plain @click="exportData">保存</el-button>
        </div>
        <div class="graph-box">
          <RelationGraph
            v-if="graphData && legendData"
            :graphData="graphData"
            :has-tool-bar="false"
            :has-context-menu="false"
            :has-legend="true"
            :legend-data="legendData"
            :has-tool-tip="false"
          />
        </div>
      </main>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { exportTextStructExtractData } from '@/api/graph-manage/graphmanage'
import { useGraphStore } from '@/store/modules/graph-manage'
import type { SixTuple_1 } from '@/types/graph-manage'
import { ElMessage } from 'element-plus'
import RelationGraph from '@/components/graph/RelationGraph.vue'
import { ref, watch } from 'vue'
import type { EdgeConfig, GraphData, NodeConfig } from '@antv/g6'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import { getColors } from '@/utils/func/g6'
const graphStore = useGraphStore()
interface Props {
  data: SixTuple_1[] | null
  ids: string[] | null
}
const props = withDefaults(defineProps<Props>(), {
  data: null,
  ids: null,
})
const emit = defineEmits<{
  (e: 'loadData'): void
}>()

const articles = ref<string[]>([])
watch(
  () => props.ids,
  () => {
    console.log(props.ids)
    if (props.ids && props.ids.length > 0) {
      let articleArr: string[] = []
      const arc1 = graphStore.textExtractData?.filter((s) => props.ids?.includes(s._id))
      const arc2 = graphStore.textExtractDataDemoMode?.filter((s) => props.ids?.includes(s._id))

      if (arc1) {
        const content1 = arc1.map((s) => s.content)
        articleArr.push(...content1)
      }
      if (arc2) {
        const content2 = arc2.map((s) => s.content)
        articleArr.push(...content2)
      }
      articles.value = articleArr
    }
  }
)
const dialogVisible = defineModel()

const tableData = ref<SixTuple_1[]>([])

// 导出
const exportData = async () => {
  if (props.data && props.data.length <= 0) {
    ElMessage({
      type: 'warning',
      message: '没有可保存数据',
    })
    return
  }

  const res = await exportTextStructExtractData({ data: tableData.value, ids: props.ids! })
  if (res.result) {
    ElMessage({
      type: 'success',
      message: '导出成功',
    })
    dialogVisible.value = false
    // 重新加载数据
    emit('loadData')
  } else {
    ElMessage({
      type: 'warning',
      message: res.msg,
    })
  }
}
watch(
  () => props.data,
  (newVal) => {
    if (newVal) {
      if (props.data) {
        loadPageData()
        getGraphData()
      }
    }
  }
)

// 图表数据
const graphData = ref<GraphData>()

//图例数据
const legendData = ref<GraphData>()
//节点分类
const nodeCategorySet = new Set<string>()

const getGraphData = () => {
  if (props.data) {
    props.data.forEach((tuple: SixTuple_1) => {
      // 保存节点分类
      if (tuple.head_typ) {
        nodeCategorySet.add(tuple.head_typ)
      }
      if (tuple.tail_typ) {
        nodeCategorySet.add(tuple.tail_typ)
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
    const gfdata = convertSixTupleToG6Data(props.data)
    if (gfdata) {
      graphData.value = gfdata
    }
  }
}
// 六元组转G6数据结构
const convertSixTupleToG6Data = (tuples: SixTuple_1[]): GraphData => {
  const nodes: NodeConfig[] = []
  const edges: EdgeConfig[] = []
  tuples.forEach((tuple) => {
    nodes.push({
      id: tuple.head,
      label: tuple.head,
      category: tuple.head_typ,
      style: { fill: getColors(tuple.head_typ) },
    })
    nodes.push({
      id: tuple.tail,
      label: tuple.tail_typ,
      category: tuple.tail_typ,
      style: { fill: getColors(tuple.tail_typ) },
    })
    //添加边
    edges.push({
      source: tuple.head,
      target: tuple.tail,
      label: tuple.rel,
    })
  })

  return {
    nodes: nodes,
    edges: edges,
  }
}
const loadPageData = () => {
  if (props.data) {
    tableData.value = props.data
  }
}
</script>
<style lang="scss" scoped>
.container {
  .table-bar {
    display: flex;
    justify-content: flex-end;
    padding: 10px 0;
  }
  .tabcontent-table {
    .table-status__item {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2px;
    }
  }
  .tabcontent-pagination {
    display: flex;
    justify-content: flex-end;
    padding: 10px;
  }
  .graph-box {
    height: 400px;
  }
}
</style>
