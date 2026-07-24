<template>
  <div class="container">
    <div class="nav-bar">
      <el-space :size="20" spacer="">
        <el-input v-model="searchInput" placeholder="请输入名称"></el-input>
        <el-text>数据来源：</el-text>
        <el-select class="select" v-model="selectDataSource" placeholder="" @change="loadPageData(1, 10)">
          <el-option v-for="item in datasource" :key="item.cid" :label="item.name" :value="item.cid"> </el-option>
        </el-select>
        <el-button type="primary" :icon="Search" @click="loadPageData(1, 10)" plain round>搜索</el-button>
      </el-space>
    </div>
    <div class="table-box">
      <TableWithPage :table-data="dataTable" :count="total" @load-page-data="loadPageData" row-key="_id" ref="tableRef">
        <!-- <el-table-column type="selection" width="55" /> -->
        <el-table-column prop="name" label="名称" width="200" :show-overflow-tooltip="true" />
        <el-table-column prop="max_speed" label="最大速度" :show-overflow-tooltip="true" />
        <el-table-column prop="weight" label="重量" :show-overflow-tooltip="true" />
        <el-table-column prop="create_time" label="创建时间" :show-overflow-tooltip="true" />
        <el-table-column prop="length" label="长度" :show-overflow-tooltip="true" />
        <el-table-column prop="weight" label="宽度" :show-overflow-tooltip="true" />
        <el-table-column prop="height" label="高度" :show-overflow-tooltip="true" />
        <el-table-column prop="crew" label="乘员" :show-overflow-tooltip="true" />
        <el-table-column prop="range" label="飞行/发射范围" :show-overflow-tooltip="true" />
        <el-table-column prop="draught" label="吃水" :show-overflow-tooltip="true" />
        <el-table-column prop="displacement" label="排水量" :show-overflow-tooltip="true" />
        <el-table-column prop="service_year" label="服役年份" :show-overflow-tooltip="true" />
        <el-table-column prop="origin" label="来源" :show-overflow-tooltip="true" />
        <el-table-column prop="horsepower" label="马力" :show-overflow-tooltip="true" />
        <el-table-column prop="manufacturer" label="生产商" :show-overflow-tooltip="true" />
        <el-table-column prop="ceiling" label="飞行高度" :show-overflow-tooltip="true" />
      </TableWithPage>
    </div>
  </div>
</template>
<script setup lang="ts">
import { getAllDataSouce, getHalfStructDataByName, getPagedHalfstructureData } from '@/api/data-manage/datamanage'
import type { DataSouce, HalfStructData } from '@/types/data-manage/datamanage'
import { Search } from '@element-plus/icons-vue'
import TableWithPage from '@/components/table/TableWithPage.vue'
import { onMounted, ref } from 'vue'
const searchInput = ref('')
const selectDataSource = ref()
const datasource = ref<DataSouce[]>()
const total = ref(0)
const isSearchResult = ref(false)

const dataTable = ref<HalfStructData[]>([])
const loadPageData = async (page: number, page_size: number) => {
  if (searchInput.value) {
    const res = await getHalfStructDataByName(page, page_size, searchInput.value)
    if (res.result) {
      dataTable.value = res.data
      total.value = res.count
      isSearchResult.value = true
    }
  } else {
    const res = await getPagedHalfstructureData(page, page_size, selectDataSource.value)
    if (res.result) {
      dataTable.value = res.data
      total.value = res.count
    }
  }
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
