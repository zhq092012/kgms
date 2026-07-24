<template>
  <div class="container">
    <div class="nav-bar">
      <el-space spacer="">
        <el-text>字段名称：</el-text>
        <el-select class="select" v-model="selecttype" placeholder="">
          <el-option v-for="item in fieldName" :key="item.value" :label="item.name" :value="item.value"> </el-option>
        </el-select>
        <el-text>值：</el-text>
        <el-input v-model="searchInput" placeholder="请输入名称"></el-input>
        <el-button type="primary" :icon="Search" @click="loadPageData(1, 10)" plain round>搜索</el-button>
        <el-button type="primary" :icon="Plus" @click="create" plain round>添加</el-button>
      </el-space>
    </div>

    <div class="table-box">
      <TableWithPage :table-data="dataTable" :count="total" @load-page-data="loadPageData" row-key="_id" ref="tableRef">
        <el-table-column prop="id" label="飞机编号" :show-overflow-tooltip="true" />
        <el-table-column prop="aircraft_name" label="飞机名称" width="200" :show-overflow-tooltip="true" />
        <el-table-column prop="description" label="简介" :show-overflow-tooltip="true" />
        <el-table-column prop="fist_flight" label="首飞时间" :show-overflow-tooltip="true" />
        <el-table-column prop="rd_company" label="研发公司" :show-overflow-tooltip="true" />
        <el-table-column prop="engines_num" label="引擎数量" :show-overflow-tooltip="true" />
        <el-table-column prop="crew_num" label="载员" :show-overflow-tooltip="true" />
        <el-table-column prop="length" label="长度" :show-overflow-tooltip="true" />
        <el-table-column prop="winspan" label="翼展" :show-overflow-tooltip="true" />
        <el-table-column prop="height" label="高度" :show-overflow-tooltip="true" />
        <el-table-column prop="engine" label="引擎" :show-overflow-tooltip="true" />
        <el-table-column prop="max_speed" label="最快速度" :show-overflow-tooltip="true" />
        <el-table-column prop="empty_wgt" label="空重" :show-overflow-tooltip="true" />
        <el-table-column prop="type" label="类型" :show-overflow-tooltip="true" />
        <el-table-column label="操作" width="300">
          <template #default="scope">
            <el-button size="small" type="primary" @click="edit(scope.$index, scope.row)" plain round> 编辑 </el-button>
            <el-button size="small" type="danger" @click="remove(scope.$index, scope.row)" plain round>
              删除
            </el-button>
          </template>
        </el-table-column>
      </TableWithPage>
    </div>
  </div>
</template>
<script setup lang="ts">
import { deleteAirPlane, getAllAirplane, searchAirplaneByCondition } from '@/api/data-manage/datamanage'
import { useStructDataStore } from '@/store/modules/structdata-manage'
import type { AriPlane } from '@/types/data-manage/datamanage'
import { Plus, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import TableWithPage from '@/components/table/TableWithPage.vue'
const router = useRouter()
const store = useStructDataStore()
const searchInput = ref('')
const selecttype = ref('aircraft_name')
const fieldName = ref([
  {
    name: '飞机名称',
    value: 'aircraft_name',
  },
  {
    name: '研发公司',
    value: 'rd_company',
  },
  {
    name: '类型',
    value: 'type',
  },
])

const total = ref(0)
const isSearchResult = ref(false)

const dataTable = ref<AriPlane[]>([])
const loadPageData = async (page: number, page_size: number) => {
  if (searchInput.value) {
    const res = await searchAirplaneByCondition(page, page_size, selecttype.value, searchInput.value)
    if (res.total) {
      dataTable.value = res.list
      total.value = res.total
      isSearchResult.value = true
    } else {
      dataTable.value = []
    }
  } else {
    const res = await getAllAirplane(page, page_size)
    if (res.total > 0) {
      dataTable.value = res.list
      total.value = res.total
    }
  }
}
const create = () => {
  store.clearAirPlane()
  router.push({
    name: 'CreateAircraft',
  })
}
const edit = async (_index: number, row: AriPlane) => {
  store.saveAirPlane(row)
  router.push({
    name: 'CreateAircraft',
  })
}
const remove = async (_index: number, row: AriPlane) => {
  ElMessageBox.confirm('确认删除?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    if (row.id) {
      try {
        await deleteAirPlane(row.id)
        loadPageData(1, 10)
      } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '删除失败')
      }
    }
  })
}

onMounted(() => {
  loadPageData(1, 10)
})
</script>
<style lang="scss" scoped>
@use '@/styles/scss/navbar' as *;
</style>
