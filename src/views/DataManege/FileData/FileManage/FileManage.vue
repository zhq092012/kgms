<template>
  <template v-if="route.name === 'Files'">
    <div class="container">
      <div class="tabcontent-topbar">
        <el-button type="primary" @click="importDialogVisible = true" plain round>文件上传</el-button>
        <el-space :size="20" spacer="">
          <el-text>名称查询:</el-text>
          <span>
            <el-input v-model="searchInput" placeholder="请输入名称">
              <template #suffix>
                <el-icon class="el-input__icon">
                  <Search />
                </el-icon>
              </template>
            </el-input>
          </span>
          <el-text>文件类型:</el-text>
          <span>
            <el-select v-model="fileType" placeholder="请选择" class="topbar_select">
              <el-option label="document" value="document" />
              <el-option label="image" value="image" />
              <el-option label="video" value="video" />
              <el-option label="audio" value="audio" />
              <el-option label="archive" value="archive" />
            </el-select>
          </span>
          <el-button type="primary" icon="Search" round plain @click="loadPageData(1, 10)">查询</el-button>
        </el-space>
      </div>

      <TableWithPage :table-data="tableData" :count="total" @load-page-data="loadPageData" row-key="id" ref="tableRef">
        <el-table-column type="selection" width="55" reserve-selection />
        <el-table-column prop="filename" label="文件名称" :show-overflow-tooltip="true" />
        <el-table-column prop="original_filename" label="原文件名称" :show-overflow-tooltip="true" />
        <!-- <el-table-column prop="filename_def_by_user" label="自定义文件名称" :show-overflow-tooltip="true" /> -->
        <el-table-column prop="file_size" label="文件大小" :show-overflow-tooltip="true">
          <template #default="scope">
            {{ Math.ceil(scope.row.file_size / 1024) + 'KB' }}
          </template>
        </el-table-column>
        <el-table-column prop="file_type" label="文件类型" :show-overflow-tooltip="true" />
        <el-table-column prop="upload_path" label="文件路径" :show-overflow-tooltip="true" />
        <!-- <el-table-column prop="description" label="文件描述" :show-overflow-tooltip="true" /> -->
        <el-table-column prop="upload_time" label="上传时间" :show-overflow-tooltip="true">
          <template #default="scope">
            {{ dayjs(scope.row.upload_time).format('YYYY-MM-DD HH:mm:ss') }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300">
          <template #default="scope">
            <el-button size="small" type="primary" @click="handleDownload(scope.$index, scope.row)" plain round>
              下载
            </el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.$index, scope.row)" plain round>
              删除
            </el-button>
          </template>
        </el-table-column>
      </TableWithPage>
    </div>
    <ImportDialog v-model="importDialogVisible" @load-page-data="loadPageData(1, 10)" />
  </template>
  <template v-else>
    <router-view></router-view>
  </template>
</template>
<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import ImportDialog from './ImportDialog.vue'
import TableWithPage from '@/components/table/TableWithPage.vue'
import { onMounted, ref } from 'vue'
import type { IUploadFile } from 'datamanage'
import { deleteFile, downLoadFile, getFilePageList } from '@/api/data-manage/datamanage'
import { dayjs, ElMessage } from 'element-plus'
import { useRoute } from 'vue-router'
const route = useRoute()

const importDialogVisible = ref(false)
const fileType = ref('')
const tableData = ref<IUploadFile[]>([])
const total = ref(0)
// 下载
const handleDownload = async (_index: number, row: IUploadFile) => {
  const res = await downLoadFile(row.id)
  download(res)
}

const download = (response: any) => {
  const contentDisposition =
    response.headers['content-disposition'] ||
    response.headers['Content-Disposition'] ||
    response.headers['CONTENT-DISPOSITION']
  let filename = 'default_filename.docx'
  if (contentDisposition) {
    const filenameMatch = contentDisposition.match(/(filename\*?=[^;]*)/)
    if (filenameMatch && filenameMatch[1]) {
      const param = filenameMatch[1].trim()
      if (param.startsWith('filename*=')) {
        const utf8Filename = param.split("UTF-8''")[1]
        filename = decodeURIComponent(utf8Filename)
      } else {
        filename = param.split('=')[1].replace(/['"]/g, '')
      }
    }
  }
  const blob = new Blob([response.data])
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

// 删除
const handleDelete = async (index: number, row: IUploadFile) => {
  const res = await deleteFile(row.id)
  if (res) {
    ElMessage.success(res)
    loadPageData(1, 10)
  }
}

// ID查询
const searchInput = ref('')
const loadPageData = async (page: number, limit: number) => {
  const res = await getFilePageList(page, limit, searchInput.value, fileType.value)
  if (res.files && res.files.length > 0) {
    total.value = res.total
    tableData.value = res.files
  } else {
    tableData.value = []
    total.value = 0
  }
}
onMounted(() => {
  loadPageData(1, 10)
})
</script>

<style lang="scss" scoped>
.container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  .tabcontent-import-button {
    display: flex;
  }
  .tabcontent-topbar {
    display: flex;
    justify-content: space-between;

    .topbar_select {
      width: 200px;
    }
  }

  .pagination-box {
    padding: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
