<template>
  <div class="container">
    <el-card>
      <div class="tabcontent-topbar">
        <el-space :size="20" spacer="">
          <el-button type="primary" @click="handleCreateSource" plain round>添加数据源</el-button>
          <el-text>名称查询:</el-text>
          <span>
            <el-input v-model="searchName" placeholder="请输入名称">
              <template #suffix>
                <el-icon class="el-input__icon">
                  <Search />
                </el-icon>
              </template>
            </el-input>
          </span>
          <el-text>数据源类型:</el-text>
          <span>
            <el-select class="topbar_select" v-model="sourceType" placeholder="请选择">
              <el-option v-for="item in dataSourceTypes" :key="item" :label="item" :value="item"> </el-option>
            </el-select>
          </span>
        </el-space>
      </div>
    </el-card>

    <div>
      <TableWithPage :table-data="dataSouces" @load-page-data="loadPageData" :count="total">
        <el-table-column prop="name" label="数据源名称" />
        <el-table-column prop="description" label="数据源描述" />
        <el-table-column prop="databaseName" label="数据库名称" />
        <el-table-column prop="type" label="数据库类型" />
        <el-table-column prop="createTime" label="创建时间">
          <template #default="scope">
            {{ dayjs(scope.row.createTime).format('YYYY-MM-DD') }}
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间">
          <template #default="scope">
            {{ dayjs(scope.row.updateTime).format('YYYY-MM-DD') }}
          </template>
        </el-table-column>
        <el-table-column prop="prop" label="操作">
          <template #default="scope">
            <el-button size="small" type="primary" @click="handleEdit(scope.$index, scope.row)" plain round>
              编辑
            </el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.$index, scope.row)" plain round>
              删除
            </el-button>
          </template>
        </el-table-column>
      </TableWithPage>
    </div>

    <AddDataSourceForm
      v-model="dialogVisible"
      :dataSource="currentDataSource"
      @refresh="loadPageData"
      :isEdit="isEdit"
    />
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { dayjs, ElMessage } from 'element-plus'
import AddDataSourceForm from './AddDataSourceForm.vue'
import TableWithPage from '@/components/table/TableWithPage.vue'
import type { DataConnection } from 'datamanage'
import { deleteConnections, detailConnections, getConnections } from '@/api/data-manage/datamanage'
const isEdit = ref(false)
// 数据源名称查询
const searchName = ref('')

// 数据源类型Options
const sourceType = ref<string>('mysql')

watch([searchName, sourceType], ([newSearch, newDSType]) => {
  loadPageData(1, 10, newSearch, newDSType)
})
const dataSourceTypes = ref<string[]>(['mysql', 'PostgreSQL'])
const dataSouces = ref<DataConnection[]>([])
const total = ref(0)
// 当前数据源
const currentDataSource = ref<DataConnection | null>(null)
// 是否显示dialog
const dialogVisible = ref(false)
/**
 * 创建数据源
 */
const handleCreateSource = async () => {
  currentDataSource.value = null
  isEdit.value = false
  dialogVisible.value = true
}
/**
 * 编辑数据源
 * @param index 索引
 * @param row 数据
 */
const handleEdit = async (_index: number, row: DataConnection) => {
  const id = row.id
  const _dataSouce = await detailConnections(id)
  if (_dataSouce.databaseName) {
    currentDataSource.value = _dataSouce
    isEdit.value = true
    dialogVisible.value = true
  }
}
/**
 * 删除
 * @param index
 * @param row
 */
const handleDelete = async (_index: number, row: DataConnection) => {
  const id = row.id
  await deleteConnections(id)
  ElMessage.success('删除成功')
  loadPageData(1, 10, searchName.value, sourceType.value)
}

onMounted(() => {
  loadPageData(1, 10, searchName.value, sourceType.value)
})

async function loadPageData(page: number, page_size: number, name: string = '', type: string = '') {
  const res = await getConnections(page, page_size, name, type)
  if (res) {
    dataSouces.value = res.items
    total.value = res.total
  }
}
</script>
<style lang="scss" scoped>
.container {
  :deep(.atlas-app-card__body) {
    padding: 10px;
  }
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
    justify-content: flex-start;
    .topbar_select {
      width: 200px;
    }
  }
}
</style>
