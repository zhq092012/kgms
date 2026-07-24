<template>
  <div class="container">
    <el-dialog title="Prompts定义" v-model="dialogVisible" width="800">
      <el-form ref="formRef" :model="form" label-width="80px" :rules="rules">
        <el-descriptions border :column="1">
          <template #default>
            <el-descriptions-item label="名称">
              <template #label>
                <span style="color: brown; padding-right: 3px">*</span>
                <span>名称</span>
              </template>
              <el-input v-model="form.name" placeholder="prompt"></el-input>
            </el-descriptions-item>
            <el-descriptions-item label="描述">
              <template #label>
                <span style="color: brown; padding-right: 3px">*</span>
                <span>描述</span>
              </template>
              <el-input v-model="form.description" placeholder="prompt"></el-input>
            </el-descriptions-item>
            <el-descriptions-item label="系统Prompt">
              <template #label>
                <span style="color: brown; padding-right: 3px">*</span>
                <span>系统Prompt</span>
              </template>
              <el-input
                v-model="form.system_prompt"
                type="textarea"
                :autosize="{ minRows: 2, maxRows: 50 }"
                placeholder="你是在知识图谱领域的高级军事专家，负责从文本中抽取实体属性、关系以及事件等相关信息，输出格式为Neo4j可导入的格式"
              ></el-input>
            </el-descriptions-item>
            <el-descriptions-item label="用户模板">
              <template #label>
                <span style="color: brown; padding-right: 3px">*</span>
                <span>用户模板</span>
              </template>
              <el-input
                v-model="form.user_template"
                type="textarea"
                :autosize="{ minRows: 2, maxRows: 50 }"
                :placeholder="jsonTemplate"
              ></el-input>
            </el-descriptions-item>
            <el-descriptions-item label="Schemas">
              <template #label>
                <span style="color: brown; padding-right: 3px">*</span>
                <span>Schemas</span>
              </template>
              <el-select v-model="form.schema_ids" multiple placeholder="">
                <el-option
                  v-for="schema in schemaTable"
                  :key="schema.schema_id"
                  :label="schema.name"
                  :value="schema.schema_id"
                >
                </el-option>
              </el-select>
            </el-descriptions-item>
          </template>
        </el-descriptions>
      </el-form>
      <div slot="footer" style="padding-top: 10px">
        <el-button type="info" @click="dialogVisible = false" plain round>取 消</el-button>
        <el-button type="primary" @click="submit" plain round>确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import {
  addNewPrompts,
  getAllPromptsPageList,
  getAllSchemaPageList,
  updatePrompts,
} from '@/api/graph-manage/graphmanage'
import type { Prompts, Schemas } from '@/types/graph-manage'
import { ElMessage, type FormRules } from 'element-plus'
import { onMounted, ref, watch } from 'vue'

interface Props {
  prompts: Prompts | undefined
}
const props = defineProps<Props>()
interface Emits {
  (e: 'loadPageData', page: number, page_size: number): void
}
const emit = defineEmits<Emits>()

const dialogVisible = defineModel()
watch(
  () => dialogVisible.value,
  (newVal) => {
    if (newVal && !props.prompts) {
      form.value = {
        prompt_id: '',
        name: '',
        description: '',
        system_prompt: '',
        user_template: '',
        schema_ids: [],
      }
    }
  }
)
const jsonTemplate = `{"角色": "知识图谱领域的高级军事专家", "任务": "你需要从文本中抽取军事知识图谱三元组", "输出": {"格式": "Neo4j导入格式", "时间": "ISO 8601 YYYY-MM-DDTHH:MM:SS+HH:MM", "术语": "中文语种战争军事政务"}, "数据模型": "支持Neo4j导入的格式", "规 则": {"装备参数": [{"类型": "射程", "模式": "数字+米/千米"}, {"类型": "速度", "模式": "数字+km/h"}]}, "文本内容": "{text}"}`
const rules = ref<FormRules<Prompts>>({
  name: [
    {
      required: true,
      message: '请输入Prompts名称',
      trigger: 'blur',
    },
  ],
})

const form = ref<Prompts>({
  prompt_id: '',
  name: '',
  description: '',
  system_prompt: '',
  user_template: '',
  schema_ids: [],
})
const submit = async () => {
  // 表单校验
  if (!form.value.name || form.value.name.trim() === '') {
    ElMessage.warning('请输入Prompts名称')
    return
  }
  if (!form.value.description || form.value.description.trim() === '') {
    ElMessage.warning('请输入Prompts描述')
    return
  }
  if (!form.value.system_prompt || form.value.system_prompt.trim() === '') {
    ElMessage.warning('请输入系统Prompt')
    return
  }
  if (!form.value.user_template || form.value.user_template.trim() === '') {
    ElMessage.warning('请输入用户模板')
    return
  }
  if (!form.value.schema_ids.length) {
    ElMessage.warning('请选择Schemas')
    return
  }
  // 新增时校验Prompts是否已经存在(按照名称)
  if (!props.prompts) {
    const isExist = promptTable.value.some(
      (item) => item.name === form.value.name && item.prompt_id !== form.value.prompt_id
    )
    if (isExist) {
      ElMessage.warning('Schema名称已存在')
      return
    }
  }
  let res
  if (form.value.prompt_id) {
    const { prompt_id, ...rest } = form.value
    res = await updatePrompts(prompt_id, rest)
  } else {
    const { prompt_id, ...rest } = form.value
    res = await addNewPrompts(rest)
  }

  if (res) {
    ElMessage.success(`${form.value.prompt_id ? '修改' : '添加'}Prompts成功`)
    dialogVisible.value = false
    emit('loadPageData', 1, 10)
  }
}
const schemaTable = ref<Schemas[]>([])
const schemaTotal = ref(0)
async function loadSchemasData(page: number, limit: number) {
  const res = await getAllSchemaPageList(page, limit)
  if (res.items) {
    schemaTotal.value = res.total
    schemaTable.value = res.items
  }
}
const promptTable = ref<Prompts[]>([])
async function loadPageData(page: number, limit: number) {
  const res = await getAllPromptsPageList(page, limit)
  if (res.items) {
    promptTable.value = res.items
  }
}
onMounted(() => {
  initFormData(props.prompts)
  loadSchemasData(1, 100)
  loadPageData(1, 100)
})
watch(
  () => props.prompts,
  (new_Prompts) => {
    initFormData(new_Prompts)
  },
  { deep: true }
)
function initFormData(prompts: Prompts | undefined) {
  if (prompts) {
    form.value.prompt_id = prompts.prompt_id
    form.value.name = prompts.name
    form.value.description = prompts.description
    form.value.system_prompt = prompts.system_prompt
    form.value.user_template = prompts.user_template
    form.value.schema_ids = prompts.schemas?.map((item) => item.schema_id) as string[]
  } else {
    form.value = {
      prompt_id: '',
      name: '',
      description: '',
      system_prompt: '',
      user_template: '',
      schema_ids: [],
    }
  }
}
</script>
<style lang="scss" scoped>
.container {
  :deep(.atlas-app-descriptions__label) {
    width: 200px;
  }
}
</style>
