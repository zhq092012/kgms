<template>
  <!-- 导入数据对话框 -->
  <el-dialog class="container" v-model="dialogVisible" title="导入表结构" width="800">
    <el-form :model="form" label-width="100px">
      <el-form-item label="数据源">
        <el-select class="select" v-model="form.datasource" @change="loadDataBaseListData">
          <el-option :label="item.name" :value="item.id" v-for="item in dataSouces" :key="item.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="数据库">
        <el-select class="select" v-model="form.database" @change="loadTbList(1, 10)">
          <el-option
            :label="item.databaseName"
            :value="item.databaseName"
            v-for="item in databases"
            :key="item.databaseName"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="数据表">
        <el-select class="select" v-model="form.dataTable">
          <el-option
            :label="item.tableName"
            :value="item.tableName"
            v-for="item in tables"
            :key="item.tableName"
          ></el-option>
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleImport">导入</el-button>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
import { getConnections, getDBList, getTBList } from '@/api/data-manage/datamanage'
import type { DataConnection, T_DataBase, T_Table } from 'datamanage'
import { onMounted, reactive, ref, watch } from 'vue'

const emit = defineEmits<{
  (
    e: 'loadTable',
    data: {
      datasource: string
      datasourceName: string
      database: string
      dataTable: string
    }
  ): void
}>()

const dataSouces = ref<DataConnection[]>([])
const totalDataSouce = ref(0)
const databases = ref<T_DataBase[]>([])
const tables = ref<T_Table[]>([])
const totalTables = ref(0)
const dialogVisible = defineModel()
watch(
  () => dialogVisible.value,
  () => {
    form.datasource = ''
    form.database = ''
    form.dataTable = ''
  }
)
const form = reactive<{
  datasource: string
  datasourceName: string
  database: string
  dataTable: string
}>({
  datasource: '',
  datasourceName: '',
  database: '',
  dataTable: '',
})

// 处理导入
const handleImport = async () => {
  dialogVisible.value = false
  emit('loadTable', form)
}

onMounted(() => {
  loadDataSoucePageData(1, 100)
})

async function loadDataSoucePageData(page: number, page_size: number) {
  const res = await getConnections(page, page_size)
  if (res) {
    dataSouces.value = res.items
    totalDataSouce.value = res.total
  }
}

async function loadDataBaseListData() {
  if (form.datasource) {
    form.datasourceName = dataSouces.value.find((s) => s.id === Number(form.datasource))?.name ?? ''
    const res = await getDBList(Number(form.datasource))
    if (res) {
      databases.value = res
    }
  }
}
async function loadTbList(page: number, page_size: number) {
  if (form.datasource) {
    const res = await getTBList(Number(form.datasource), form.database, page, page_size)
    if (res.items) {
      tables.value = res.items
      totalTables.value = res.total
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  .nav-bar {
    display: flex;
    .select {
      width: 200px;
    }
  }
}
</style>
