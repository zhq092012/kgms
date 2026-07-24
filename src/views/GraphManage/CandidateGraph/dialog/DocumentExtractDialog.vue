<template>
  <el-dialog v-model="dialogVisible" title="候选图谱（文档抽取）" width="1200">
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
      </div>
      <TableWithPageNoCard
        :table-data="tableData"
        :count="total"
        @load-page-data="loadPageData"
        row-key="id"
        ref="tbRef"
      >
        <el-table-column type="selection" width="55" reserve-selection :selectable="selectable" />
        <el-table-column prop="filename" label="文件名称" :show-overflow-tooltip="true" width="400" />
        <el-table-column prop="file_size" label="文件大小" :show-overflow-tooltip="true">
          <template #default="scope">
            {{ Math.ceil(scope.row.file_size / 1024) + 'KB' }}
          </template>
        </el-table-column>
        <el-table-column prop="file_type" label="文件类型" :show-overflow-tooltip="true" />
        <el-table-column prop="description" label="文件描述" :show-overflow-tooltip="true" />
        <el-table-column prop="upload_time" label="上传时间" :show-overflow-tooltip="true">
          <template #default="scope">
            {{ dayjs(scope.row.upload_time).format('YYYY-MM-DD HH:mm:ss') }}
          </template>
        </el-table-column>
        <el-table-column prop="extract_status" label="状态" :show-overflow-tooltip="true">
          <template #default="scope">
            <el-text type="success" v-if="scope.row.extract_status === '抽取完成'">{{
              scope.row.extract_status
            }}</el-text>
            <el-text
              type="warning"
              v-if="scope.row.extract_status === '排队抽取中' || scope.row.extract_status === '抽取中'"
              >{{ scope.row.extract_status }}</el-text
            >
            <el-text type="danger" v-if="scope.row.extract_status === '未抽取'">{{ scope.row.extract_status }}</el-text>
          </template>
        </el-table-column>
      </TableWithPageNoCard>
      <div class="btn-box">
        <el-button type="primary" round plain @click="extract"> 抽取</el-button>
        <el-button type="primary" round plain @click="cancel"> 取消</el-button>
      </div>
    </div>
  </el-dialog>
</template>
<script setup lang="ts">
import { getFilePageList } from '@/api/data-manage/datamanage'
import { extractMuiltiDocument, getAllPromptsPageList } from '@/api/graph-manage/graphmanage'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import { useGraphStore } from '@/store/modules/graph-manage'
import type { Prompts } from '@/types/graph-manage'
import type { IUploadFile } from 'datamanage'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { onMounted, ref } from 'vue'
const graphStore = useGraphStore()
interface Emits {
  (e: 'startDocumentTask', taskId: string): void
}
const emit = defineEmits<Emits>()

const dialogVisible = defineModel()
// 获取文件列表
const tableData = ref<IUploadFile[]>([])
const total = ref(0)
const selectable = (row: IUploadFile) => row.extract_status === '抽取完成' || row.extract_status === '未抽取'
const loadPageData = async (page: number, limit: number) => {
  const res = await getFilePageList(page, limit, '', '')
  if (res.files && res.files.length > 0) {
    total.value = res.total
    tableData.value = res.files.filter((s) => s.file_type === 'document')
  }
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

  const taskResult = await extractMuiltiDocument({
    fileIdList: rows.map((s) => s.id),
    templateId: selectedTemplate.value,
    taskType: 'file_extract',
  })
  // 保存抽取来源
  graphStore.saveExtractsource({
    sourceType: 'file',
    fileName: rows.map((s) => s.filename).join(','),
  })

  if (taskResult) {
    taskId.value = taskResult.batchInstanceId
    dialogVisible.value = false
    emit('startDocumentTask', taskId.value)
  }
}
const cancel = () => {
  dialogVisible.value = false
}
onMounted(() => {
  loadPageData(1, 10)
  loadPromptTableData(1, 100)
})
</script>

<style lang="scss" scoped>
.container {
  .nav-bar {
    display: flex;
    .select {
      width: 200px;
    }
  }
  .main-box {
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
    .page-box {
      padding: 10px 0px 10px 10px;
    }
  }
  .btn-box {
    display: flex;
    justify-content: flex-end;
    padding: 10px 0;
  }
}
</style>
