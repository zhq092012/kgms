<template>
  <div class="container">
    <el-dialog v-model="dialogVisible" title="抽取结果">
      <main>
        <div class="tabcontent-table">
          <TableWithPageNoCard :table-data="tableData" row-key="id">
            <el-table-column prop="head" label="头实体" :show-overflow-tooltip="true" />
            <el-table-column prop="relation" label="关系" :show-overflow-tooltip="true" />
            <el-table-column prop="tail" label="尾实体" :show-overflow-tooltip="true" />
            <el-table-column prop="source" label="来源" :show-overflow-tooltip="true" />
          </TableWithPageNoCard>
        </div>
      </main>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import type { SixGraphTuple } from '@/types/graph-manage'
import { ref, watch } from 'vue'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
interface Props {
  data: SixGraphTuple[] | null
}
const props = withDefaults(defineProps<Props>(), {
  data: null,
})
const dialogVisible = defineModel()
const tableData = ref<SixGraphTuple[]>([])

watch(
  () => props.data,
  () => {
    loadPageData()
  }
)

const loadPageData = () => {
  if (props.data) {
    tableData.value = props.data
  }
}
</script>
<style lang="scss" scoped>
.container {
  .tabcontent-table {
    .table-status__item {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2px;
    }
  }
  .tabcontent-pagination {
    display: flex;
    justify-content: flex-end;
    padding: 10px;
  }
}
</style>
