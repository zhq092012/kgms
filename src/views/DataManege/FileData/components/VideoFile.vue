<template>
  <template v-if="route.name === 'VideoFile'">
    <div class="container">
      <div class="nav-bar">
        <el-space :size="20" spacer="">
          <el-input v-model="searchInput" placeholder="请输入名称"></el-input>

          <el-button type="primary" icon="Search" @click="loadPageData(1, 10)" plain round>搜索</el-button>
        </el-space>
      </div>

      <div class="tabcontent-table">
        <TableWithPage :table-data="tableData" :count="total" @load-page-data="loadPageData" row-key="id" ref="tbRef">
          <el-table-column type="selection" width="55" reserve-selection :selectable="selectable" />
          <el-table-column prop="filename" label="文件名称" :show-overflow-tooltip="true" />
          <el-table-column prop="original_filename" label="原文件名称" :show-overflow-tooltip="true" />
          <el-table-column prop="filename_def_by_user" label="自定义文件名称" :show-overflow-tooltip="true" />
          <el-table-column prop="file_size" label="文件大小" :show-overflow-tooltip="true">
            <template #default="scope">
              {{ Math.ceil(scope.row.file_size / 1024) + 'KB' }}
            </template>
          </el-table-column>
          <el-table-column prop="file_type" label="文件类型" :show-overflow-tooltip="true" />
          <el-table-column prop="upload_path" label="文件路径" :show-overflow-tooltip="true" />
          <el-table-column prop="description" label="文件描述" :show-overflow-tooltip="true" />
          <el-table-column prop="upload_time" label="上传时间" :show-overflow-tooltip="true">
            <template #default="scope">
              {{ dayjs(scope.row.upload_time).format('YYYY-MM-DD HH:mm:ss') }}
            </template>
          </el-table-column>

          <el-table-column label="操作" width="300">
            <template #default="scope">
              <el-button size="small" type="success" @click="handleView(scope.$index, scope.row)" plain round>
                查看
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
</template>
<script setup lang="ts">
import type { IUploadFile } from 'datamanage'
import { dayjs } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import TableWithPage from '@/components/table/TableWithPage.vue'
import { getFilePageList } from '@/api/data-manage/datamanage'
const route = useRoute()
const searchInput = ref('')
interface Expose {
  clearSelection: () => void
  getSelectionRows: () => any[] | undefined
}
const tbRef = ref<Expose>()
const selectable = (row: IUploadFile) => row.extract_status !== '抽取完成'
// 抽取进度

//抽取

const total = ref(0)
const tableData = ref<IUploadFile[]>([])
// 抽取
const handleView = async (index: number, row: IUploadFile) => {}

// 获取文件列表
const loadPageData = async (page: number, limit: number) => {
  const res = await getFilePageList(page, limit, searchInput.value, 'video')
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
@use '@/styles/scss/navbar' as *;
</style>
