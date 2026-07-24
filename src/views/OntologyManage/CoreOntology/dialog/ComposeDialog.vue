<template>
  <el-dialog title="候选本体与核心本体融合" v-model="dialogVisible" width="1000">
    <div class="tabcontent-table">
      <TableWithPageNoCard
        :table-data="tableData"
        :count="total"
        row-key="id"
        @load-page-data="loadPageData"
        @handle-selection-change="handleSelectionChange"
        table-title=""
        ref="tbRef"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="comment" label="备注" />
        <el-table-column prop="creatorName" label="创建人" />
        <el-table-column prop="createTime" label="创建时间">
          <template #default="scope">
            {{ scope.row.createTime ? dayjs(scope.row.createTime).format('YYYY-MM-DD HH:MM:ss') : '' }}
          </template>
        </el-table-column>
        <el-table-column prop="mergeStatus" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.mergeStatus === 1" type="success">已融合</el-tag>
            <el-tag v-if="scope.row.mergeStatus === 0" type="warning">未融合</el-tag>
          </template>
        </el-table-column>
      </TableWithPageNoCard>
    </div>
    <template #footer>
      <el-button type="primary" @click="handleBlend" round plain>融合</el-button>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
import { insertCoreOntoMergeRecord } from '@/api/dashboard'
import { saveOrUpdateGraphProcess } from '@/api/graph-apply'
import { getAllNotMergedOntology, getTreeDataByOntologyId, mergeOntology } from '@/api/ontology-manage/ontology'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import { useGraphApplyStore } from '@/store/modules/graph-apply'
import type { CandidateOntology } from '@/types/ontology-manage'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { onMounted, ref } from 'vue'
const tableData = ref<CandidateOntology[]>([])
const dialogVisible = defineModel()
const tbRef = ref<{ clearSelection: () => void }>()
enum ProcessState {
  '未开始' = 0,
  '进行中' = 1,
  '已完成' = 2,
  '流程异常' = 3,
}
const applyStore = useGraphApplyStore()
// 融合
const handleBlend = async () => {
  if (choosedOntology.value.length < 1) {
    ElMessage({
      type: 'warning',
      message: '请选择需要融合的候选本体',
    })
    return
  }
  if (choosedOntology.value.length > 1) {
    ElMessage({
      type: 'warning',
      message: '每次只能融合一个候选本体',
    })
    return
  }
  try {
    dialogVisible.value = false
    const res = await getTreeDataByOntologyId(choosedOntology.value[0].id)
    if (res.result) {
      const beMergedClassId = res.data.id
      const candidateOntologyId = choosedOntology.value[0].id
      const coreOntologyClassId = 1
      const resmerge = await mergeOntology({ beMergedClassId, candidateOntologyId, coreOntologyClassId })
      if (resmerge.result) {
        // 插入融合记录
        await insertCoreOntoMergeRecord(choosedOntology.value.map((s) => ({ coreOntoName: s.name })))
        tbRef.value?.clearSelection()
        loadPageData(1, 10)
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
          ],
          current: ['核心图谱融合'],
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
          ],
          current: ['核心图谱融合'],
        })
        ElMessage.success('融合成功')
      } else {
        ElMessage.warning('融合失败')
      }
    }
  } catch (error) {
    ElMessage({
      type: 'warning',
      message: error instanceof Error ? error.message : '系统异常',
    })
  }
}

// 已选择的候选本体
const choosedOntology = ref<CandidateOntology[]>([])
// 选择
const handleSelectionChange = (rows: CandidateOntology[]) => {
  choosedOntology.value = rows
}
const total = ref(tableData.value.length)

//加载数据
const loadPageData = async (page: number, page_size: number) => {
  const res = await getAllNotMergedOntology(page, page_size)
  const { count, data } = res
  if (count > 0) {
    total.value = count
    tableData.value = data
  }
}

onMounted(() => {
  loadPageData(1, 10)
})
</script>
