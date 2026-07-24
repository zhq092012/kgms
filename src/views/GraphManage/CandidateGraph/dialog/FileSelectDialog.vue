<template>
  <el-dialog v-model="dialogVisible" title="文件选择" width="1200">
    <div class="container">
      <TableWithPageNoCard
        :table-data="tableData"
        :count="total"
        @load-page-data="loadPageData"
        row-key="id"
        ref="tbRef"
      >
        <el-table-column type="selection" width="55" reserve-selection />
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
      </TableWithPageNoCard>
      <div class="btn-box">
        <el-button type="primary" round plain @click="extract">确认</el-button>
        <el-button type="primary" round plain @click="cancel"> 取消</el-button>
      </div>
    </div>
  </el-dialog>
</template>
<script setup lang="ts">
import { getFilePageList } from '@/api/data-manage/datamanage'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import type { IUploadFile } from 'datamanage'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { onMounted, ref } from 'vue'
interface Emits {
  (e: 'startDocumentTask', files: IUploadFile[]): void
}
const emit = defineEmits<Emits>()

const dialogVisible = defineModel()
// 获取文件列表
const tableData = ref<IUploadFile[]>([])
const total = ref(0)
const loadPageData = async (page: number, limit: number) => {
  const res = await getFilePageList(page, limit, '', '')
  if (res.files && res.files.length > 0) {
    total.value = res.total
    tableData.value = res.files.filter((s) => s.file_type === 'document')
  }
}

interface Expose {
  clearSelection: () => void
  getSelectionRows: () => any[] | undefined
}
const tbRef = ref<Expose>()

// 抽取
const extract = async () => {
  const rows = tbRef.value?.getSelectionRows()
  if (!rows || !rows.length) {
    ElMessage({
      type: 'warning',
      message: '请选择需要抽取的数据',
    })
    return
  }

  emit('startDocumentTask', rows)
}
const cancel = () => {
  dialogVisible.value = false
}
onMounted(() => {
  loadPageData(1, 10)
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
