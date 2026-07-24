<template>
  <div class="container">
    <el-card>
      <div class="nav-bar">
        <el-button type="primary" @click="newTrain">新建训练</el-button>
      </div>
    </el-card>
    <div>
      <TableWithPage :table-data="modTable">
        <el-table-column prop="create_time" label="创建时间" width="180"></el-table-column>
        <el-table-column prop="model_name" label="模型名称" width="180"></el-table-column>
        <el-table-column label="训练状态">
          <template #default="scope">
            <el-button
              type="primary"
              size="mini"
              v-if="scope.row.train_status == true"
              :loading="scope.row.train_status"
              >训练中</el-button
            >
            <el-button type="success" size="mini" v-if="scope.row.train_status != true">已训练</el-button>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button
              :disabled="scope.row.train_status == 1"
              type="danger"
              size="mini"
              @click="handle_remove_lpm(scope.row.model_name)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </TableWithPage>
    </div>
    <el-dialog v-model="dialogVisible" title="新建训练">
      <el-form ref="formRef" :model="form" label-width="80px">
        <el-form-item label="选择模型">
          <el-select v-model="form.model" placeholder="请选择" disabled>
            <el-option label="ConvE" value="ConvE" />
          </el-select>
        </el-form-item>
        <el-form-item label="模型名称">
          <el-input v-model="form.name" placeholder=""></el-input>
        </el-form-item>
        <el-form-item label="选择数据">
          <el-input v-model="form.path" placeholder="" disabled></el-input>
        </el-form-item>
        <el-form-item label="批次大小">
          <el-input v-model="form.batch" placeholder="" disabled></el-input>
        </el-form-item>
        <el-form-item label="迭代次数">
          <el-input v-model="form.epoch" placeholder="" disabled></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="startTrain"> 开始训练 </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import {
  addModelToLpmTable,
  get_cpu_status,
  get_gpu_status,
  get_lpm_table,
  remove_lpm,
  trainModel,
} from '@/api/graph-manage/graphmanage'
import TableWithPage from '@/components/table/TableWithPage.vue'
import { ElMessage } from 'element-plus'
import { onMounted, onUnmounted, reactive, ref } from 'vue'

const handle_remove_lpm = async (name: string) => {
  const { data } = await remove_lpm({ data: name })
  if (data) {
    ElMessage({
      type: 'success',
      message: '删除成功',
    })
    getModelList()
  } else {
    ElMessage.info('删除失败')
  }
}

const modTable = ref<{ create_time: string; model_address: string; model_name: string; train_status: number }[]>([])
// let timerGpu: number
let timerCpu: number
//处理模型管理界面打开事件
function startToGetGpuAndCpu() {
  // timerGpu = setInterval(() => {
  //   getGpustatus()
  // }, 1000)
  timerCpu = setInterval(() => {
    getCpustatus()
  }, 10000)
}
const dialogVisible = ref(false)
const newTrain = () => {
  dialogVisible.value = true
}
const form = reactive({
  batch: '128',
  epoch: '50',
  model: 'ConvE',
  name: 'ConvE',
  path: '核心图谱全部三元组',
})
// 开始训练
const startTrain = async () => {
  try {
    await addModelToLpmTable({ data: form })
    const res = await trainModel({ data: form })
    if (res.data) {
      getModelList()
    }
  } catch (error) {
    ElMessage.warning(error instanceof Error ? error.message : '训练异常')
  } finally {
    dialogVisible.value = false
  }
}
onMounted(() => {
  loadData()
})
onUnmounted(() => {
  // clearInterval(timerGpu)
  clearInterval(timerCpu)
})
async function loadData() {
  await getModelList()
  startToGetGpuAndCpu()
}
//获取模型列表
async function getModelList() {
  const { data } = await get_lpm_table()
  modTable.value = data
}

// async function getGpustatus() {
//   try {
//     await get_gpu_status()
//   } catch (error) {
//     clearInterval(timerGpu)
//   }
// }
async function getCpustatus() {
  try {
    await get_cpu_status()
  } catch (error) {
    clearInterval(timerCpu)
  }
}
</script>
<style lang="scss" scoped>
.container {
  :deep(.atlas-app-card__body) {
    padding: 10px;
  }
  .nav-bar {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    padding: 5px;
    gap: 10px;
    background: var(--nav-bar-background);
  }
}
</style>
