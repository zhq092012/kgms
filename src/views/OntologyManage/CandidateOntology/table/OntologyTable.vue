<template>
  <div class="container">
    <div class="tabcontent-table">
      <TableWithPage :table-data="tableData" :count="total" @load-page-data="loadPageData" row-key="id" ref="tableRef">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="comment" label="备注" />
        <el-table-column prop="creatorName" label="创建人" width="200" />
        <el-table-column prop="createTime" label="创建时间">
          <template #default="scope">
            {{ scope.row.createTime ? dayjs(scope.row.createTime).format('YYYY-MM-DD HH:MM:ss') : '' }}
          </template> </el-table-column
        >" />
        <el-table-column prop="mergeStatus" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.mergeStatus === 1" type="success" round>已融合</el-tag>
            <el-tag v-if="scope.row.mergeStatus === 0" type="warning" round>未融合</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="option" label="操作">
          <template #default="scope">
            <el-button size="small" type="primary" @click="detail(scope.$index, scope.row)" plain round>
              查看
            </el-button>
            <el-button size="small" type="danger" @click="del(scope.$index, scope.row)" plain round> 删除 </el-button>
          </template>
        </el-table-column>
      </TableWithPage>
    </div>
  </div>
</template>
<script setup lang="ts">
import { deleteOntologyById, getAllNotMergedOntology } from '@/api/ontology-manage/ontology'
import type { CandidateOntology } from '@/types/ontology-manage'
import { dayjs, ElMessage, ElMessageBox, type TableInstance } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import TableWithPage from '@/components/table/TableWithPage.vue'
const router = useRouter()
const tableData = ref<CandidateOntology[]>([])
const total = ref(0)
const tableRef = ref<TableInstance>()
// 详情
const detail = (index: number, row: any) => {
  console.log(index, row)
  router.push({ name: 'CandidateOntologydetail', params: { id: row.id } })
}
// 删除
const del = (index: number, row: any) => {
  console.log(index, row)
  ElMessageBox.confirm('删除后不能恢复，确认删除？', '删除本体', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      const { result, msg } = await deleteOntologyById(row.id)
      if (result) {
        ElMessage({
          type: 'success',
          message: '删除成功',
        })
        loadPageData(1, 10)
      } else {
        ElMessage({
          type: 'error',
          message: msg,
        })
      }
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '用户取消',
      })
    })
}
//加载数据
const loadPageData = async (page: number, page_size: number, name?: string) => {
  const res = await getAllNotMergedOntology(page, page_size, name)
  const { count, data } = res
  if (count > 0) {
    total.value = count
    tableData.value = data
  }
}
// 获取选择项目
const getSelectedRows = (): CandidateOntology[] => {
  return tableRef.value?.getSelectionRows() as CandidateOntology[]
}
defineExpose({ loadPageData, getSelectedRows })
onMounted(() => {
  loadPageData(1, 10)
})
</script>
<style lang="scss" scoped>
.container {
  .tabcontent-pagination {
    display: flex;
    justify-content: flex-end;
  }
}
</style>
