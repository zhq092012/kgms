<template>
  <el-dialog v-model="dialogVisible" title="修改推理结果" width="1200">
    <TableWithPageNoCard :table-data="tableData">
      <el-table-column prop="head" label="头实体" show-overflow-tooltip> </el-table-column>
      <el-table-column prop="head_type" label="头实体类型"> </el-table-column>
      <el-table-column prop="relation" label="关系"> </el-table-column>
      <el-table-column prop="tail" label="尾实体"> </el-table-column>
      <el-table-column prop="tail_type" label="尾实体类型"> </el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="success" size="small" round @click="submit(scope.$index, scope.row)">编辑</el-button>
        </template>
      </el-table-column>
    </TableWithPageNoCard>
    <EditSixtuple v-model="editDialogVisible" :row-data="editingRow" @update-edit-row="updateRow" />
  </el-dialog>
</template>
<script setup lang="ts">
import { updateThemeKgInfer } from '@/api/graph-apply'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import type { InferencedSixtuples } from '@/types/graph-apply'
import type { SixTuple } from '@/types/graph-manage'
import EditSixtuple from '@/views/GraphManage/CandidateGraph/dialog/EditSixtuple.vue'
import { ElMessage } from 'element-plus'
import { onMounted, ref, watch } from 'vue'
const emit = defineEmits(['updateGraph'])
interface Props {
  tableData: InferencedSixtuples[]
}
const props = defineProps<Props>()
const tableData = ref<InferencedSixtuples[]>([])
const dialogVisible = defineModel()
const editDialogVisible = ref(false)
const editId = ref(-1)
const submit = (index: number, row: InferencedSixtuples) => {
  editDialogVisible.value = true
  editingRow.value = {
    head: row.head,
    head_type: row.head_type,
    rel: row.relation,
    tail: row.tail,
    tail_type: row.tail_type,
  }
  editId.value = row.id ?? -1
}
// 编辑的行
const editingRow = ref<SixTuple>({
  head: '',
  head_type: '',
  rel: '',
  tail: '',
  tail_type: '',
})
// 编辑后更新行
const updateRow = async (row: SixTuple) => {
  const editRow = tableData.value.find((s) => s.id === editId.value)
  if (editRow) {
    editRow.head = row.head
    editRow.head_type = row.head_type
    editRow.relation = row.rel
    editRow.tail = row.tail
    editRow.tail_type = row.tail_type
  }
  const res = await updateThemeKgInfer({ update_tuples: tableData.value })
  if (res.code === 200) {
    ElMessage.success('修改成功')
    dialogVisible.value = false
    emit('updateGraph', editRow)
  }
}
watch(
  () => props.tableData,
  () => {
    tableData.value = props.tableData
  },
  { deep: true }
)
onMounted(() => {
  tableData.value = props.tableData
})
</script>
<style lang="scss" scoped></style>
