<template>
  <div class="container">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="融合改动" name="blend">
        <TableWithPage
          :table-data="store.mergeCacheTable"
          :count="store.mergeCacheCount"
          @load-page-data="store.loadMergeCacheData"
          row-key="id"
        >
          <!-- <el-table-column type="selection" width="55" :reserve-selection="true" /> -->
          <el-table-column prop="head" label="头实体"> </el-table-column>
          <el-table-column prop="relation" label="关系"> </el-table-column>
          <el-table-column prop="tail" label="尾实体"> </el-table-column>

          <el-table-column prop="score" label="置信评分"> </el-table-column>
          <el-table-column prop="operation" label="处理结果">
            <template #default="scope">
              <el-text v-if="scope.row.operation === '插入'" type="success">插入</el-text>
              <el-text v-if="scope.row.operation === '忽略'" type="danger">忽略</el-text>
            </template>
          </el-table-column>
          <el-table-column prop="time" label="操作时间">
            <template #default="scope">
              <el-text>{{
                `${scope.row.time[0]}-${scope.row.time[1]}-${scope.row.time[2]} ${scope.row.time[3]}:${scope.row.time[4]}:${scope.row.time[5]}`
              }}</el-text>
            </template>
          </el-table-column>
        </TableWithPage>
      </el-tab-pane>
      <el-tab-pane label="补全改动" name="fix">
        <TableWithPage
          :table-data="store.completionCacheTable"
          :count="store.completionCacheCount"
          @load-page-data="store.loadCompletionCacheData"
          row-key="id"
        >
          <!-- <el-table-column type="selection" width="55" :reserve-selection="true" /> -->
          <el-table-column prop="head" label="头实体"> </el-table-column>
          <el-table-column prop="head_category" label="头实体类型"> </el-table-column>
          <el-table-column prop="rel" label="关系"> </el-table-column>
          <el-table-column prop="tail" label="尾实体"> </el-table-column>
          <el-table-column prop="tail_category" label="尾实体类型"> </el-table-column>
          <el-table-column prop="time" label="操作时间">
            <template #default="scope">
              <el-text>{{
                `${scope.row.time[0]}-${scope.row.time[1]}-${scope.row.time[2]} ${scope.row.time[3]}:${scope.row.time[4]}:${scope.row.time[5]}`
              }}</el-text>
            </template>
          </el-table-column>
        </TableWithPage>
      </el-tab-pane>
      <el-tab-pane label="质量评估改动" name="quality">
        <TableWithPage
          :table-data="store.evaluationCacheTable"
          :count="store.evaluationCacheCount"
          @load-page-data="store.loadEvaluationCacheData"
          row-key="id"
        >
          <!-- <el-table-column type="selection" width="55" :reserve-selection="true" /> -->
          <el-table-column prop="head" label="头实体(旧)"> </el-table-column>
          <el-table-column prop="head_typ" label="头实体类型(旧)"> </el-table-column>
          <el-table-column prop="rel" label="关系(旧)"> </el-table-column>
          <el-table-column prop="tail" label="尾实体(旧)"> </el-table-column>
          <el-table-column prop="tail_typ" label="尾实体类型(旧)"> </el-table-column>
          <el-table-column prop="head_new" label="头实体(新)"> </el-table-column>
          <el-table-column prop="head_typ_new" label="头实体类型(新)"> </el-table-column>
          <el-table-column prop="rel_new" label="关系(新)"> </el-table-column>
          <el-table-column prop="tail_new" label="尾实体(新)"> </el-table-column>
          <el-table-column prop="tail_typ_new" label="尾实体类型(新)"> </el-table-column>
          <el-table-column prop="error_typ" label="错误类型">
            <template #default="scope">
              <span v-if="scope.row.error_typ == 0">链接错误</span>
              <span v-if="scope.row.error_typ == 1">属性值错误</span>
            </template>
          </el-table-column>
          <el-table-column prop="update_form" label="更新方式">
            <template #default="scope">
              <span v-if="scope.row.update_form == 0">删除链接</span>
              <span v-if="scope.row.update_form == 1">修改实体类别</span>
              <span v-if="scope.row.update_form == 2">修改链接</span>
              <span v-if="scope.row.update_form == 3">删除属性值</span>
              <span v-if="scope.row.update_form == 4">修改属性值</span>
            </template>
          </el-table-column>
        </TableWithPage>
      </el-tab-pane>
    </el-tabs>

    <div slot="footer" class="footer-box" v-if="!store.versionId">
      <el-button type="danger" @click="handleDelete" icon="DeleteFilled" plain round>删 除</el-button>
      <el-button type="success" @click="handleSubmit" icon="Upload" plain round>提 交</el-button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { addNewCache, deleteAllCache } from '@/api/graph-manage/graphmanage'
import { useGraphStore } from '@/store/modules/graph-manage'
import { ElMessage, ElMessageBox } from 'element-plus'
import { onMounted, ref } from 'vue'
import TableWithPage from '@/components/table/TableWithPage.vue'
const store = useGraphStore()

const dialogVisible = defineModel()
const activeTab = ref('blend')

const handleDelete = () => {
  ElMessageBox.confirm('确定要将缓存表中的所有更新(融合,补全,质量评估)清除并删除此次更新吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const res = await deleteAllCache()
        if (res.result) {
          ElMessage({
            type: 'success',
            message: '删除成功!',
          })
          loadData()
        } else {
          ElMessage({
            type: 'warning',
            message: '删除失败!',
          })
        }
      } catch (error) {
        ElMessage({
          type: 'warning',
          message: '删除失败!',
        })
      }
    })
    .finally(() => {
      dialogVisible.value = false
    })
}

const handleSubmit = () => {
  ElMessageBox.confirm(' 确定要将缓存表中的所有更新提交为新版本吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const res = await addNewCache({
          mergeNumber: store.mergeCacheCount,
          completionNumber: store.completionCacheCount,
          evaluationNumber: store.evaluationCacheCount,
        })
        if (res.result) {
          ElMessage({
            type: 'success',
            message: '更新成功!',
          })
          loadData()
        } else {
          ElMessage({
            type: 'warning',
            message: '更新失败!',
          })
        }
      } catch (error) {
        ElMessage({
          type: 'warning',
          message: '更新失败!',
        })
      }
    })
    .finally(() => {
      dialogVisible.value = false
    })
}
onMounted(() => {
  loadData()
})
function loadData() {
  store.loadMergeCacheData(1, 10)
  store.loadCompletionCacheData(1, 10)
  store.loadEvaluationCacheData(1, 10)
}
</script>
<style lang="scss" scoped>
.container {
  .table-box {
    padding: 10px 0;
  }
  .page-box {
    display: flex;
    justify-content: flex-start;
    padding-left: 10px;
  }
  .footer-box {
    display: flex;
    justify-content: flex-end;
    padding-top: 10px;
    padding-left: 10px;
  }
}
</style>
