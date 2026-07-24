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
        <el-table-column prop="id" label="编号" width="100" :show-overflow-tooltip="true" />
        <el-table-column prop="plan_name" label="计划名称" width="200" :show-overflow-tooltip="true" />
        <el-table-column prop="start_time" label="开始时间" :show-overflow-tooltip="true" />
        <el-table-column prop="end_time" label="结束时间" :show-overflow-tooltip="true" />
        <el-table-column prop="plan_status" label="计划状态" :show-overflow-tooltip="true" />
        <el-table-column label="操作" width="300">
          <template #default="scope">
            <el-button size="small" type="primary" @click="detail(scope.$index, scope.row)" plain round>
              详情
            </el-button>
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
import { deletePlan, getAllPlan, searchPlanByCondition } from '@/api/data-manage/datamanage'
import { useStructDataStore } from '@/store/modules/structdata-manage'
import type { PlanData } from 'datamanage'
import { Plus, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const store = useStructDataStore()
const searchInput = ref('')
const selecttype = ref('plan_name')
const fieldName = ref([
  {
    name: '计划名称',
    value: 'plan_name',
  },
  {
    name: '计划状态',
    value: 'plan_status',
  },
])

const total = ref(0)
const isSearchResult = ref(false)

const dataTable = ref<PlanData[]>([])
const loadPageData = async (page: number, page_size: number) => {
  if (searchInput.value) {
    const res = await searchPlanByCondition(page, page_size, selecttype.value, searchInput.value)
    if (res.total) {
      dataTable.value = res.list
      total.value = res.total
      isSearchResult.value = true
    } else {
      dataTable.value = []
    }
  } else {
    const res = await getAllPlan(page, page_size)
    if (res.total > 0) {
      dataTable.value = res.list
      total.value = res.total
    }
  }
}

const create = () => {
  store.clearPlan()
  router.push({
    name: 'CreatePlan',
    params: {
      type: 'create',
    },
  })
}
const detail = async (_index: number, row: PlanData) => {
  store.savePlan(row)
  router.push({
    name: 'CreatePlan',
    params: {
      type: 'detail',
    },
  })
}
const edit = async (_index: number, row: PlanData) => {
  store.savePlan(row)
  router.push({
    name: 'CreatePlan',
    params: {
      type: 'edit',
    },
  })
}
const remove = async (_index: number, row: PlanData) => {
  ElMessageBox.confirm('确认删除?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    if (row.id) {
      try {
        await deletePlan(row.id)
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
