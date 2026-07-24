<template>
  <template v-if="route.name === 'CandidateGraph'">
    <div class="container">
      <div class="nav-bar">
        <el-button type="danger" size="small" plain round @click="deleteMore">批量删除</el-button>
      </div>

      <div class="tabcontent-table">
        <TableWithPageNoCard
          row-key="id"
          :table-data="tableData"
          :count="total"
          @load-page-data="loadTableData"
          ref="tbRef"
          table-title="候选图谱列表数据"
        >
          <el-table-column type="selection" width="55" reserve-selection />
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="name" label="候选图谱名称" />
          <el-table-column prop="creator" label="创建者" />
          <el-table-column prop="comment" label="备注" />
          <el-table-column prop="createTime" label="创建时间">
            <template #default="scope">
              {{ scope.row.createTime ? dayjs(scope.row.createTime).format('YYYY-MM-DD HH:mm:ss') : '' }}
            </template>
          </el-table-column>

          <el-table-column prop="fileName" label="来源文件" width="350">
            <template #default="scope">
              {{ scope.row.source && JSON.parse(scope.row.source).fileName }}
            </template>
          </el-table-column>
          <el-table-column prop="option" label="操作" width="300">
            <template #default="scope">
              <el-button size="small" type="success" @click="detail(scope.$index, scope.row)" plain round>
                候选图谱预览
              </el-button>
              <el-button
                v-if="scope.row.text != ''"
                size="small"
                type="primary"
                @click="showFile(scope.row)"
                plain
                round
              >
                查看原文件
              </el-button>
              <el-button type="danger" size="small" plain round @click="deleteGraph(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </TableWithPageNoCard>
      </div>
    </div>
  </template>
  <template v-else>
    <router-view></router-view>
  </template>
  <el-dialog v-model="previewDialogVisible" title="文件预览" width="800">
    <HtmlPreview :markdown="htmlStr" />
  </el-dialog>
</template>
<script setup lang="ts">
import { deleteKg, deleteKgBatch, getAllCandidateKg } from '@/api/graph-manage/graphmanage'
import type { TGraphData } from '@/types/graph-manage'
import dayjs from 'dayjs'
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import HtmlPreview from '@/components/preview/HtmlPreview.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
const tbRef = ref<{ getSelectionRows: () => any[] }>()
const deleteMore = async () => {
  const ids = tbRef.value?.getSelectionRows().map((s) => s.id) as number[]
  const res = await deleteKgBatch(ids)
  if (res.code === 200) {
    ElMessage({
      type: 'success',
      message: '删除成功',
    })
    loadTableData(1, 10)
  }
}
//删除图谱
const deleteGraph = async (row: TGraphData) => {
  const { id } = row
  ElMessageBox.confirm('确认删除?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const res = await deleteKg(id)
    if (res.result) {
      ElMessage({
        type: 'success',
        message: '删除成功',
      })
      loadTableData(1, 10)
    } else {
      ElMessage({
        type: 'warning',
        message: res.msg,
      })
    }
  })
}
// 预览对话框显示
const previewDialogVisible = ref(false)
const htmlStr = ref('')
/**
 * 查看原始文件
 * @param _index - 行索引
 * @param row - 提取任务对象
 */
const showFile = async (row: TGraphData) => {
  const { source } = row
  const files = JSON.parse(source)?.content
  if (files && Array.isArray(files) && files.length) {
    htmlStr.value = files.reduce((c, f) => c + '\n' + f)
    previewDialogVisible.value = true
  }
}
const router = useRouter()
const route = useRoute()
const total = ref(0)

const tableData = ref<TGraphData[]>([])
// 详情
const detail = (_index: number, row: any) => {
  router.push({ name: 'CandidateGraphDetail', params: { id: row.id } })
}

const loadTableData = async (page: number, page_size: number) => {
  const res = await getAllCandidateKg(page, page_size)
  if (res.result) {
    tableData.value = res.data
    total.value = res.count
  }
}
watch(
  () => route.name,
  () => {
    loadTableData(1, 10)
  }
)
onMounted(() => {
  loadTableData(1, 10)
})
</script>
<style lang="scss" scoped>
.container {
  :deep(.atlas-app-card__body) {
    padding: 10px;
  }
  .nav-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px;
    gap: 10px;
    background: var(--nav-bar-background);
    .option-bar {
      display: flex;
      gap: 10;
      .select {
        width: 120px;
        padding-right: 10px;
      }
    }
  }
}
</style>
