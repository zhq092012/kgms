<template>
  <template v-if="route.name === 'FileExtractTask'">
    <div class="container">
      <div class="tabcontent-table">
        <TableWithPage :table-data="tableData" :count="total" @load-page-data="loadPageData" row-key="id" ref="tbRef">
          <el-table-column type="selection" width="55" reserve-selection />
          <el-table-column prop="id" label="任务ID" :show-overflow-tooltip="true" />
          <!-- <el-table-column prop="text" label="文件内容" :show-overflow-tooltip="true" /> -->
          <!-- <el-table-column prop="text_id" label="文件Id" :show-overflow-tooltip="true">
            <template #default="scope">
              <el-text v-if="scope.row.text_id != -1" type="warning">文本 {{ `(${scope.row.text_id})` }}</el-text>
              <el-text v-else-if="scope.row.file_id != -1" type="success">文件 {{ `(${scope.row.file_id})` }}</el-text>
            </template>
          </el-table-column> -->
          <el-table-column prop="file_name" label="文件名称" :show-overflow-tooltip="true" width="380" />
          <!-- <el-table-column prop="template_id" label="模板Id" :show-overflow-tooltip="true" /> -->
          <el-table-column prop="template_name" label="模板名称" :show-overflow-tooltip="true" />
          <el-table-column prop="status" label="状态" :show-overflow-tooltip="true">
            <template #default="scope">
              <el-text type="success" v-if="scope.row.status === 'completed'">已完成</el-text>
              <el-text type="danger" v-if="scope.row.status === 'pending'">未开始</el-text>
              <el-text type="warning" v-if="scope.row.status === 'processing'">抽取中</el-text>
            </template>
          </el-table-column>
          <el-table-column prop="created_at" label="创建时间" :show-overflow-tooltip="true">
            <template #default="scope">
              {{ scope.row.created_at }}
            </template>
          </el-table-column>
          <!-- <el-table-column prop="updated_at" label="更新时间" :show-overflow-tooltip="true">
            <template #default="scope">
              {{ dayjs(scope.row.updated_at).format('YYYY-MM-DD HH:mm:ss') }}
            </template>
          </el-table-column> -->
          <el-table-column label="操作" width="300">
            <template #default="scope">
              <el-button
                size="small"
                :type="scope.row.status === 'completed' ? 'success' : 'primary'"
                @click="showExtractResult(scope.$index, scope.row)"
                plain
                round
              >
                {{ scope.row.status === 'completed' ? '预览' : '查看' }}
              </el-button>
              <el-button
                v-if="scope.row.text != ''"
                size="small"
                type="primary"
                @click="showFile(scope.$index, scope.row)"
                plain
                round
              >
                查看原文件
              </el-button>
            </template>
          </el-table-column>
        </TableWithPage>
      </div>
    </div>
  </template>
  <template v-else>
    <router-view></router-view>
  </template>
  <el-dialog v-model="previewDialogVisible" title="文件预览" width="800">
    <HtmlPreview :markdown="htmlStr" />
  </el-dialog>
</template>
<script setup lang="ts">
import type { ExtractTask, SixTuple } from '@/types/graph-manage'
import { onMounted, ref } from 'vue'
import TableWithPage from '@/components/table/TableWithPage.vue'
import { getAllTaskList, getTaskResult } from '@/api/graph-manage/graphmanage'
import { useDataManageStore } from '@/store/modules/data-manage'
import { useRoute, useRouter } from 'vue-router'
import { useGraphStore } from '@/store/modules/graph-manage'
import HtmlPreview from '@/components/preview/HtmlPreview.vue'
const router = useRouter()
const route = useRoute()
const store = useDataManageStore()
const graphStore = useGraphStore()
interface Expose {
  clearSelection: () => void
  getSelectionRows: () => any[] | undefined
}
const tbRef = ref<Expose>()
const total = ref(0)
const tableData = ref<ExtractTask[]>([])
const previewTable = ref<SixTuple[]>([])
// 展示抽取结果
const showExtractResult = async (_index: number, row: ExtractTask) => {
  // 保存抽取来源
  graphStore.saveExtractsource({
    sourceType: row.file_id !== '-1' ? 'file' : 'text',
    fileName: row.file_name,
  })
  const res = await getTaskResult(row.id)
  // 先清空
  previewTable.value = []
  if (res) {
    store.saveExtractingTaskId(row.id)
    router.push({
      name: 'FileExtractResult',
    })
  }
}
// 预览对话框显示
const previewDialogVisible = ref(false)
const htmlStr = ref('')
/**
 * 查看原始文件
 * @param _index - 行索引
 * @param row - 提取任务对象
 */
const showFile = async (_index: number, row: ExtractTask) => {
  const { text } = row
  htmlStr.value = text
  previewDialogVisible.value = true
}

// 获取文件抽取任务列表
const loadPageData = async () => {
  const res = await getAllTaskList()
  if (res) {
    const extRes: ExtractTask[] = []
    res
      .filter((s) => s.text != '')
      .forEach((item) => {
        const { children, ...rest } = item
        extRes.push(rest)
      })
    tableData.value = extRes
  }
}
onMounted(() => {
  loadPageData()
})
</script>
<style lang="scss" scoped>
.container {
  :deep(.atlas-app-card__body) {
    padding: 10px;
  }
  .nav-bar {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    padding: 5px;
    gap: 10px;
    background: var(--nav-bar-background);
    .select {
      width: 220px;
      padding-right: 10px;
    }
  }
  .progress-bar {
    width: 100%;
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
}
</style>
