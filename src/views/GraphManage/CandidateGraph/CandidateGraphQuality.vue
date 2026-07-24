<template>
  <div class="container">
    <div class="step-bar">
      <el-steps :active="activeStep" finish-status="success" simple>
        <el-step title="数据加载" icon="Coin"></el-step>
        <el-step title="类型检查" icon="Checked"></el-step>
        <el-step title="实体检查" icon="Checked"></el-step>
        <el-step title="实体对齐" icon="Switch"></el-step>
        <el-step title="关系检查" icon="Checked"></el-step>
        <el-step title="属性检查" icon="Checked"></el-step>
      </el-steps>
    </div>
    <div class="progress-bar" v-if="percentage > 0 && percentage < 100">
      <el-progress :percentage="percentage" width="100%" :text-inside="true" :stroke-width="26"></el-progress>
    </div>
    <div v-show="activeStep === 0">
      <el-card class="nav">
        <div class="nav-bar">
          <el-space :size="20">
            <el-button type="primary" round plain @click="showSelectDialog" icon="CirclePlus">选择图谱</el-button>
            <el-button type="danger" round plain @click="clearSelected" icon="DeleteFilled">清空</el-button>
          </el-space>
          <el-space :size="20">
            <el-button type="primary" round plain @click="nextStep" :disabled="!selectGraphName"> 下一步</el-button>
          </el-space>
        </div>
      </el-card>
      <el-descriptions border :column="4" style="padding-top: 10px">
        <el-descriptions-item label="关系数量">{{ entityCount }}</el-descriptions-item>
        <el-descriptions-item label="实体数量">{{ relationCount }}</el-descriptions-item>
      </el-descriptions>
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
    <div v-show="activeStep === 1">
      <el-card class="nav">
        <div class="nav-bar">
          <el-space :size="20">
            <span>置信度:</span>
            <el-input-number v-model="confidence_threshold" :precision="1" :step="0.1" :min="0.1" :max="1" />
          </el-space>
          <el-space :size="20">
            <el-button type="primary" round plain @click="handleTypeCheck"> 类型检查</el-button>
            <el-button
              type="primary"
              round
              plain
              @click="handleTypeUpdate"
              :disabled="Object.keys(needHandleEntityTypes).length <= 0"
            >
              类型处理</el-button
            >
            <el-button type="primary" round plain @click="activeStep -= 1"> 上一步</el-button>
            <el-button type="primary" round plain @click="nextStep"> 下一步</el-button>
          </el-space>
        </div>
      </el-card>
      <div class="desc">①对图谱中实体对应的类型进行类型检查</div>
      <div class="grid-1">
        <div style="padding-top: 10px">
          <div class="data-list-updatetitle">
            <span>实体名称</span>
            <span>旧类型</span>
            <span>新类型</span>
            <span>操作</span>
          </div>
          <div class="data-list-update" v-for="(item, idx) in needHandleEntityTypes">
            <div>{{ item.entity }}</div>
            <div><el-input v-model="item.old_type" placeholder="请输入" /></div>
            <div><el-input v-model="item.final_type" placeholder="请输入" /></div>
            <div>
              <el-button type="danger" icon="Remove" round plain size="small" @click="removeEntity(idx)"
                >删除</el-button
              >
            </div>
          </div>
        </div>

        <div>
          <TableWithPageNoCard :table-data="typeIssues">
            <el-table-column header-align="center" align="center" prop="entity" label="实体名称" />
            <el-table-column header-align="center" align="center" prop="issue_type" label="错误类型" />
            <el-table-column header-align="center" align="center" prop="description" label="错误描述" />
            <el-table-column header-align="center" align="center" prop="suggestion" label="建议" />
            <el-table-column header-align="center" align="center" prop="" label="" width="100px">
              <template #default="scope">
                <el-button type="success" icon="CirclePlus" size="small" plain round @click="addEntity(scope.row)"
                  >添加</el-button
                >
              </template>
            </el-table-column>
          </TableWithPageNoCard>
        </div>
      </div>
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
            <el-button type="primary" round plain @click="handlePreFilter"> 预筛选实体</el-button>
            <el-button type="primary" round plain @click="activeStep -= 1"> 上一步</el-button>
            <el-button type="primary" round plain @click="nextStep"> 下一步</el-button>
          </el-space>
        </div>
      </el-card>
      <div class="desc">①预筛选需要进行实体对齐的实体对</div>
      <div class="data-list" v-for="[key, value] in Object.entries(entityPairs)">
        <div>{{ value }}</div>
        <div>{{ key }}</div>
      </div>
    </div>
    <div v-show="activeStep === 3">
      <el-card class="nav">
        <div class="nav-bar">
          <el-space :size="20">
            <span>置信度:</span>
            <el-input-number v-model="confidence_threshold" :precision="1" :step="0.1" :min="0.1" :max="1" />
          </el-space>
          <el-space :size="20">
            <el-button type="primary" round plain @click="handleAlign"> 实体对齐</el-button>
            <el-button type="primary" round plain @click="handleUncertain"> 处理对齐结果</el-button>
            <el-button type="primary" round plain @click="activeStep -= 1"> 上一步</el-button>
            <el-button type="primary" round plain @click="nextStep"> 下一步</el-button>
          </el-space>
        </div>
      </el-card>
      <div class="desc">①对图谱中的实体进行对齐，使得表示同一实体的名称以及类型都相同</div>
      <div class="data-list-col3" v-for="[key, value] in Object.entries(fusedEntities)">
        <div>{{ value }}</div>
        <div>{{ key }}</div>
        <div>
          <el-button type="danger" icon="Remove" round plain size="small" @click="removeAlign(key)">删除</el-button>
        </div>
      </div>
      <div>
        <TableWithPageNoCard :table-data="uncertainEntityPairs">
          <el-table-column header-align="center" align="center" prop="candidate_entity" label="候选实体" />
          <el-table-column header-align="center" align="center" prop="core_entity" label="核心实体" />
          <el-table-column header-align="center" align="center" prop="is_same_entity" label="是否同一实体" />
          <el-table-column header-align="center" align="center" prop="confidence" label="置信度" />
          <el-table-column header-align="center" align="center" prop="reason" label="理由" />
          <el-table-column header-align="center" align="center" prop="" label="" width="100px">
            <template #default="scope">
              <el-button type="success" icon="CirclePlus" size="small" plain round @click="addAlign(scope.row)"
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
            <span>置信度:</span>
            <el-input-number v-model="confidence_threshold" :precision="1" :step="0.1" :min="0.1" :max="1" />
          </el-space>
          <el-space :size="20">
            <el-button type="primary" round plain @click="handleRelationCheck"> 关系检查</el-button>
            <el-button type="primary" round plain @click="handleRelationAlign"> 关系对齐</el-button>
            <el-button type="primary" round plain @click="activeStep -= 1"> 上一步</el-button>
            <el-button type="primary" round plain @click="nextStep"> 下一步</el-button>
          </el-space>
        </div>
      </el-card>
      <div class="desc">①对图谱中的关系信息进行检查，并返回修改结果，以及需要人工审核的列表</div>
      <div>
        <TableWithPageNoCard :table-data="updated_relations">
          <el-table-column header-align="center" align="center" prop="head_type" label="头实体" />
          <el-table-column header-align="center" align="center" prop="old_relation" label="旧关系" />
          <el-table-column header-align="center" align="center" prop="new_relation" label="新关系" />
          <el-table-column header-align="center" align="center" prop="tail_type" label="尾实体" />
          <el-table-column header-align="center" align="center" prop="" label="" width="100px">
            <template #default="scope">
              <el-button type="danger" icon="Remove" size="small" plain round @click="removeRelation(scope.row)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </TableWithPageNoCard>
      </div>
      <div>
        <TableWithPageNoCard :table-data="relation_issues">
          <el-table-column header-align="center" align="center" prop="issue_type" label="不确定类型" />
          <el-table-column header-align="center" align="center" prop="entity_or_relation" label="旧关系" />
          <el-table-column header-align="center" align="center" prop="description" label="描述" />
          <el-table-column header-align="center" align="center" prop="final_relation" label="最终关系" />
          <el-table-column header-align="center" align="center" prop="suggestion" label="建议" />
          <el-table-column header-align="center" align="center" prop="" label="" width="100px">
            <template #default="scope">
              <el-button type="success" icon="CirclePlus" size="small" plain round @click="addRelation(scope.row)"
                >添加</el-button
              >
            </template>
          </el-table-column>
        </TableWithPageNoCard>
      </div>
    </div>
    <div v-show="activeStep === 5">
      <el-card class="nav">
        <div class="nav-bar">
          <el-space :size="20">
            <span>置信度:</span>
            <el-input-number v-model="confidence_threshold" :precision="1" :step="0.1" :min="0.1" :max="1" />
          </el-space>
          <el-space :size="20">
            <el-button type="primary" round plain @click="handleAttributeCheck"> 属性检查</el-button>
            <el-button type="primary" round plain @click="handleAttributeAlign"> 属性对齐</el-button>
            <el-button type="primary" round plain @click="activeStep -= 1" :disabled="isFinished"> 上一步</el-button>
          </el-space>
        </div>
      </el-card>
      <div class="desc">①对图谱数据的属性值进行检查，返回需要人工修改的问题数据以及大模型高置信度的修改结果</div>
      <div>
        <TableWithPageNoCard :table-data="attribute_issues">
          <el-table-column header-align="center" align="center" prop="entity_name" label="实体名称" />
          <el-table-column header-align="center" align="center" prop="entity_type" label="实体类型" />
          <el-table-column header-align="center" align="center" prop="attribute_name" label="冲突的属性名称" />
          <el-table-column header-align="center" align="center" prop="attribute_values" label="冲突的属性值" />
          <el-table-column header-align="center" align="center" prop="llm_suggestion" label="大模型建议值" />
          <el-table-column header-align="center" align="center" prop="" label="" width="100px">
            <template #default="scope">
              <el-button type="success" icon="CirclePlus" size="small" plain round @click="addAttribute(scope.row)"
                >添加</el-button
              >
            </template>
          </el-table-column>
        </TableWithPageNoCard>
      </div>

      <div class="data-list-col3" v-for="[key, value] in Object.entries(updated_attributes)">
        <div>{{ key }}</div>
        <div>{{ value }}</div>
        <div>
          <el-button type="danger" icon="Remove" round plain size="small" @click="removeAttribute(key)">删除</el-button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { saveOrUpdateGraphProcess } from '@/api/graph-apply'
import {
  alignEntities,
  attributeCheck,
  filterEntities,
  getAllCandidateKg,
  handleUncertainEntities,
  preLoadQualityData,
  qualityTypeCheck,
  qualityTypeUpdate,
  relationCheck,
  updateAlignType,
  updateAttr,
  updateEntity,
  updateQuestionType,
  updateRelation,
  updateUncertainType,
} from '@/api/graph-manage/graphmanage'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import { useGraphApplyStore } from '@/store/modules/graph-apply'
import type { TableWithPageNoCardExpose } from '@/types/components/table'
import type { TGraphData } from '@/types/graph-manage'
import { dayjs, ElMessage } from 'element-plus'
import { nextTick, onMounted, ref } from 'vue'
// 当前步骤
const activeStep = ref(0)
// 进度条
const percentage = ref(0)
const nextStep = () => {
  if (activeStep.value < 5) {
    activeStep.value = activeStep.value + 1
  }
}
//--------------------------------------------------------step1--------------------------------------------------------------------------
// 选择图谱
const selectDialogVisible = ref(false)
const showSelectDialog = () => {
  selectDialogVisible.value = true
}
// 清空已选择
const clearSelected = () => {
  selectGraphName.value = ''
  selectGraphId.value = -1
  entityCount.value = 0

  relationCount.value = 0

  total.value = 0
  // 清除表格选择项
  chooseTableRef.value?.clearSelection()
}

// 选择
const chooseGraphTable = ref<TGraphData[]>([])
const chooseGraphTotal = ref(0)
const chooseTableRef = ref<TableWithPageNoCardExpose>()
const selectGraphName = ref<string>()
const selectGraphId = ref<number>(-1)
const total = ref(0)
const handleSelectionChange = (rows: TGraphData[]) => {
  if (rows.length > 1) {
    chooseTableRef.value?.clearSelection()
    const lastRow = rows.at(-1)
    chooseTableRef.value?.toggleRowSelection(lastRow, true)
  }
  nextTick(() => {
    selectGraphId.value = rows[0].id
    selectGraphName.value = rows[0].name
  })
}

// 候选图谱数据
async function loadCandidateGraphData(page: number, page_size: number, containMergeStatus: number = 1) {
  const res = await getAllCandidateKg(page, page_size, containMergeStatus)
  if (res.result) {
    chooseGraphTable.value = res.data
    chooseGraphTotal.value = res.count
  }
}

const cancelChoose = () => {
  selectDialogVisible.value = false
}
const entityCount = ref(0)
const relationCount = ref(0)
const handleImportData = async () => {
  if (selectGraphId.value <= 0) {
    ElMessage({
      type: 'warning',
      message: '请选择图谱',
    })
    return
  }
  const res = await preLoadQualityData({ candidateIdList: [selectGraphId.value], is_core_graph: false })
  if (res.message === '数据加载成功') {
    entityCount.value = res.entities_count
    relationCount.value = res.relations_count
  }
  selectDialogVisible.value = false
}

//--------------------------------------------------------step2--------------------------------------------------------------------------
const confidence_threshold = ref(0.8)
const typeIssues = ref<
  {
    issue_type: string
    entity: string
    description: string
    suggestion: string
  }[]
>([])
const candidate_id = ref(-1)
const typeUpdatedEntities = ref<Record<string, string>>({})
//需要更新的实体类型
const needHandleEntityTypes = ref<
  {
    entity: string
    old_type: string
    final_type: string
  }[]
>([])
const handleTypeCheck = async () => {
  const res = await qualityTypeCheck({ confidence_threshold: confidence_threshold.value })
  typeIssues.value = res.issues
  typeUpdatedEntities.value = res.updated_entities
  candidate_id.value = res.candidate_id
  const resUp = await updateEntity({ updated_entities: res.updated_entities, candidate_id: candidate_id.value })
  if (resUp.code === 200) {
    ElMessage.success(resUp.msg || '同步数据库成功')
  } else {
    ElMessage.warning(resUp.msg || '同步数据库失败')
  }
}

/**
 * 确认类型检查
 * @param entity
 */
const addEntity = (row: { issue_type: string; entity: string; description: string; suggestion: string }) => {
  // 分组1：原类型   分组2：新类型
  const reg = /从'([^']+)'修改为'([^']+)'/
  const [, oldType, newType] = row.suggestion.match(reg) || []
  needHandleEntityTypes.value.push({
    entity: row.entity,
    old_type: oldType || '',
    final_type: newType || '',
  })
}
const removeEntity = (idx: number) => {
  needHandleEntityTypes.value.splice(idx, 1)
}
const isTypeHandled = ref(true)
//更新类型成功
const handleTypeUpdate = async () => {
  const res = await qualityTypeUpdate({ update_entities: needHandleEntityTypes.value })
  if (res) {
    isTypeHandled.value = false
    const resUp = await updateQuestionType({
      update_entities: needHandleEntityTypes.value,
      candidate_id: res.candidate_id,
    })
    if (resUp.code === 200) {
      ElMessage.success(resUp.msg || '同步数据库成功')
    } else {
      ElMessage.warning(resUp.msg || '同步数据库失败')
    }
  }
}
//--------------------------------------------------------step3--------------------------------------------------------------------------
//最长相似字串对比率
const threshold_partial = ref(40)
//编辑距离
const threshold_ratio = ref(40)
const entityPairs = ref<Record<string, string>>({})
const handlePreFilter = async () => {
  const res = await filterEntities({
    threshold_partial: threshold_partial.value,
    threshold_ratio: threshold_ratio.value,
  })
  if (res) {
    entityPairs.value = res
  }
}
//--------------------------------------------------------step4--------------------------------------------------------------------------
const fusedEntities = ref<Record<string, string>>({})
const uncertainEntityPairs = ref<
  {
    candidate_entity: string
    core_entity: string
    is_same_entity: string
    confidence: number
    reason: string
  }[]
>([])
const handleAlign = async () => {
  const res = await alignEntities({
    candidate_entity_pairs: entityPairs.value,
    confidence_threshold: confidence_threshold.value,
  })
  if (res) {
    fusedEntities.value = res.fused_entities
    uncertainEntityPairs.value = res.uncertain_entity_pairs
    if (fusedEntities.value) {
      const res1 = await updateAlignType({ fused_entities: fusedEntities.value, candidate_id: res.candidate_id })
      if (res1.code === 200) {
        ElMessage.success(res1.msg || '同步数据库成功')
      } else {
        ElMessage.warning(res1.msg || '同步数据库失败')
      }
    }
  }
}
const addAlign = (row: {
  candidate_entity: string
  core_entity: string
  is_same_entity: string
  confidence: number
  reason: string
}) => {
  fusedEntities.value[row.candidate_entity] = row.core_entity
}
const removeAlign = (key: string) => {
  delete fusedEntities.value[key]
}
const handleUncertain = async () => {
  const res = await handleUncertainEntities({ dealed_entities_pairs: fusedEntities.value })
  if (res) {
    const res1 = await updateUncertainType({
      dealed_entities_pairs: fusedEntities.value,
      candidate_id: res.candidate_id,
    })
    if (res1.code === 200) {
      ElMessage.success(res1.msg || '同步数据库成功')
    } else {
      ElMessage.warning(res1.msg || '同步数据库失败')
    }
  }
}

//--------------------------------------------------------step5--------------------------------------------------------------------------
const relation_issues = ref<
  {
    issue_type: string
    entity_or_relation: string
    description: string
    final_relation: string
    suggestion: string
  }[]
>([])
const updated_relations = ref<{ head_type: string; old_relation: string; new_relation: string; tail_type: string }[]>(
  []
)

const handleRelationCheck = async () => {
  const res = await relationCheck({ confidence_threshold: confidence_threshold.value })
  if (res) {
    relation_issues.value = res.issues
    updated_relations.value = res.updated_relations
    candidate_id.value = res.candidate_id
  }
}
const addRelation = (row: {
  issue_type: string
  entity_or_relation: string
  description: string
  final_relation: string
  suggestion: string
}) => {
  updated_relations.value.push({
    head_type: row.entity_or_relation.split('->')[0].trim(),
    old_relation: row.entity_or_relation.split('->')[1].trim(),
    new_relation: row.final_relation,
    tail_type: row.entity_or_relation.split('->')[2].trim(),
  })
}
const removeRelation = (row: { head_type: string; old_relation: string; new_relation: string; tail_type: string }) => {
  const idx = updated_relations.value.findIndex((s) => s.head_type === row.head_type && s.tail_type === row.tail_type)
  updated_relations.value.splice(idx, 1)
}
const relationChecked = ref(true)
const handleRelationAlign = async () => {
  const res = await updateRelation({ updated_relations: updated_relations.value, candidate_id: candidate_id.value })
  if (res.code === 200) {
    ElMessage.success(res.msg || '同步数据库成功')
  } else {
    ElMessage.warning(res.msg || '同步数据库失败')
  }
  relationChecked.value = false
}
//--------------------------------------------------------step6--------------------------------------------------------------------------
const attribute_issues = ref<
  {
    entity_name: string
    entity_type: string
    attribute_name: string
    attribute_values: string[]
    llm_suggestion: string
  }[]
>([])
const updated_attributes = ref<Record<string, Record<string, string | number>>>({})
const handleAttributeCheck = async () => {
  const res = await attributeCheck({ confidence_threshold: confidence_threshold.value })
  if (res) {
    attribute_issues.value = res.issues
    updated_attributes.value = res.updated_attributes
    candidate_id.value = res.candidate_id
  }
}
const removeAttribute = (key: string) => {
  delete updated_attributes.value[key]
}
const addAttribute = (row: {
  entity_name: string
  entity_type: string
  attribute_name: string
  attribute_values: string[]
  llm_suggestion: string
}) => {
  const keyStr = `${row.entity_name},${row.entity_type}`
  if (updated_attributes.value[keyStr]) {
    updated_attributes.value[keyStr][row.attribute_name] = row.llm_suggestion
  } else {
    updated_attributes.value[keyStr] = {}
    updated_attributes.value[keyStr][row.attribute_name] = row.llm_suggestion
  }
}
enum ProcessState {
  '未开始' = 0,
  '进行中' = 1,
  '已完成' = 2,
  '流程异常' = 3,
}
const applyStore = useGraphApplyStore()
const isFinished = ref(false)
const handleAttributeAlign = async () => {
  const res = await updateAttr({
    updated_attributes: updated_attributes.value,
    issues: attribute_issues.value.map((item) => ({
      entity_name: item.entity_name,
      entity_type: item.entity_type,
      attribute_name: item.attribute_name,
      update_value: item.llm_suggestion,
    })),
    candidate_id: candidate_id.value,
  })
  if (res.code === 200) {
    // 质检流程完成
    isFinished.value = true
    ElMessage.success('候选图谱质检已完成！')
    // 更新流程
    if (applyStore.process.current.includes('候选融合后质检')) {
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
        ],
        current: ['候选融合更新'],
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
        ],
        current: ['候选融合更新'],
      })
    }
    if (applyStore.process.current.includes('候选图谱质检')) {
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
        ],
        current: ['候选本体融合'],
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
        ],
        current: ['候选本体融合'],
      })
    }
    if (applyStore.process.current.includes('质检候选图谱')) {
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
        ],
        current: ['核心本体融合'],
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
        ],
        current: ['核心本体融合'],
      })
    }
    ElMessage.success(res.msg || '同步数据库成功')
  } else {
    ElMessage.warning(res.msg || '同步数据库失败')
  }
}
onMounted(() => {
  loadCandidateGraphData(1, 10, 1)
})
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
  .grid-1 {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  .data-list-updatetitle {
    background: rgb(26, 60, 91);
    display: grid;
    grid-template-columns: 100px 1fr 1fr 100px;
    gap: 10px;
    margin-bottom: 5px;
  }
  .data-list-update {
    display: grid;
    grid-template-columns: 100px 1fr 1fr 100px;
    gap: 10px;
    padding: 2px 0;
    margin-bottom: 5px;
    & > div {
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
  .entity-warning {
    color: #e6a23c;
    font-size: 12px;
    text-align: left;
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
  .data-list-col3 {
    display: grid;
    gap: 8px;
    grid-template-columns: 1fr 1fr 100px;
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
}
</style>
