<template>
  <template v-if="route.name === 'CoreKG'">
    <div class="container">
      <div class="graph-container">
        <RelationGraph
          :graphData="graphData"
          ref="graphRef"
          :hasToolBar="true"
          :hasContextMenu="false"
          :has-legend="true"
          :group-by-types="groupByTypes"
          :legendData="legendData"
          :toolbars="toolbars"
          @switch-type="switchType"
          @viewproperty="showNodeProperty"
          @show-limit-change="showLimitChange"
          v-model="showPeropertyPanel"
        />
        <div class="property-panel" v-if="showPeropertyPanel">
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
                    >{{ value }}</el-descriptions-item
                  >
                </el-descriptions>
              </div>
            </div>
          </el-scrollbar>
        </div>
      </div>
    </div>
    <el-drawer v-model="drawer" :direction="direction" resizable>
      <template #header>历史记录</template>
      <el-collapse v-model="activeName" accordion>
        <el-collapse-item
          :title="record.createTime"
          :name="index"
          v-for="(record, index) in coreKgMergeRecord"
          :key="index"
        >
          <div style="display: flex; flex-direction: column; align-items: start">
            <div style="display: flex">
              {{ record.record }}
            </div>
            <div style="padding-top: 10px">
              <el-button type="primary" round plain size="small">对比分析</el-button>
              <el-button type="primary" round plain size="small">单独查看</el-button>
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
    </el-drawer>
    <el-dialog title="图谱检索" v-model="searchDigVisible" width="500">
      <el-form :model="searchForm" ref="formRef">
        <el-form-item label="实体名称">
          <el-input v-model="searchForm.start_entity"></el-input>
        </el-form-item>
        <el-form-item label="实体类型">
          <el-input v-model="searchForm.start_type"></el-input>
        </el-form-item>
        <el-form-item label="检索深度">
          <el-input-number v-model="searchForm.depth" :min="1" :max="3" :step="1" />
        </el-form-item>
        <el-form-item label="检索数量">
          <el-input-number v-model="searchForm.size" :min="1000" :max="10000" :step="1000" />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="searchDigVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSearch">确 定</el-button>
      </div>
    </el-dialog>
  </template>
  <template v-else>
    <router-view></router-view>
  </template>
</template>
<script setup lang="ts">
import { useRoute } from 'vue-router'
import { onMounted, reactive, ref } from 'vue'
import { getCoreKg, searchCoreGraph } from '@/api/graph-manage/graphmanage'
import type { CoreKG, INodeProps } from '@/types/graph-manage'
import { Graph, type ComboConfig, type EdgeConfig, type GraphData, type Item, type NodeConfig } from '@antv/g6'
import { getColors } from '@/utils/func/g6'
import RelationGraph from '@/components/graph/RelationGraph.vue'
import { type DrawerProps, type FormInstance } from 'element-plus'
import { getCoreKgMergeRecord } from '@/api/dashboard'
const route = useRoute()
const drawer = ref(false)
const direction = ref<DrawerProps['direction']>()
const activeName = ref('1')
const coreKgMergeRecord = ref<
  {
    record: string
    createTime: string
  }[]
>([])
// 核心图谱更新记录
async function loadCoreKgMergeRecord() {
  const res = await getCoreKgMergeRecord()
  if (res) {
    coreKgMergeRecord.value = res
  }
}
// 工具栏
const toolbars = ref<string[]>([
  'undo',
  'redo',
  'zoomin',
  'zoomout',
  'autozoom',
  'search',
  'reset',
  'clear',
  'layout',
  'prop',
  'limit',
  // 'history',
])
const graphRef = ref<{ graph: Graph; selectedNode: NodeConfig; translateToCenter: (graph: Graph) => void }>()

const nodeProps: INodeProps = reactive({
  title: '',
})
// 切换布局dialog
const searchDigVisible = ref(false)
const handleSearch = async () => {
  const res = await searchCoreGraph(searchForm)
  if (res.code === 200) {
    sixTuples.value = res.data.edges.map((e) => ({
      head: e.head,
      headType: e.head_type,
      relation: e.relation,
      tail: e.tail,
      tailType: e.tail_type,
      time: Date.now().toString(),
    }))
    initGraph()
    searchDigVisible.value = false
  }
}
const formRef = ref<FormInstance>()
interface SearchForm {
  start_entity: string
  start_type: string
  rel_filters: string[]
  depth: number
  size: number
}
const searchForm = reactive<SearchForm>({
  start_entity: '',
  start_type: '',
  rel_filters: [],
  depth: 1,
  size: 1000,
})

const switchType = (type: string) => {
  if (type === 'search') {
    searchDigVisible.value = true
  }
  if (type === 'reset') {
    loadCoreKgData()
  } else if (type === 'history') {
    drawer.value = true
    direction.value = 'rtl'
    loadCoreKgMergeRecord()
  }
}
//graph 是否开启 groupByTypes
const groupByTypes = ref(true)

onMounted(() => {
  loadCoreKgData()
})
const sixTuples = ref<CoreKG[]>()
async function loadCoreKgData(size: number = 1000) {
  const res = await getCoreKg(size)
  if (res.length > 0) {
    sixTuples.value = res
    // 制作图数据结构
    initGraph()
  }
}

const graphData = ref<GraphData>()

//图例数据
const legendData = ref<GraphData>()
// 聚合数据
const combos: ComboConfig[] = []
const initGraph = () => {
  if (sixTuples.value && sixTuples.value.length) {
    //节点分类
    const nodeCategorySet = new Set<string>()
    // 筛选出所有节点的类型
    sixTuples.value.forEach((tuple: CoreKG) => {
      nodeCategorySet.add(tuple.headType)
      nodeCategorySet.add(tuple.tailType)
    })
    // 图例节点数据
    const categoryNodes: NodeConfig[] = []
    nodeCategorySet.delete('')
    // 对筛选后的节点类型循环
    Array.from(nodeCategorySet).forEach((category) => {
      //图例数据
      categoryNodes?.push({
        id: category,
        label: category,
        style: {
          fill: getColors(category),
        },
      })
      //combo赋值为类型
      combos.push({
        id: category,
        label: category,
      })
    })
    if (categoryNodes.length > 0) {
      legendData.value = { nodes: categoryNodes }
    }
    const gfdata = convertSixTupleToG6Data(sixTuples.value)
    if (gfdata) {
      graphData.value = gfdata
    }
  } else {
    graphData.value = { nodes: [], edges: [] }
    legendData.value = []
  }
}
// 展示属性
const showPeropertyPanel = ref(false)
const showNodeProperty = (item: Item) => {
  nodeProps.imgs = []
  nodeProps.introduce = ''
  nodeProps.tags = []
  if (item.getModel().properties) {
    nodeProps.properties = JSON.parse(String(item.getModel().properties)) as Record<string, string>
  }
}
// 图谱显示条数改变
const showLimitChange = (size: number) => {
  loadCoreKgData(size)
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
        properties: tuple.headProperties,
      })
    }
    if (tuple.tail) {
      nodes.push({
        id: tuple.tail,
        label: tuple.tail,
        category: tuple.headType,
        style: {
          fill: getColors(tuple.tailType),
        },
        properties: tuple.tailProperties,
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
    // combos: combos,
  }
}
</script>
<style lang="scss" scoped>
.container {
  :deep(.atlas-app-card__body) {
    padding: 10px;
  }
  .nav-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px;
    gap: 10px;
    background: var(--nav-bar-background);
    .option-bar {
      display: flex;
      gap: 10;
      .select {
        width: 120px;
        padding-right: 10px;
      }
    }
  }
  .graph-container {
    display: grid;
    grid-template-columns: 1fr auto;
    height: calc(100vh - 80px);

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
  .tabcontent-pagination {
    display: flex;
    justify-content: flex-end;
    padding: 10px;
  }
}
</style>
