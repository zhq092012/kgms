<template>
  <template v-if="route.name === 'CandidateOntology'">
    <div class="container">
      <div class="nav-bar">
        <el-space :size="20">
          <el-button type="primary" @click="handleRengerate" plain round>生成本体</el-button>
          <el-button type="success" @click="handleBlend" plain round>融合本体</el-button>
        </el-space>
        <el-space :size="20" spacer="">
          <el-text>名称查询:</el-text>
          <span>
            <el-input v-model="searchInput" placeholder="请输入名称" @change="searchOntologyList">
              <template #suffix>
                <el-icon class="el-input__icon">
                  <Search />
                </el-icon>
              </template>
            </el-input>
          </span>
        </el-space>
      </div>

      <div class="progress-bar" v-if="percentage > 0 && percentage < 100">
        <el-progress :percentage="percentage" width="100%" :text-inside="true" :stroke-width="26"></el-progress>
      </div>
      <div class="table-box">
        <OntologyTable ref="tbRef" />
      </div>
    </div>

    <el-dialog :title="`${isBlend ? '融合' : '生成'}候选本体`" v-model="dialogVisible" width="800">
      <div>
        <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
          <el-form-item label="本体名称" prop="name">
            <el-input v-model="form.name"></el-input>
          </el-form-item>
          <el-form-item label="创建者" prop="creatorName">
            <el-input v-model="form.creatorName"></el-input>
          </el-form-item>
          <el-form-item label="备注" prop="comment">
            <el-input v-model="form.comment"></el-input>
          </el-form-item>
        </el-form>
      </div>
      <div slot="footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </div>
    </el-dialog>
  </template>
  <template v-else>
    <router-view></router-view>
  </template>
</template>
<script setup lang="ts">
import { generateOntology, mergeOntologyOfCandidate } from '@/api/ontology-manage/ontology'
import { Search } from '@element-plus/icons-vue'
import { reactive, ref } from 'vue'
import OntologyTable from '@/views/OntologyManage/CandidateOntology/table/OntologyTable.vue'
import { useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { simulateProgress } from '@/utils/func/funcs'
import type { CandidateOntology } from '@/types/ontology-manage'
import router from '@/router'
import { useGraphApplyStore } from '@/store/modules/graph-apply'
import { saveOrUpdateGraphProcess } from '@/api/graph-apply'

const route = useRoute()
// ID查询
const searchInput = ref('')
const dialogVisible = ref(false)
interface Ontology {
  name: string
  creatorName: string
  comment: string
}
const rules = ref<FormRules<Ontology>>({
  name: [{ required: true, message: '请输入本体名称', trigger: 'blur' }],
  creatorName: [{ required: true, message: '请输入创建者', trigger: 'blur' }],
  comment: [{ required: true, message: '请输入备注', trigger: 'blur' }],
})
const formRef = ref<FormInstance>()
const form = reactive({ name: '', creatorName: '', comment: '' })
const searchOntologyList = () => {
  tbRef.value?.loadPageData(1, 10, searchInput.value)
}
interface Expose {
  loadPageData: (page: number, page_size: number, name?: string) => void
  getSelectedRows: () => CandidateOntology[]
}
// 抽取进度
const percentage = ref(0)
const tbRef = ref<Expose>()
const cancel = () => {
  dialogVisible.value = false
  formRef.value?.resetFields()
}
const isBlend = ref(false)
enum ProcessState {
  '未开始' = 0,
  '进行中' = 1,
  '已完成' = 2,
  '流程异常' = 3,
}
const applyStore = useGraphApplyStore()
const submit = async () => {
  try {
    if (isBlend.value) {
      // 融合
      await formRef.value?.validate(async (validate) => {
        if (validate) {
          dialogVisible.value = false
          // 模拟开始速度
          simulateProgress(0, 70, 2000, percentage)
          const ids = tbRef.value?.getSelectedRows().map((s) => s.id)
          const res = await mergeOntologyOfCandidate(ids!, form.name.trim(), form.creatorName, form.comment)
          // 模拟剩余速度
          simulateProgress(70, 100, 2000, percentage)
          if (res.result) {
            // 更新流程
            await saveOrUpdateGraphProcess({
              _id: applyStore.process._id,
              state: ProcessState.进行中,
              finished: [
                '开始',
                '知识抽取',
                '数据库抽取',
                '文档抽取',
                'dify抽取',
                '抽取保存',
                '候选融合',
                '候选本体/候选图谱',
                '判断候选图谱数量',
                '融合候选图谱已质检',
                '候选图谱质检',
                '候选本体融合',
              ],
              current: ['候选图谱融合'],
              notexecuted: [],
              next: [],
              graphId: -1,
              ontologyId: -1,
              graph: applyStore.processGraphAndOnto?.graph,
              onto: applyStore.processGraphAndOnto?.onto,
            })
            applyStore.updateProcess({
              state: ProcessState.进行中,
              finished: [
                '开始',
                '知识抽取',
                '数据库抽取',
                '文档抽取',
                'dify抽取',
                '抽取保存',
                '候选融合',
                '候选本体/候选图谱',
                '判断候选图谱数量',
                '融合候选图谱已质检',
                '候选图谱质检',
                '候选本体融合',
              ],
              current: ['候选图谱融合'],
            })

            ElMessage({
              type: 'success',
              message: '融合成功',
            })
            tbRef.value?.loadPageData(1, 10, searchInput.value)
          } else {
            ElMessage({
              type: 'warning',
              message: '融合失败',
            })
          }
        } else {
          ElMessage.warning('校验失败')
        }
      })
    } else {
      // 生成
      await formRef.value?.validate(async (validate) => {
        if (validate) {
          dialogVisible.value = false
          // 模拟初始进度
          simulateProgress(0, 70, 1000, percentage)
          // 去除空格
          form.name = form.name.trim()
          const res = await generateOntology(form)
          // 模拟剩余速度
          simulateProgress(70, 100, 2000, percentage)
          if (res.result) {
            ElMessage.success('候选本体生成成功')
            router.go(0)
          } else {
            ElMessage.warning(res.msg)
          }
        } else {
          ElMessage.warning('校验失败')
        }
      })
    }
  } catch (error) {
    if (isBlend.value) {
      ElMessage({
        type: 'warning',
        message: error instanceof Error ? error.message : '融合失败',
      })
    } else {
      ElMessage({
        type: 'warning',
        message: error instanceof Error ? error.message : '生成失败',
      })
    }
  }
}
// 生成候选本体
const handleRengerate = () => {
  isBlend.value = false
  form.comment = ''
  form.creatorName = ''
  form.name = ''
  dialogVisible.value = true
}
//融合候选本体
const handleBlend = async () => {
  isBlend.value = true
  const selectedRows = tbRef.value?.getSelectedRows()

  if (selectedRows && selectedRows.length > 0) {
    if (selectedRows.length < 2) {
      ElMessage.warning('最少选择两条候选图谱!')
      return
    }
    formRef.value?.resetFields()
    dialogVisible.value = true
  } else {
    ElMessage.warning('请选择需要融合的候选本体！')
  }
}
</script>
<style lang="scss" scoped>
.container {
  .nav-bar {
    display: flex;
    justify-content: start;
    gap: 10px;
    padding-bottom: 10px;

    .select {
      min-width: 200px;
    }
  }
  .progress-bar {
    padding: 10px 0;
  }
}
</style>
