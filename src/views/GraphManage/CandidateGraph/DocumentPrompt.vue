<template>
  <div class="container">
    <div class="nav-bar">
      <el-button type="primary" icon="Plus" @click="handleAdd" plain round>新增</el-button>
    </div>
    <TableWithPage row-key="id" :table-data="promptTable" @load-page-data="loadPageData" :count="promptTotal">
      <el-table-column type="selection" width="55" reserve-selection />
      <el-table-column label="名称" prop="name" show-overflow-tooltip width="240"></el-table-column>
      <el-table-column label="描述" prop="description" show-overflow-tooltip></el-table-column>
      <el-table-column label="系统prompt" prop="system_prompt" show-overflow-tooltip></el-table-column>
      <el-table-column label="用户模板" prop="user_template" show-overflow-tooltip></el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="primary" size="small" @click="handleEdit(scope.$index, scope.row)" plain round
            >编辑</el-button
          >
          <el-button type="danger" size="small" @click="handleDelete(scope.row)" plain round>删除</el-button>
        </template>
      </el-table-column>
    </TableWithPage>
    <ExtractPromptsDialog
      v-model="templateVisibleDialog"
      :prompts="editRow"
      ref="extractDialogRef"
      @load-page-data="loadPageData"
    />
  </div>
</template>
<script setup lang="ts">
import TableWithPage from '@/components/table/TableWithPage.vue'
import type { Prompts } from '@/types/graph-manage'
import { ElMessageBox } from 'element-plus'
import { onMounted, ref } from 'vue'
import ExtractPromptsDialog from './dialog/ExtractPromptsDialog.vue'
import { deletePrompts, getAllPromptsPageList } from '@/api/graph-manage/graphmanage'
const templateVisibleDialog = ref(false)
const handleAdd = () => {
  editRow.value = undefined
  templateVisibleDialog.value = true
}
const editRow = ref<Prompts>()
const handleEdit = (index: number, row: Prompts) => {
  templateVisibleDialog.value = true
  editRow.value = row
}

const handleDelete = (row: Prompts) => {
  ElMessageBox.confirm('确认删除?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deletePrompts(row.prompt_id)
    loadPageData(1, 10)
  })
}

const promptTable = ref<Prompts[]>([])
const promptTotal = ref(0)
onMounted(() => {
  loadPageData(1, 10)
})

async function loadPageData(page: number, limit: number) {
  const res = await getAllPromptsPageList(page, limit)
  if (res.items) {
    promptTotal.value = res.total
    promptTable.value = res.items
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
