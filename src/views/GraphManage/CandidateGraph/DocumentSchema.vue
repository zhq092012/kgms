<template>
  <div class="container">
    <div class="nav-bar">
      <el-button type="primary" @click="handleAdd" plain round>新增</el-button>
      <el-button type="primary" @click="handleImport" plain round>导入</el-button>
      <el-button type="primary" @click="handleExport" plain round>导出</el-button>
    </div>
    <TableWithPage
      row-key="schema_id"
      ref="tabRef"
      :table-data="schemaTable"
      @load-page-data="loadPageData"
      :count="schemaTotal"
    >
      <el-table-column type="selection" width="55" reserve-selection />
      <el-table-column label="名称" prop="name" show-overflow-tooltip width="240"></el-table-column>
      <el-table-column label="描述" prop="description" show-overflow-tooltip></el-table-column>
      <el-table-column label="创建时间" prop="created_at" show-overflow-tooltip>
        <template #default="scope">
          {{ dayjs(scope.row.created_at).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
      </el-table-column>
      <el-table-column label="更新时间" prop="updated_at" show-overflow-tooltip>
        <template #default="scope">
          {{ dayjs(scope.row.updated_at).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="primary" size="small" @click="handleEdit(scope.$index, scope.row)" plain round
            >编辑</el-button
          >
          <el-button type="danger" size="small" @click="handleDelete(scope.row)" plain round>删除</el-button>
        </template>
      </el-table-column>
    </TableWithPage>
    <ExtractSchemaDialog
      v-model="templateVisibleDialog"
      :schema="editRow"
      ref="extractDialogRef"
      @loadPageData="loadPageData"
    />
    <ImportDialog v-model="dialogVisible" @load-page-data="loadPageData(1, 10)" />
  </div>
</template>
<script setup lang="ts">
import { deleteSchema, exportSchema, getAllSchemaPageList } from '@/api/graph-manage/graphmanage'
import TableWithPage from '@/components/table/TableWithPage.vue'
import type { Schemas } from '@/types/graph-manage'
import { dayjs, ElMessage, ElMessageBox } from 'element-plus'
import { onMounted, ref } from 'vue'
import ExtractSchemaDialog from './dialog/ExtractSchemaDialog.vue'
import ImportDialog from './dialog/ImportDialog.vue'
const tabRef = ref<{ getSelectionRows: () => any[] }>()
const handleExport = async () => {
  const ids = tabRef.value
    ?.getSelectionRows()
    .map((s) => s.schema_id)
    .join(',')
  if (ids) {
    const res = await exportSchema(ids)
    console.log(res)
  }
}
const dialogVisible = ref(false)
const handleImport = () => {
  dialogVisible.value = true
}

const templateVisibleDialog = ref(false)
const handleAdd = () => {
  editRow.value = undefined
  templateVisibleDialog.value = true
}
const editRow = ref<Schemas>()
const handleEdit = (_index: number, row: Schemas) => {
  templateVisibleDialog.value = true
  editRow.value = row
}

const handleDelete = (row: Schemas) => {
  ElMessageBox.confirm('确认删除?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const res = await deleteSchema(row.schema_id)
    if (res.detail) {
      ElMessage.warning(res.detail)
      return
    } else {
      ElMessage.success('删除成功')
    }
    loadPageData(1, 10)
  })
}

const schemaTable = ref<Schemas[]>([])
const schemaTotal = ref(0)
onMounted(() => {
  loadPageData(1, 10)
})

async function loadPageData(page: number, limit: number) {
  const res = await getAllSchemaPageList(page, limit)
  if (res.items) {
    schemaTotal.value = res.total
    schemaTable.value = res.items
  }
}
</script>
<style lang="scss" scoped>
.container {
  .nav-bar {
    display: flex;
    padding-bottom: 10px;
  }
}
</style>
