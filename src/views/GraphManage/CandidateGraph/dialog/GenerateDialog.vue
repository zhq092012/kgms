<template>
  <div class="container">
    <el-dialog title="输入图谱信息" v-model="generateDialogVisible" width="600">
      <el-form :model="generateForm" label-width="150" ref="generateFormRef" :rules="generateFormRules">
        <el-form-item label="候选图谱名称" prop="name">
          <el-input v-model="generateForm.name"></el-input>
        </el-form-item>
        <el-form-item label="候选图谱说明" prop="comment">
          <el-input v-model="generateForm.comment"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="cancelGenerate">取 消</el-button>
        <el-button type="primary" @click="handleGenerate(generateFormRef)">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { saveOrUpdateGraphProcess } from '@/api/graph-apply'
import { createNewGraph, insertNewGraphTuples } from '@/api/graph-manage/graphmanage'
import { useGraphApplyStore } from '@/store/modules/graph-apply'
import { useGraphStore } from '@/store/modules/graph-manage'
import type { SixGraphTuple } from '@/types/graph-manage'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
const store = useGraphStore()
interface Props {
  sixtuples: Partial<SixGraphTuple>[]
  isFromDb: boolean
  ontologys?: string[]
  pageNo?: number
  connectionId?: string
  databaseName?: string
  tableList?: string[]
  isEventExtract?: boolean
}
const props = defineProps<Props>()
const router = useRouter()
const generateDialogVisible = defineModel()
const generateForm = reactive({
  comment: '',
  name: '',
  source: '',
})
const generateFormRef = ref<FormInstance>()
const generateFormRules = ref<FormRules<{ comment: string; name: string }>>({
  comment: [
    {
      required: true,
      message: '请输入图谱说明',
      trigger: 'blur',
    },
  ],
  name: [
    {
      required: true,
      message: '请输入图谱名称',
      trigger: 'blur',
    },
  ],
})
const cancelGenerate = () => {
  generateDialogVisible.value = false
  generateFormRef.value?.resetFields()
}
enum ProcessState {
  '未开始' = 0,
  '进行中' = 1,
  '已完成' = 2,
  '流程异常' = 3,
}
const applyStore = useGraphApplyStore()
const handleGenerate = async (formRef: FormInstance | undefined) => {
  if (!formRef) return
  await formRef?.validate(async (valid) => {
    if (valid) {
      generateDialogVisible.value = false
      try {
        // 去掉空格
        generateForm.name = generateForm.name.trim()
        // 保存数据来源 文件名 任务Id(必须为子任务Id)
        generateForm.source = JSON.stringify({ ...store.extractsource, taskId: store.childrenTaskIds.join(',') })
        const resCreate = await createNewGraph(generateForm)
        if (resCreate.result) {
          let id = resCreate.count
          const sixtuples = props.sixtuples.map((item) => ({
            ...item,
            candidateId: id,
            candidateName: generateForm.name,
          }))
          let generateRes
          if (props.isFromDb) {
            generateRes = await insertNewGraphTuples({
              id,
              triples: sixtuples,
              ontologys: props.ontologys || [],
              dataSetDto: {
                dataSource: props.connectionId!,
                dataBase: props.databaseName!,
                tableName: props.tableList!.join(','),
                currentPage: props.pageNo || 1,
              },
            })
            if (applyStore.process && applyStore.process.state === 1 && props.isEventExtract === false) {
              // 更新流程
              await saveOrUpdateGraphProcess({
                _id: applyStore.process._id,
                state: ProcessState.进行中,
                finished: ['开始', '知识抽取', '数据库抽取', '文档抽取', 'dify抽取', '抽取保存', '候选本体/候选图谱'],
                current: ['候选融合'],
                notexecuted: [],
                next: [],
                graphId: -1,
                ontologyId: -1,
                graph: {
                  id: id,
                  graphName: generateForm.name,
                },
                onto: {
                  id: generateRes.data.ontologyId ?? -1,
                  ontoName: generateRes.data.ontologyName ?? '',
                },
              })
              // 保存图谱和本体数据 后续流程使用
              applyStore.saveGraphAndOntology({
                graph: {
                  id: id,
                  graphName: generateForm.name,
                },
                onto: {
                  id: generateRes.data.ontologyId,
                  ontoName: generateRes.data.ontologyName,
                },
              })
              applyStore.updateProcess({
                state: ProcessState.进行中,
                finished: ['开始', '知识抽取', '数据库抽取', '文档抽取', 'dify抽取', '抽取保存', '候选本体/候选图谱'],
                current: ['候选融合'],
              })
            }
          } else {
            generateRes = await insertNewGraphTuples({
              id,
              triples: sixtuples,
              ontologys: props.ontologys || [],
            })
            if (applyStore.process && applyStore.process.state === 1 && props.isEventExtract === false) {
              //更新流程
              await saveOrUpdateGraphProcess({
                _id: applyStore.process._id,
                state: ProcessState.进行中,
                finished: ['开始', '知识抽取', '数据库抽取', '文档抽取', 'dify抽取', '抽取保存', '候选本体/候选图谱'],
                current: ['候选融合'],
                notexecuted: [],
                next: [],
                graphId: -1,
                ontologyId: -1,
                fileName: store.extractsource?.fileName ? store.extractsource.fileName.split(',') : [],
                graph: {
                  id: id,
                  graphName: generateForm.name,
                },
                onto: {
                  id: generateRes.data.ontologyId,
                  ontoName: generateRes.data.ontologyName,
                },
              })
              // 保存图谱和本体数据 后续流程使用
              applyStore.saveGraphAndOntology({
                graph: {
                  id: id,
                  graphName: generateForm.name,
                },
                onto: {
                  id: generateRes.data.ontologyId ?? -1,
                  ontoName: generateRes.data.ontologyName ?? '',
                },
              })
              applyStore.updateProcess({
                state: ProcessState.进行中,
                finished: ['开始', '知识抽取', '数据库抽取', '文档抽取', 'dify抽取', '抽取保存', '候选本体/候选图谱'],
                current: ['候选融合'],
              })
            }
          }

          if (generateRes.result) {
            ElMessage({
              type: 'success',
              message: '生成成功',
            })

            // 跳转到候选图谱列表
            router.push({
              name: 'CandidateGraph',
            })
          } else {
            ElMessage({
              type: 'warning',
              message: '生成失败',
            })
          }
        } else {
          ElMessage({
            type: 'warning',
            message: '生成失败',
          })
        }
      } catch (error) {
        ElMessage({
          type: 'warning',
          message: '生成失败',
        })
      } finally {
        generateDialogVisible.value = false
      }
    }
  })
}
</script>
<style lang="scss" scoped></style>
