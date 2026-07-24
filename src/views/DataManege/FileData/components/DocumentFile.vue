<template>
  <template v-if="route.name === 'DocumentFile'">
    <div class="container">
      <div class="nav-bar">
        <el-space :size="20" spacer="" class="option-bar">
          <el-input v-model="searchInput" placeholder="请输入名称"></el-input>
          <el-text>数据来源：</el-text>
          <el-select class="select" v-model="selectDataSource" placeholder="" @change="loadPageData(1, 10)">
            <el-option v-for="item in datasource" :key="item.cid" :label="item.name" :value="item.cid"> </el-option>
          </el-select>
          <el-button type="primary" icon="Search" plain round @click="loadPageData(1, 10)">搜索</el-button>
        </el-space>
      </div>
      <div>
        <TableWithPage
          :table-data="dataTable"
          :count="total"
          @load-page-data="loadPageData"
          row-key="_id"
          ref="tableRef"
        >
          <el-table-column type="selection" width="55" reserve-selection />
          <el-table-column prop="title" label="标题" :show-overflow-tooltip="true" />
          <el-table-column prop="author" label="作者" :show-overflow-tooltip="true" />
          <el-table-column prop="content" label="内容" :show-overflow-tooltip="true" />
          <el-table-column prop="create_time" label="创建时间" />
          <el-table-column prop="publish_time" label="发布时间" />
          <el-table-column prop="origin" label="来源" :show-overflow-tooltip="true" />
          <el-table-column label="操作" width="300">
            <template #default="scope">
              <el-button size="small" type="primary" @click="detail(scope.$index, scope.row)" plain round>
                详情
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
import { getAllDataSouce, getPagedUnstructureData, searchAllTextByTitle } from '@/api/data-manage/datamanage'
import TableWithPage from '@/components/table/TableWithPage.vue'
import { useUnStructDataStore } from '@/store/modules/unstructdata-manage'
import type { DataSouce, TextStructData } from '@/types/data-manage/datamanage'
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const searchInput = ref('')
const selectDataSource = ref()
const datasource = ref<DataSouce[]>()
const total = ref(0)
const store = useUnStructDataStore()
const router = useRouter()
const route = useRoute()
const dataTable = ref<TextStructData[]>([])
const loadPageData = async (page: number, page_size: number) => {
  if (searchInput.value) {
    const res = await searchAllTextByTitle(page, page_size, searchInput.value)
    if (res.result) {
      dataTable.value = res.data
      total.value = res.count
    }
  } else {
    const res = await getPagedUnstructureData(page, page_size, selectDataSource.value)
    if (res.result) {
      dataTable.value = res.data
      total.value = res.count
    }
  }
}
const detail = async (_index: number, row: TextStructData) => {
  store.setDocument(row.content)
  router.push({ name: 'DocumentDetail' })
}
const loadData = async () => {
  const resDS = await getAllDataSouce()
  if (resDS) {
    datasource.value = resDS
    selectDataSource.value = resDS[1].cid
  }
  loadPageData(1, 10)
}
onMounted(() => {
  loadData()
})
</script>
<style lang="scss" scoped>
@use '@/styles/scss/navbar' as *;
</style>
