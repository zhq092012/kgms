<template>
  <div class="container">
    <div class="step-bar">
      <el-steps :active="activeStep" finish-status="success" simple>
        <el-step title="数据预加载" icon="Coin"></el-step>
        <el-step title="数据预筛选" icon="Filter"></el-step>
        <el-step title="实体对齐" icon="Finished"></el-step>
        <el-step title="属性对齐" icon="Finished"></el-step>
        <el-step title="关系对齐" icon="Finished"></el-step>
      </el-steps>
    </div>
    <div class="progress-bar" v-if="percentage > 0 && percentage < 100">
      <el-progress :percentage="percentage" width="100%" :text-inside="true" :stroke-width="26"></el-progress>
    </div>
    <div v-show="activeStep === 1">
      <el-card class="nav">
        <div class="nav-bar">
          <el-space :size="20">
            <el-button type="primary" round plain @click="showSelectDialog" icon="CirclePlus">选择图谱</el-button>
            <el-button type="danger" round plain @click="clearSelected" icon="DeleteFilled">清空</el-button>
          </el-space>
          <el-space :size="20">
            <el-button type="primary" round plain @click="nextStep" :disabled="selectGraphName.length <= 0">
              下一步</el-button
            >
          </el-space>
        </div>
      </el-card>
      <div class="desc-box">
        <el-descriptions border :column="4">
          <el-descriptions-item label="候选关系数量">{{ candidate_relations_count }}</el-descriptions-item>
          <el-descriptions-item label="候选属性数量">{{ candidate_properties_count }}</el-descriptions-item>
          <el-descriptions-item label="核心关系数量">{{ core_relations_count }}</el-descriptions-item>
          <el-descriptions-item label="核心属性数量">{{ core_properties_count }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <div class="candidate-graphs">
        <el-text>已选择的候选图谱： </el-text>
        <el-tag type="success" v-if="selectGraphName.length">{{ selectGraphName }}</el-tag>
      </div>
      <div class="graph-container">
        <RelationGraph
          :graph-data="graphData_preview"
          :has-legend="true"
          :legend-data="legendData"
          :layout="getG6Layout('force2')"
        />
      </div>
      <el-dialog class="choose-dialog" title="选择候选图谱" v-model="selectDialogVisible" width="1000">
        <div>
          <div class="table-box">
            <TableWithPageNoCard
              :table-data="chooseGraphTable"
              :count="chooseGraphTotal"
              @handle-selection-change="handleSelectionChange"
              row-key="id"
              ref="chooseTableRef"
              @load-page-data="loadCandidateGraphData"
            >
              <el-table-column type="selection" width="55" :reserve-selection="true" />
              <el-table-column prop="name" label="名称"> </el-table-column>
              <el-table-column prop="comment" label="备注"> </el-table-column>
              <el-table-column prop="creator" label="创建者"> </el-table-column>
              <el-table-column prop="changeTime" label="最后修改">
                <template #default="scope">
                  {{ dayjs(scope.row.changeTime).format('YYYY-MM-DD HH:mm:ss') }}
                </template>
              </el-table-column>
            </TableWithPageNoCard>
          </div>
        </div>
        <div slot="footer" class="footer">
          <el-button @click="cancelChoose" plain type="danger">取 消</el-button>
          <el-button plain type="success" icon="Download" @click="handleImportData">导 入</el-button>
        </div>
      </el-dialog>
    </div>
    <div v-show="activeStep === 2">
      <el-card class="nav">
        <div class="nav-bar">
          <el-space :size="20">
            <span>最长相似字串对比率:</span>
            <el-input-number
              v-model="threshold_partial"
              :min="1"
              :max="100"
              label="最长相似字串对比率"
            ></el-input-number>
            <span>编辑距离:</span>
            <el-input-number v-model="threshold_ratio" :min="1" :max="100" label="编辑距离"></el-input-number>
          </el-space>
          <el-space :size="20">
            <el-button type="primary" round plain @click="preFilterEntities"> 数据预筛选</el-button>
            <el-button type="primary" round plain @click="activeStep -= 1"> 上一步</el-button>
            <el-button
              type="primary"
              round
              plain
              @click="nextStep"
              :disabled="Object.keys(candidateEntityPairs).length <= 0"
            >
              下一步</el-button
            >
          </el-space>
        </div>
      </el-card>
      <div class="desc">①从候选图谱以及核心图谱中筛选出可能匹配的实体对</div>
      <div class="data-list" v-for="[key, value] in Object.entries(candidateEntityPairs)">
        <div>{{ value }}</div>
        <div>{{ key }}</div>
      </div>
    </div>
    <div v-show="activeStep === 3">
      <el-card class="nav">
        <div class="nav-bar">
          <el-space :size="20">
            <span>置信度阈值:</span>
            <el-input-number
              v-model="confidence_threshld"
              :min="0"
              :max="1"
              label="置信度阈值"
              step="0.1"
            ></el-input-number>
          </el-space>
          <el-space :size="20">
            <el-button type="primary" round plain @click="alignmentEntity"> 实体对齐</el-button>
            <el-button type="primary" round plain @click="activeStep -= 1"> 上一步</el-button>
            <el-button type="primary" round plain @click="nextStep"> 下一步</el-button>
          </el-space>
        </div>
      </el-card>
      <div class="desc">
        ①大模型判断后如果置信度高于设定值则直接认定为同一实体，如果低于则认为是不确定的实体对<br />
        ②输入：前一步预筛选出的可能匹配的实体对以及设定的置信度。输出：高置信度且大模型认定为是同一实体的实体对以及不确定的实体对
      </div>
      <div v-if="isEmptyObject(fused_entities)" class="entity-warning">
        *没有实体需要融合,请调整置信度阈值后从下方列表添加或取消此次操作
      </div>
      <div v-else class="entity-list" v-for="[key, value] in Object.entries(fused_entities)">
        <div>{{ key }}</div>
        <div>{{ value }}</div>
        <div>
          <el-button type="danger" size="small" icon="Delete" plain round @click="removeEntity(key, value)"
            >移除</el-button
          >
        </div>
      </div>
      <div>
        <TableWithPageNoCard :table-data="uncertain_entity_pairs">
          <el-table-column header-align="center" align="center" prop="candidate_entity" label="候选图谱实体" />
          <el-table-column header-align="center" align="center" prop="core_entity" label="核心图谱实体" />
          <el-table-column header-align="center" align="center" prop="is_same_entity" label="是否同一实体" />
          <el-table-column header-align="center" align="center" prop="confidence" label="相似度" />
          <el-table-column header-align="center" align="center" prop="reason" label="理由" />
          <el-table-column header-align="center" align="center" prop="" label="" width="100px">
            <template #default="scope">
              <el-button type="success" icon="CirclePlus" size="small" plain round @click="confirmEntity(scope.row)"
                >添加</el-button
              >
            </template>
          </el-table-column>
        </TableWithPageNoCard>
      </div>
    </div>
    <div v-show="activeStep === 4">
      <el-card class="nav">
        <div class="nav-bar">
          <el-space :size="20">
            <span>置信度阈值:</span>
            <el-input-number
              v-model="confidence_threshld"
              :min="0"
              :max="1"
              label="置信度阈值"
              step="0.1"
            ></el-input-number>
          </el-space>
          <el-space :size="20">
            <el-button type="primary" round plain @click="alignmentAttribute"> 属性对齐</el-button>
            <el-button type="primary" round plain @click="activeStep -= 1"> 上一步</el-button>
            <el-button type="primary" round plain @click="nextStep"> 下一步</el-button>
          </el-space>
        </div>
      </el-card>
      <div class="desc">
        ①输入：前一步的实体对齐的最终结果以及置信度阈值。输出：通过大模型判断后的属性对齐结果以及不确定的属性对
      </div>
      <div>
        <el-tabs v-model="activePropsPanel">
          <el-tab-pane label="不确定的属性" name="uncertain">
            <div class="uncertain-box">
              <div class="attribute-box" v-for="uncetainP in uncertain_property_pairs">
                <div class="attribute-flex-top">
                  <div class="l-box" v-for="[key, value] in Object.entries(uncetainP.candidate_property)">
                    <span>{{ key }}</span>
                    <span>{{ value }}</span>
                  </div>
                  <div class="r-box" v-for="[key, value] in Object.entries(uncetainP.core_property)">
                    <span>{{ key }}</span>
                    <span>{{ value }}</span>
                  </div>
                </div>
                <div class="input-box">
                  <el-select v-model="uncetainP.strategy.strategy" placeholder="请选择修改方式" class="select">
                    <el-option v-for="item in options" :key="item.value" :label="item.key" :value="item.value">
                    </el-option>
                  </el-select>
                  <el-input
                    v-model="uncetainP.strategy.final_name"
                    placeholder="属性名"
                    v-show="uncetainP.strategy.strategy !== '保留两个值'"
                  ></el-input>
                  <el-input
                    v-model="uncetainP.strategy.final_value"
                    placeholder="属性值"
                    v-show="uncetainP.strategy.strategy !== '保留两个值'"
                  ></el-input>
                </div>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="需要添加的属性" name="needadd">
            <TableWithPageNoCard :table-data="new_props_to_add">
              <el-table-column header-align="center" align="center" prop="entity" label="实体" />
              <el-table-column header-align="center" align="center" prop="entity_type" label="实体类型" />
              <el-table-column header-align="center" align="center" prop="attr_name" label="属性名" />
              <el-table-column header-align="center" align="center" prop="attr_value" label="属性值" />
              <el-table-column header-align="center" align="center" prop="attr_tag" label="属性标签" />
            </TableWithPageNoCard>
          </el-tab-pane>
          <el-tab-pane label="需要更新的属性" name="needupdate">
            <TableWithPageNoCard :table-data="need_update_attribute_table">
              <el-table-column header-align="center" align="center" prop="entity" label="实体" />
              <el-table-column header-align="center" align="center" prop="entity_type" label="实体类型" />
              <el-table-column header-align="center" align="center" prop="attr_name" label="属性名" />
              <el-table-column header-align="center" align="center" prop="attr_value" label="属性值" />
              <el-table-column header-align="center" align="center" prop="attr_tag" label="属性标签" />
            </TableWithPageNoCard>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
    <div v-show="activeStep === 5">
      <el-card class="nav">
        <div class="nav-bar">
          <el-space :size="20">
            <span>置信度阈值:</span>
            <el-input-number
              v-model="confidence_threshld"
              :min="0"
              :max="1"
              label="置信度阈值"
              step="0.1"
            ></el-input-number>
          </el-space>
          <el-space :size="20">
            <el-button type="primary" round plain @click="alignmentRelation"> 关系对齐</el-button>
            <el-button type="primary" round plain @click="activeStep -= 1" :disabled="finished"> 上一步</el-button>
            <el-button type="primary" round plain @click="submit" :disabled="finished"> 提交</el-button>
          </el-space>
        </div>
      </el-card>
      <div class="desc">①输入：实体对齐结果以及关系对其中置信度阈值 输出：最终融合完成后的关系列表</div>
      <div>
        <TableWithPageNoCard :table-data="fused_relations">
          <el-table-column header-align="center" align="center" prop="head" label="头实体" />
          <el-table-column header-align="center" align="center" prop="head_type" label="头实体类型" />
          <el-table-column header-align="center" align="center" prop="relation" label="关系" />
          <el-table-column header-align="center" align="center" prop="tail" label="尾实体" />
          <el-table-column header-align="center" align="center" prop="tail_type" label="尾实体类型" />
          <el-table-column header-align="center" align="center" prop="time" label="时间">
            <template #default="scope">
              {{ dayjs(scope.row.changeTime).format('YYYY-MM-DD HH:mm:ss') }}
            </template>
          </el-table-column>
        </TableWithPageNoCard>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import {
  attributeAlignment,
  entityAlignment,
  getAllCandidateKg,
  getGraphSixTuplesNotPage,
  getKGCountInfo,
  handleDealedProperties,
  mergeRelation,
  preLoadData,
  prescreenEntities,
  relationAlignment,
} from '@/api/graph-manage/graphmanage'
import type { SixGraphTuple, TGraphData } from '@/types/graph-manage'
import { getColors, getG6Layout } from '@/utils/func/g6'
import type { EdgeConfig, GraphData, NodeConfig } from '@antv/g6'
import { dayjs, ElMessage } from 'element-plus'
import { onMounted, ref } from 'vue'
import RelationGraph from '@/components/graph/RelationGraph.vue'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import { simulateProgress } from '@/utils/func/funcs'
import { insertCoreKgMergeRecord } from '@/api/dashboard'
import { useGraphApplyStore } from '@/store/modules/graph-apply'
import { saveOrUpdateGraphProcess } from '@/api/graph-apply'

interface Expose {
  clearSelection: () => void
  getSelectionRows: () => any[] | undefined
}
// 选择
const chooseGraphTable = ref<TGraphData[]>([])
const chooseGraphTotal = ref(0)
const chooseTableRef = ref<Expose>()
const selectGraphName = ref<string[]>([])
const selectGraphIds = ref<number[]>([])
const total = ref(0)

const coreKGTable = ref<SixGraphTuple[]>([])
const entityCount = ref(0)
const tripleCount = ref(0)
const relationTypeCount = ref(0)
const relationCount = ref(0)
// 选择图谱
const selectDialogVisible = ref(false)
const showSelectDialog = () => {
  selectDialogVisible.value = true
}
const handleSelectionChange = (rows: TGraphData[]) => {
  selectGraphIds.value = rows.map((item) => item.id)
  selectGraphName.value = rows.map((item) => item.name)
}
const cancelChoose = () => {
  selectDialogVisible.value = false
}
const handleImportData = () => {
  if (selectGraphIds.value.length <= 0) {
    ElMessage({
      type: 'warning',
      message: '请选择图谱',
    })
    return
  }
  importDataFromDB()
}
const core_relations_count = ref(0)
const core_properties_count = ref(0)
const candidate_relations_count = ref(0)
const candidate_properties_count = ref(0)
/**
 * 导入数据
 */
const importDataFromDB = async () => {
  // 预加载数据
  const res = await preLoadData({ candidateIdList: selectGraphIds.value })
  if (res.message == '数据加载成功') {
    core_relations_count.value = res.core_relations_count
    core_properties_count.value = res.core_properties_count
    candidate_relations_count.value = res.candidate_relations_count
    candidate_properties_count.value = res.candidate_properties_count
  } else {
    ElMessage.warning('数据加载失败')
    return
  }
  // 初始化
  let _coreKGTable = []
  let _total = 0
  let _entityCount = 0
  let _tripleCount = 0
  let _relationTypeCount = 0
  let _relationCount = 0
  // 累加
  for (const id of selectGraphIds.value) {
    const res1 = await getGraphSixTuplesNotPage(id)
    if (res1.result) {
      // 赋值
      _coreKGTable.push(...res1.data)
      _total += res1.data.length
    }
    const res2 = await getKGCountInfo(id)
    if (res2.result) {
      _entityCount += res2.data?.entityCount
      _tripleCount += res2.data?.tripleCount
      _relationTypeCount += res2.data?.relationTypeCount
      _relationCount += res2.data?.relationCount
    }
  }
  coreKGTable.value = _coreKGTable
  total.value = _total
  entityCount.value = _entityCount
  tripleCount.value = _tripleCount
  relationTypeCount.value = _relationTypeCount
  relationCount.value = _relationCount

  // 构造图谱数据
  getGraphData()

  // 关闭弹框
  selectDialogVisible.value = false
}

// 预览
const graphData_preview = ref<GraphData>()
//节点分类
const nodeCategorySet = new Set<string>()

//图例数据
const legendData = ref<GraphData>()

const getGraphData = async () => {
  coreKGTable.value.forEach((tuple: SixGraphTuple) => {
    // 保存节点分类
    if (tuple.headCategory) {
      nodeCategorySet.add(tuple.headCategory)
    }
    if (tuple.tailCategory) {
      nodeCategorySet.add(tuple.tailCategory)
    }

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
    const gfdata = convertSixTupleToG6Data(coreKGTable.value)
    if (gfdata) {
      graphData_preview.value = gfdata
    }
  })
}

// 六元组转G6数据结构
const convertSixTupleToG6Data = (tuples: SixGraphTuple[]): GraphData => {
  const nodes: NodeConfig[] = []
  const edges: EdgeConfig[] = []
  tuples.forEach((tuple) => {
    //处理头节点
    if (tuple.head) {
      nodes.push({
        id: tuple.head,
        label: tuple.head,
        category: tuple.headCategory,
        style: {
          fill: getColors(tuple.headCategory),
        },
      })
    }
    if (tuple.tail) {
      nodes.push({
        id: tuple.tail,
        label: tuple.tail,
        category: tuple.tailCategory,
        style: {
          fill: getColors(tuple.tailCategory),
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
// 候选图谱数据
async function loadCandidateGraphData(page: number, page_size: number) {
  const res = await getAllCandidateKg(page, page_size)
  if (res.result) {
    chooseGraphTable.value = res.data
    chooseGraphTotal.value = res.count
  }
}

// 清空已选择
const clearSelected = () => {
  selectGraphName.value = []
  selectGraphIds.value = []
  entityCount.value = 0
  tripleCount.value = 0
  relationTypeCount.value = 0
  relationCount.value = 0
  coreKGTable.value = []
  legendData.value = { nodes: [] }
  total.value = 0
  // 清除表格选择项
  chooseTableRef.value?.clearSelection()
  // 清空图
  graphData_preview.value = {}
}

// ==================================================>step2<==================================================

const threshold_partial = ref(35) //最长相似字串对比率
const threshold_ratio = ref(35) //编辑距离
const candidateEntityPairs = ref<Record<string, string>>({})
//判断对象是否为空对象
const isEmptyObject = (o: any) =>
  o !== null && typeof o === 'object' && Object.keys(o).length === 0 && o.constructor === Object
const preFilterEntities = async () => {
  const res = await prescreenEntities({
    threshold_partial: threshold_partial.value,
    threshold_ratio: threshold_ratio.value,
  })
  console.log(res)
  if (res.candidate_entity_pairs) {
    candidateEntityPairs.value = res.candidate_entity_pairs
  }
}
// ==================================================>step3<==================================================
//置信度阈值
const confidence_threshld = ref(0.8)

//已确定的对齐结果
const fused_entities = ref<Record<string, string>>({})
const uncertain_entity_pairs = ref<
  {
    candidate_entity: string
    core_entity: string
    is_same_entity: string
    confidence: number
    reason: string
  }[]
>([])
const alignmentEntity = async () => {
  const res = await entityAlignment({
    candidate_entity_pairs: candidateEntityPairs.value,
    confidence_threshld: confidence_threshld.value,
  })
  console.log(res)
  fused_entities.value = res.fused_entities
  uncertain_entity_pairs.value = res.uncertain_entity_pairs.sort((a, b) => b.confidence - a.confidence)
}
/**
 * 确认实体对齐结果
 * @param entity
 */
const confirmEntity = (entity: {
  candidate_entity: string
  core_entity: string
  is_same_entity: string
  confidence: number
  reason: string
}) => {
  console.log(entity)
  const index = uncertain_entity_pairs.value.findIndex((s) => s.candidate_entity === entity.candidate_entity)
  uncertain_entity_pairs.value.splice(index, 1)

  fused_entities.value = {
    ...fused_entities.value,
    [entity.candidate_entity]: entity.core_entity,
  }
}
const removeEntity = (key: string, value: string) => {
  delete fused_entities.value[key]
  uncertain_entity_pairs.value.push({
    candidate_entity: key,
    core_entity: value,
    is_same_entity: 'false',
    confidence: 0.1,
    reason: '用户确认',
  })
}
// ==================================================>step4<==================================================
const options = [
  { key: '保留单一值', value: '保留单一值' },
  { key: '保留两个值', value: '保留两个值' },
  { key: '创建新属性', value: '创建新属性' },
]
const activePropsPanel = ref('uncertain')
const need_update_attribute_table = ref<
  { entity: string; entity_type: string; attr_name: string; attr_value: string; attr_tag: string }[]
>([])
const need_update_attribute =
  ref<
    Record<string, { entity: string; entity_type: string; attr_name: string; attr_value: string; attr_tag: string }>
  >()
const new_props_to_add = ref<
  { entity: string; entity_type: string; attr_name: string; attr_value: string; attr_tag: string }[]
>([])
const uncertain_property_pairs = ref<
  {
    candidate_property: {
      entity: string
      entity_type: string
      attr_name: string
      attr_value: string
      attr_tag: string
    }
    core_property: {
      entity: string
      entity_type: string
      attr_name: string
      attr_value: string
      attr_tag: string
    }
    llm_response: {
      is_same_semantic: string
      is_conflict: string
      final_name: string
      final_value: string
      strategy: string
      confidence: number
      reason: string
    }
    strategy: {
      final_name: string
      final_value: string
      strategy: string
    }
  }[]
>([])
const alignmentAttribute = async () => {
  const res = await attributeAlignment({
    fused_entities: fused_entities.value,
    confidence_threshld: confidence_threshld.value,
  })
  need_update_attribute.value = res.need_update_attribute
  Object.entries(res.need_update_attribute).forEach(([key, attrs]) => {
    console.log(key)
    need_update_attribute_table.value.push(attrs)
  })
  new_props_to_add.value = res.new_props_to_add
  uncertain_property_pairs.value = res.uncertain_property_pairs
  console.log(res)
}
/**
 * 处理不确定的属性
 */
const handleUncetain = async () => {
  const res = await handleDealedProperties({
    dealed_property_pairs: uncertain_property_pairs.value.map((item) => ({
      candidate_property: item.candidate_property,
      core_property: item.core_property,
      strategy: item.strategy,
    })),
  })
  console.log(res)
}
// ==================================================>step5<==================================================
const fused_relations = ref<
  {
    head: string
    head_type: string
    relation: string
    tail: string
    tail_type: string
    time: number
    candidateId: number
  }[]
>([])
const alignmentRelation = async () => {
  const res = await relationAlignment({
    fused_entities: fused_entities.value,
    confidence_threshld: confidence_threshld.value,
  })
  fused_relations.value = res.need_fused_relations
}
const finished = ref(false)
enum ProcessState {
  '未开始' = 0,
  '进行中' = 1,
  '已完成' = 2,
  '流程异常' = 3,
}
const applyStore = useGraphApplyStore()
const submit = async () => {
  try {
    // 模拟初始进度
    simulateProgress(0, 70, 2000, percentage)
    await handleUncetain()
    await mergeRelation({
      need_fused_relations: fused_relations.value,
      new_props_to_add: new_props_to_add.value,
      need_update_attribute: need_update_attribute.value,
    })
    // 插入融合记录
    await insertCoreKgMergeRecord(selectGraphName.value.map((s) => ({ candidateKgName: s })))
    // 更新流程
    await saveOrUpdateGraphProcess({
      _id: applyStore.process._id,
      state: ProcessState.进行中,
      finished: [
        '开始',
        '知识抽取',
        '数据库抽取',
        '文档抽取',
        'dify抽取',
        '抽取保存',
        '候选融合',
        '候选本体/候选图谱',
        '判断候选图谱数量',
        '融合候选图谱已质检',
        '候选图谱质检',
        '候选本体融合',
        '候选图谱融合',
        '候选融合后质检',
        '候选融合更新',
        '核心融合',
        '候选图谱是否质检',
        '质检候选图谱',
        '核心本体融合',
        '核心图谱融合',
      ],
      current: ['核心图谱质检'],
      notexecuted: [],
      next: [],
      graphId: -1,
      ontologyId: -1,
      graph: applyStore.processGraphAndOnto?.graph,
      onto: applyStore.processGraphAndOnto?.onto,
    })
    applyStore.updateProcess({
      state: ProcessState.进行中,
      finished: [
        '开始',
        '知识抽取',
        '数据库抽取',
        '文档抽取',
        'dify抽取',
        '抽取保存',
        '候选融合',
        '候选本体/候选图谱',
        '判断候选图谱数量',
        '融合候选图谱已质检',
        '候选图谱质检',
        '候选本体融合',
        '候选图谱融合',
        '候选融合后质检',
        '候选融合更新',
        '核心融合',
        '候选图谱是否质检',
        '质检候选图谱',
        '核心本体融合',
        '核心图谱融合',
      ],
      current: ['核心图谱质检'],
    })
    ElMessage.success('融合成功')
    finished.value = true
    // 模拟剩余速度
    simulateProgress(70, 100, 2000, percentage)
  } catch (error) {
    ElMessage({
      type: 'warning',
      message: error instanceof Error ? error.message : '融合失败',
    })
  }
}
// 当前步骤
const activeStep = ref(1)
// 抽取进度
const percentage = ref(0)
const nextStep = () => {
  if (activeStep.value === 1) {
    if (selectGraphIds.value.length === 0) {
      ElMessage({
        type: 'warning',
        message: '请选择图谱',
      })
      return
    }
  }
  if (activeStep.value === 2 && isEmptyObject(candidateEntityPairs.value)) {
    ElMessage({
      type: 'warning',
      message: '请先进行数据预筛选',
    })
    return
  }
  // if (activeStep.value === 3 && isEmptyObject(fused_entities.value)) {
  //   ElMessage({
  //     type: 'warning',
  //     message: '请先进行实体对齐',
  //   })
  //   return
  // }

  if (activeStep.value < 6) {
    activeStep.value = activeStep.value + 1
  }
}
onMounted(() => {
  loadData()
})

function loadData() {
  loadCandidateGraphData(1, 10)
}
</script>

<style lang="scss" scoped>
.container {
  :deep(.atlas-app-card__body) {
    padding: 10px;
  }
  .progress-bar {
    padding-top: 10px;
  }
  .nav {
    margin-top: 10px;
    .nav-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 5px;
      gap: 10px;
      background: var(--nav-bar-background);
    }
  }
  .desc {
    padding: 10px 0;
    text-align: left;
    color: yellowgreen;
  }
  .entity-warning {
    color: #e6a23c;
    font-size: 12px;
    text-align: left;
  }
  .uncertain-box {
    .attribute-box {
      display: flex;
      .attribute-flex-top {
        display: flex;
        justify-content: space-around;
        width: 75%;
        color: #333;
        .l-box {
          display: flex;
          flex: 1;
          flex-direction: column;
          & > span {
            background: rgb(121, 187, 255);
          }
        }
        .r-box {
          display: flex;
          flex: 1;
          flex-direction: column;
          & > span {
            background: rgb(238, 190, 119);
          }
        }
      }
      .input-box {
        display: flex;
        gap: 10px;
        align-items: center;
        padding: 5px;
        .select {
          min-width: 150px;
        }
      }
    }
  }
  .data-list {
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(2, 1fr);
    & > div {
      width: 100%;
      height: 40px;
      line-height: 40px;
      color: #333;
    }
    & > div:nth-child(1) {
      background: rgb(160, 207, 255);
      border-bottom: #666 solid 1px;
    }
    & > div:nth-child(2) {
      background: rgb(238, 190, 119);
      border-bottom: #666 solid 1px;
    }
  }
  .entity-list {
    display: grid;
    gap: 8px;
    grid-template-columns: 1fr 1fr 80px;
    & > div {
      width: 100%;
      height: 40px;
      line-height: 40px;
      color: #333;
    }
    & > div:nth-child(1) {
      background: rgb(160, 207, 255);
      border-bottom: #666 solid 1px;
    }
    & > div:nth-child(2) {
      background: rgb(238, 190, 119);
      border-bottom: #666 solid 1px;
    }
  }
  .desc-box {
    padding-top: 10px;
  }
  .candidate-graphs {
    display: flex;
    flex-wrap: wrap;
    padding: 10px 0;
  }
  .graph-container {
    height: calc(100vh - 300px);
  }
  .process-bar {
    background: var(--tips-background);
    display: flex;
    align-items: center;
    padding: 10px;
    justify-content: space-between;
    margin: 10px 0;

    .tips {
      display: flex;
      align-items: center;
    }
  }
}
</style>
