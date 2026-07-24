<template>
  <el-dialog v-model="dialogVisible" title="候选图谱（文本抽取）" width="1200">
    <div class="container">
      <div class="nav-bar">
        <el-select class="select" v-model="selectedTemplate" placeholder="请选择模板">
          <el-option
            :label="prompt.name"
            :value="prompt.prompt_id"
            v-for="prompt in promptTable"
            :key="prompt.prompt_id"
          >
          </el-option>
        </el-select>
        <el-button type="warning" icon="Monitor" plain @click="graphStore.switchDemoMode">{{
          graphStore.getDemoModeLabel
        }}</el-button>
      </div>
      <TableWithPageNoCard
        :table-data="tableData"
        row-key="_id"
        :count="total"
        @load-page-data="loadPageData"
        ref="tbRef"
      >
        <el-table-column type="selection" width="55" :selectable="selectable" />
        <el-table-column prop="title" label="标题" width="250" :show-overflow-tooltip="true" />
        <el-table-column prop="status" label="状态" width="100" :show-overflow-tooltip="true">
          <template #default="scope">
            <div v-if="scope.row.status === '已抽取'" class="table-status__item">
              <el-text type="success">已抽取</el-text>
            </div>
            <div v-else-if="scope.row.status === '未抽取'" class="table-status__item">
              <el-text type="danger">未抽取</el-text>
            </div>
            <div v-else class="table-status__item">
              <el-text type="warning">抽取中</el-text>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="create_time" label="创建时间" width="180" :show-overflow-tooltip="true" />
        <el-table-column prop="origin" label="来源" :show-overflow-tooltip="true" />
      </TableWithPageNoCard>
      <div class="btn-box">
        <el-button type="primary" round plain @click="extract"> 抽取</el-button>
        <el-button type="primary" round plain @click="cancel"> 取消</el-button>
      </div>
    </div>
  </el-dialog>
</template>
<script setup lang="ts">
import {
  extractMuiltiDocument,
  getAllPromptsPageList,
  getAllTextDataByPage,
  getAllTextDataYsModelByPage,
} from '@/api/graph-manage/graphmanage'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import { useDataManageStore } from '@/store/modules/data-manage'
import { useGraphStore } from '@/store/modules/graph-manage'
import type { Prompts } from '@/types/graph-manage'
import type { TextStructData } from 'datamanage'
import { ElMessage } from 'element-plus'
import { onMounted, ref, watch } from 'vue'
const store = useDataManageStore()
interface Emits {
  (e: 'startDocumentTask', taskId: string): void
}
const emit = defineEmits<Emits>()

const graphStore = useGraphStore()
const dialogVisible = defineModel()
// 获取文件列表
const total = ref(0)
const tableData = ref<TextStructData[]>([])
const selectable = (row: TextStructData) => row.status === '已抽取' || row.status === '未抽取'
const loadPageData = async (page: number, limit: number) => {
  if (graphStore.demoMode) {
    const res = await getAllTextDataYsModelByPage(page, limit)
    if (res.result) {
      tableData.value = res.data
      total.value = res.count
      // store 保存
      graphStore.setTextExtractDataDemoMode(res.data)
    }
  } else {
    const res = await getAllTextDataByPage(page, limit)
    if (res.result) {
      tableData.value = res.data
      total.value = res.count
      // store 保存
      graphStore.setTextExtractData(res.data)
    }
  }
}
const cancel = () => {
  dialogVisible.value = false
}
const selectedTemplate = ref('')
// 获取prompt列表
const promptTable = ref<Prompts[]>([])
const promptTotal = ref(0)

async function loadPromptTableData(page: number, limit: number) {
  const res = await getAllPromptsPageList(page, limit)
  if (res.items) {
    promptTotal.value = res.total
    promptTable.value = res.items
  }
}

// 抽取
interface Expose {
  clearSelection: () => void
  getSelectionRows: () => any[] | undefined
}
const tbRef = ref<Expose>()
// 任务Id
const taskId = ref('')
// 抽取
const extract = async () => {
  if (!selectedTemplate.value) {
    ElMessage.warning('请选择模板')
    return
  }
  const rows = tbRef.value?.getSelectionRows()
  if (!rows || (rows && rows.length === 0)) {
    ElMessage({
      type: 'warning',
      message: '请选择需要抽取的数据',
    })
    return
  }
  const selectedRows = tbRef.value?.getSelectionRows()
  if (selectedRows && selectedRows.length > 0) {
    const taskResult = await extractMuiltiDocument({
      textIdList: rows.map((s) => s._id),
      templateId: selectedTemplate.value,
      taskType: 'text_extract',
      tableName: graphStore.demoMode ? 'unstructured_text_translate' : 'unstructured_text_original',
    })
    // 保存抽取来源
    graphStore.saveExtractsource({
      sourceType: 'text',
      fileName: rows.map((s) => s.title).join(','),
    })
    if (taskResult) {
      taskId.value = taskResult.batchInstanceId
      dialogVisible.value = false
      // 保存已抽取的文本Id，导出用
      store.saveExtractedTextId(rows.map((s) => s._id).join(','))
      emit('startDocumentTask', taskId.value)
    }
  }
}
watch(
  () => graphStore.demoMode,
  () => {
    loadPageData(1, 10)
  }
)

onMounted(() => {
  loadPageData(1, 10)
  loadPromptTableData(1, 100)
})
</script>

<style lang="scss" scoped>
.container {
  .radio-group__prompt {
    :deep(.atlas-app-radio-button__inner) {
      border-radius: 3px;
      border: none;
      padding: 2px;
    }
    margin-top: 10px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    justify-items: start;
    .radio-button__cardbox {
      width: 380px;
    }
  }
  .nav-bar {
    display: flex;
    padding-top: 10px;
    gap: 10px;
    .select {
      width: 200px;
    }
  }
  .page-box {
    padding: 10px 0px 10px 10px;
  }
}
.btn-box {
  display: flex;
  justify-content: flex-end;
  padding: 10px 0;
}
</style>
