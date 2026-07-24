<template>
  <template v-if="route.name === 'CoreKGFix'">
    <div class="container">
      <div class="step-bar">
        <el-steps :active="activeStep" finish-status="success" simple>
          <!-- <el-step title="完整性检测" icon="Tickets"></el-step> -->
          <el-step title="链接预测" icon="WarnTriangleFilled"></el-step>
          <el-step title="链接补全" icon="CircleCheck"></el-step>
        </el-steps>
      </div>
      <div class="progress-bar" v-if="percentage > 0 && percentage < 100">
        <el-progress :percentage="percentage" width="100%" :text-inside="true" :stroke-width="26"></el-progress>
      </div>

      <!-- 完整性检测 -->
      <!-- <div v-show="activeStep === 1">
        <el-card style="margin: 10px 0px">
          <div class="counter">
            <el-space :size="5" spacer="">
              <el-text class="text">完整性检测阈值</el-text>
              <el-input-number
                :min="0"
                :max="1"
                :step="0.1"
                v-model="completeRange"
                @change="handleInterityMiss"
              ></el-input-number>
            </el-space>
            <el-space :size="20" spacer="">
              <el-button type="primary" round plain @click="nextStep"> 下一步</el-button>
            </el-space>
          </div>
        </el-card>
        <div class="main-box">
          <div class="tree-box" id="treeContainer">
      
            <OntologyTree
              ref="treeRef"
              :tree-height="treeHeight"
              :tree-data="treeData"
              :show-check-box="false"
              :has-context-menu="false"
              @tree-node-click="treeNodeClick"
            />
          </div>
          <div class="right-panel">
            <div class="table-box">
              <TableWithPage :table-data="missing_situations_table">
                <el-table-column prop="label" label="类别"> </el-table-column>
                <el-table-column prop="ent" label="实体"> </el-table-column>
                <el-table-column prop="missing_count" label="缺失关系数"> </el-table-column>
                <el-table-column label="操作">
                  <template #default="scope">
                    <el-button
                      type="primary"
                      v-if="scope.row.missing_count > 0"
                      plain
                      size="small"
                      @click="handleGetRelations(scope.row)"
                      >预测</el-button
                    >
                  </template>
                </el-table-column>
              </TableWithPage>
            </div>
          </div>
        </div>
      </div> -->
      <!-- 链接预测 -->
      <div v-show="activeStep === 1">
        <el-card style="margin: 10px 0">
          <div class="nav-bar">
            <el-space :size="20" spacer="">
              <el-select class="sel" v-model="mod" placeholder="请选择模型">
                <el-option v-for="item in modOps" :key="item.value" :label="item.label" :value="item.label">
                </el-option>
              </el-select>
              <el-select class="sel" v-model="entity" placeholder="请选择实体">
                <el-option v-for="item in entityOps" :key="item.value" :label="item.value" :value="item.value">
                </el-option>
              </el-select>
              <el-select class="sel" v-model="relation" placeholder="请选择关系">
                <el-option v-for="item in relationOps" :key="item.value" :label="item.value" :value="item.value">
                </el-option>
              </el-select>
              <el-button type="success" @click="confrimPredict" plain round>确定</el-button>

              <!-- <el-button type="primary" @click="getDemoTableData" plain round>预测演示</el-button> -->

              <el-button type="primary" @click="link_prediction" plain round>开始预测</el-button>
              <el-tooltip class="item" effect="dark" content="预提交选择好的链接预测结果" placement="top-start">
              </el-tooltip>
            </el-space>
            <el-space :size="20" spacer="">
              <el-button type="primary" round plain @click="activeStep = 1"> 上一步</el-button>
              <el-button type="primary" round plain @click="nextStep"> 下一步</el-button>
            </el-space>
          </div>
        </el-card>

        <div class="grid-box">
          <TableWithPage :table-data="predictDemoTable">
            <el-table-column prop="ent" label="实体"> </el-table-column>
            <el-table-column prop="ent_typ" label="实体类型"></el-table-column>
            <el-table-column prop="rel" label="关系"></el-table-column>
            <el-table-column label="操作">
              <template #default="scope">
                <el-button type="danger" plain size="mini" @click="handleDelete(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </TableWithPage>
          <TableWithPage :table-data="predictTableBefore">
            <el-table-column label="头实体" prop="head" :show-overflow-tooltip="true"> </el-table-column>
            <el-table-column label="头实体类型" prop="head_typ"> </el-table-column>
            <el-table-column prop="rel" label="关系"></el-table-column>
            <el-table-column label="尾实体">
              <template #default="scope">
                <span v-if="scope.row.tail != null">{{ scope.row.tail }}</span>
              </template>
            </el-table-column>
            <el-table-column label="尾实体类型" prop="tail_typ">
              <template #default="scope">
                <span v-if="scope.row.tail_typ != null">{{ scope.row.tail_typ }}</span>
              </template>
            </el-table-column>
            <el-table-column label="预测结果">
              <template #default="scope">
                <el-button type="text" @click="displayTailDetailTable(scope.row)">选择预测结果</el-button>
              </template>
            </el-table-column>
            <el-table-column prop="time" label="时间"></el-table-column>
          </TableWithPage>
        </div>
        <el-dialog v-model="predictDialogVisible" title="预测结果">
          <TableWithPageNoCard :table-data="predictResTable">
            <el-table-column label="尾实体">
              <template #default="scope">
                {{ scope.row[0] }}
              </template>
            </el-table-column>
            <el-table-column label="尾实体类型">
              <template #default="scope">
                {{ scope.row[3] }}
              </template>
            </el-table-column>
            <el-table-column label="预测概率">
              <template #default="scope">
                {{ scope.row[2] }}
              </template>
            </el-table-column>
            <el-table-column label="操作">
              <template #default="scope">
                <el-button type="success" icon="CircleCheckFilled" size="small" @click="choosePredict(scope.row)"
                  >选择</el-button
                >
              </template>
            </el-table-column>
          </TableWithPageNoCard>
        </el-dialog>
      </div>
      <!-- 链接补全 -->
      <div v-show="activeStep === 2">
        <div class="comment-bar">
          <el-text type="danger">规则说明：</el-text>
          <el-text type="warning">①：遍历核心图谱，为“属于某国家的地区”和“对应国家”之间添加“隶属”链接。</el-text>
          <el-text type="warning">②：遍历核心图谱，为“只有地区信息的人”和“地区的对应国家”之间添加“国籍”链接。</el-text>
        </div>
        <el-card style="margin-bottom: 10px">
          <div class="nav-bar">
            <el-button type="primary" @click="startCompletion" plain round>开始检测</el-button>
            <el-space :size="20" spacer="">
              <el-button type="primary" round plain @click="activeStep = 2"> 上一步</el-button>
              <el-button type="primary" round plain @click="handleComplete"> 完成补全</el-button>
            </el-space>
          </div>
        </el-card>
        <div>
          <TableWithPage :table-data="completionTable">
            <el-table-column label="头实体" prop="head"> </el-table-column>
            <el-table-column label="头实体类型" prop="head_typ"></el-table-column>
            <el-table-column label="关系" prop="rel"> </el-table-column>
            <el-table-column label="尾实体" prop="tail"> </el-table-column>
            <el-table-column label="尾实体类型" prop="tail_typ"></el-table-column>
            <el-table-column prop="time" label="时间">
              <template #default>
                {{ dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss') }}
              </template>
            </el-table-column>
          </TableWithPage>
        </div>
      </div>
    </div>
  </template>
  <template v-else>
    <router-view></router-view>
  </template>
</template>
<script setup lang="ts">
import {
  integrity_results_and_missing_res,
  getEntitySet,
  getRelationSet,
  getModSet,
  get_link_prediction,
  getLinkCompletion,
  handleCompletion,
  return_tuple_integrity_graph,
} from '@/api/graph-manage/graphmanage'
import type { PredictResult, SixTuple_1 } from '@/types/graph-manage'
import { computed, onMounted, ref } from 'vue'
import { getCoreOntologyData } from '@/api/ontology-manage/ontology'
import type { TreeNode } from '@/types/ontology-manage'
import OntologyTree from '@/components/tree/OntologyTree.vue'
import TableWithPage from '@/components/table/TableWithPage.vue'
import { useRoute, useRouter } from 'vue-router'
import { dayjs, ElMessage } from 'element-plus'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
const route = useRoute()
const router = useRouter()
const treeRef = ref()
/***************************************************************【步骤一】*************************************************************************************** */
// 树数据
const treeData = ref<TreeNode[]>([])
const treeHeight = computed(() => {
  const dom = document.getElementById('treeContainer')
  return dom?.offsetHeight + 'px'
})

const missing_situations_table = ref<
  { label: string; ent: string; missing_count: number; missing_tuple: SixTuple_1[] }[]
>([])
const handleGetRelations = async (row: {
  label: string
  ent: string
  missing_count: number
  missing_tuple: SixTuple_1[]
}) => {
  const res = await return_tuple_integrity_graph({ ent: row.ent, ent_typ: row.label, missing_tuple: row.missing_tuple })
  if (res) {
    loadSelectData()
    activeStep.value = 2
    predictDemoTable.value = []
    predictTableBefore.value = []
    res.tuple_integrity_graph.forEach((s) => {
      predictDemoTable.value.push({ ent: s.head, ent_typ: s.head_typ, rel: s.rel })
    })
  }
}
const completeRange = ref(0.5)
const selectedTreeNode = ref<TreeNode>()
const treeNodeClick = async (data: TreeNode, node: any) => {
  console.log(data, node)
  selectedTreeNode.value = data
  const res = await integrity_results_and_missing_res({ data: String(data.name), rate: completeRange.value })
  if (res.missing_situations_table && res.missing_situations_table.length > 0) {
    missing_situations_table.value = res.missing_situations_table
  } else {
    missing_situations_table.value = []
  }
}
//改变完整性阈值
const handleInterityMiss = async () => {
  const treeNodeLabel = String(selectedTreeNode.value?.name)
  const res = await integrity_results_and_missing_res({ data: treeNodeLabel, rate: completeRange.value })
  if (res.missing_situations_table && res.missing_situations_table.length > 0) {
    missing_situations_table.value = res.missing_situations_table
  } else {
    missing_situations_table.value = []
  }
}
/***************************************************************【步骤二】*************************************************************************************** */
const mod = ref('')
const entity = ref('')
const relation = ref('')
const modOps = ref<{ label: string; value: string }[]>([])
const entityOps = ref<{ ent_typ: string; value: string }[]>([])
const relationOps = ref<{ value: string }[]>([])
async function loadSelectData() {
  const { data: entityData } = await getEntitySet()
  const { data: relationData } = await getRelationSet()
  const { data: modData } = await getModSet()
  modOps.value = modData
  entityOps.value = entityData
  relationOps.value = relationData
}

const predictDemoTable = ref<{ ent: string; ent_typ: string; rel: string }[]>([])

// 确定预测筛选结果
const confrimPredict = () => {
  if (mod.value === '') {
    ElMessage.warning('请选择模型!')
    return
  }
  if (entity.value === '') {
    ElMessage.warning('请选择实体!')
    return
  }
  if (relation.value === '') {
    ElMessage.warning('请选择关系!')
    return
  }
  const _entity = entityOps.value.find((s) => s.value === entity.value)

  const newRow = {
    ent: entity.value,
    ent_typ: _entity?.ent_typ ?? '',
    rel: relation.value,
  }
  predictDemoTable.value = []
  predictDemoTable.value.push(newRow)
}
// 删除
const handleDelete = (row: { ent: string; ent_typ: string; rel: string }) => {
  const index = predictDemoTable.value.findIndex((s) => s.ent === row.ent)
  predictDemoTable.value.splice(index, 1)
}

// 需要预测的数据
const predictTableBefore = ref<PredictResult[]>([])

// 开始识别
const link_prediction = async () => {
  if (mod.value === '') {
    ElMessage.warning('请选择链接预测模型！')
    return
  }
  if (entity.value === '') {
    ElMessage.warning('请选择实体！')
    return
  }
  if (relation.value === '') {
    ElMessage.warning('请选择关系！')
    return
  }
  if (predictDemoTable.value.length === 0) {
    ElMessage.warning('请选择待预测三元组！')
    return
  }
  const param = {
    ent_and_rel: predictDemoTable.value,
    model_name: mod.value,
  }
  const res = await get_link_prediction({ data: param })
  if (res.data) {
    const { preds } = res.data
    if (preds.length > 0) {
      predictTableBefore.value = []
      predictDemoTable.value.forEach((row, index) => {
        const newRow: PredictResult = {
          head: row.ent,
          head_typ: row.ent_typ,
          rel: row.rel,
          tail: null,
          tail_typ: null,
          predictTable: preds[index],
        }
        predictTableBefore.value.push(newRow)
      })
    }
  }
}
// 预测结果
const predictResTable = ref<any[]>([])
const predictDialogVisible = ref(false)
const currentPredictRow = ref<PredictResult>()
// 详情
const displayTailDetailTable = (row: PredictResult) => {
  currentPredictRow.value = row
  predictResTable.value = row.predictTable as any[]
  predictDialogVisible.value = true
}
// 选择预测结果
const choosePredict = (row: any) => {
  if (row) {
    const newRow = { ...currentPredictRow.value, tail: row[0], tail_typ: row[3] }
    currentPredictRow.value = newRow as PredictResult
    const { head, head_typ, tail, tail_typ, rel } = currentPredictRow.value
    const item = predictTableBefore.value.find((s) => s.head == head && s.head_typ == head_typ && s.rel == rel)
    if (item) {
      item.tail = tail
      item.tail_typ = tail_typ
    }
    predictDialogVisible.value = false
  }
}
/***************************************************************【步骤三】*************************************************************************************** */
const completionTable = ref<SixTuple_1[]>([])
const startCompletion = async () => {
  const res = await getLinkCompletion()
  if (res.data) {
    completionTable.value = res.data
  }
  // 添加预测的关系
  if (predictTableBefore.value) {
    predictTableBefore.value.forEach((s) => {
      completionTable.value.push({
        head: s.head,
        head_typ: s.head_typ,
        rel: s.rel,
        tail: String(s.tail),
        tail_typ: String(s.tail_typ),
      })
    })
  }
}
const btnDisabled = ref(false)
// 关系补全
async function handleComplete() {
  const res = await handleCompletion({ res: completionTable.value })
  if (res.result) {
    btnDisabled.value = true
    ElMessage.success('关系补全成功')
    router.push({
      name: 'CoreKgCache',
    })
  } else {
    ElMessage.warning('关系补全失败')
  }
}
const activeStep = ref(1)
// 抽取进度
const percentage = ref(0)

const nextStep = () => {
  if (activeStep.value < 2) {
    activeStep.value = activeStep.value + 1
  }
}

onMounted(() => {
  loadData()
  loadSelectData()
})
function loadData() {
  getAllOntologyData()
}

async function getAllOntologyData() {
  const res = await getCoreOntologyData()
  if (res.result) {
    treeData.value = res.data
  }
}
</script>
<style lang="scss" scoped>
.container {
  :deep(.atlas-app-card__body) {
    padding: 10px;
  }
  .comment-bar {
    padding: 10px 0;
    display: flex;
    justify-content: flex-start;
  }
  .process-bar {
    background: var(--tips-background);
    display: flex;
    align-items: center;
    padding: 5px;
    justify-content: space-between;
    margin-top: 10px;
    .tips {
      display: flex;
      align-items: center;
    }
  }
  .progress-bar {
    padding: 10px 0;
  }
  .counter {
    width: 100%;
    display: flex;
    justify-content: space-between;
    gap: 10px;
    .text {
      padding-left: 10px;
    }
  }

  .main-box {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 10px;
    .tree-box {
      width: 300px;
      display: flex;
      flex-direction: column;
      border-radius: 5px;
      padding: 10px;
      background: var(--nav-bar-background);
      height: calc(100vh - 220px);
    }
    .right-panel {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      .table-box {
        width: 100%;
        :deep(.table-card-content) {
          margin: 0;
        }
      }
    }
  }

  .nav-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px;
    gap: 10px;
    background: var(--nav-bar-background);

    .sel {
      width: 150px;
    }
  }
  .grid-box {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  .page-box {
    width: 100%;
    display: flex;
  }
  .step-next {
    width: 100%;
    padding-top: 10px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
