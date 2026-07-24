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
        <el-table-column prop="id" label="舰船编号" :show-overflow-tooltip="true" />
        <el-table-column prop="name" label="舰船名称" width="220" :show-overflow-tooltip="true" />
        <el-table-column prop="description" label="简介" :show-overflow-tooltip="true" />
        <el-table-column prop="manufacturer" label="制造商" :show-overflow-tooltip="true" />
        <el-table-column prop="product_date" label="生产时间" :show-overflow-tooltip="true" />
        <el-table-column prop="launch_time" label="下水时间" :show-overflow-tooltip="true" />
        <el-table-column prop="service_time" label="服役时间" :show-overflow-tooltip="true" />
        <el-table-column prop="status" label="状态" :show-overflow-tooltip="true" />
        <el-table-column prop="subtype" label="次型" :show-overflow-tooltip="true" />
        <el-table-column prop="length" label="长度" :show-overflow-tooltip="true" />
        <el-table-column prop="width" label="宽度" :show-overflow-tooltip="true" />
        <el-table-column prop="crew_num" label="载员" :show-overflow-tooltip="true" />
        <el-table-column prop="full_load_displacement" label="满载排水量" :show-overflow-tooltip="true" />
        <el-table-column prop="speed" label="速度" :show-overflow-tooltip="true" />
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
import { deleteVessel, getVessel, searchVesselByCondition } from '@/api/data-manage/datamanage'
import { useStructDataStore } from '@/store/modules/structdata-manage'
import type { Vessel } from '@/types/data-manage/datamanage'
import { Plus, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import TableWithPage from '@/components/table/TableWithPage.vue'
const router = useRouter()
const store = useStructDataStore()
const searchInput = ref('')
const selecttype = ref('name')
const fieldName = ref([
  {
    name: '舰船名称',
    value: 'name',
  },
  {
    name: '制造商',
    value: 'manufacturer',
  },
  {
    name: '类型',
    value: 'type',
  },
])

const total = ref(0)
const isSearchResult = ref(false)

const dataTable = ref<Vessel[]>([])
const loadPageData = async (page: number, page_size: number) => {
  if (searchInput.value) {
    const res = await searchVesselByCondition(page, page_size, selecttype.value, searchInput.value)
    if (res.total) {
      dataTable.value = res.list
      total.value = res.total
      isSearchResult.value = true
    } else {
      dataTable.value = []
    }
  } else {
    const res = await getVessel(page, page_size)
    if (res.total > 0) {
      dataTable.value = res.list
      total.value = res.total
    }
  }
}

const create = () => {
  store.clearVessel()
  router.push({
    name: 'CreateVessel',
  })
}
const edit = async (_index: number, row: Vessel) => {
  store.saveVessel(row)
  router.push({
    name: 'CreateVessel',
  })
}
const remove = async (_index: number, row: Vessel) => {
  ElMessageBox.confirm('确认删除?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    if (row.id) {
      try {
        await deleteVessel(row.id)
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
