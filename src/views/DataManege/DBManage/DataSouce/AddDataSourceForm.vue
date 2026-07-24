<template>
  <el-dialog
    class="source-form-dialog"
    v-model="dialogVisible"
    :title="dataSource ? '编辑数据源' : '添加数据源'"
    width="600px"
  >
    <el-form class="form-grid" ref="formRef" :model="formData" :rules="rules" label-width="100px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="名称"></el-input>
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-select v-model="formData.type" placeholder="类型">
          <el-option v-for="item in dataSourceTypes" :key="item" :label="item" :value="item"> </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="域名" prop="host">
        <el-input v-model="formData.host" placeholder="域名"></el-input>
      </el-form-item>
      <el-form-item label="端口" prop="port">
        <el-input type="number" v-model="formData.port" placeholder="端口"></el-input>
      </el-form-item>
      <el-form-item label="数据库" prop="databaseName">
        <el-input v-model="formData.databaseName" placeholder="数据库"></el-input>
      </el-form-item>

      <el-form-item label="用户名" prop="username">
        <el-input v-model="formData.username" placeholder="用户名"></el-input>
      </el-form-item>

      <el-form-item label="密码" prop="password">
        <el-input v-model="formData.password" placeholder="密码"></el-input>
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <el-input type="textarea" v-model="formData.description" placeholder="描述"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="testDb" type="success" plain round>测试连接</el-button>
      <el-button @click="dialogVisible = false" type="danger" plain round>取 消</el-button>
      <el-button @click="submitForm" type="primary" plain round :disabled="!test">确 定</el-button>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
import { addConnections, testConnections, updateConnections } from '@/api/data-manage/datamanage'
import type { DataConnection } from 'datamanage'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { computed, reactive, ref, watch } from 'vue'

interface PropsType {
  modelValue: boolean
  dataSource: DataConnection | null
  dataSourceOps?: string[] | null
  isEdit: boolean
}
const props = withDefaults(defineProps<PropsType>(), {
  dataSourceOps: null,
  isEdit: false,
})
interface EmitsType {
  (e: 'update:modelValue', value: boolean): void
  (e: 'refresh', page: number, page_size: number, name: string, type: string): void
}
const emit = defineEmits<EmitsType>()

const dataSourceTypes = ref<string[]>(['mysql', 'PostgreSQL'])

// 表单引用
const formRef = ref<FormInstance>()
// 表单数据
let formData = reactive<Partial<DataConnection>>({
  id: -1,
  name: '',
  type: '',
  host: '',
  port: 0,
  password: '',
  username: '',
  databaseName: '',
  description: '',
})
// 校验表单
const rules = ref<FormRules<DataConnection>>({
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'blur' }],
  host: [{ required: true, message: '请输入域名', trigger: 'blur' }],
  port: [{ required: true, message: '请输入端口', trigger: 'blur' }],
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
})
// 是否显示dialog
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})
// 提交表单
const submitForm = async () => {
  if (!test.value) {
    ElMessage.warning('请先测试数据库连接')
    return
  }
  // 校验
  await formRef.value?.validate()
  try {
    const { id, ...rest } = formData

    if (props.dataSource) {
      const res = await updateConnections(Number(id), formData)
      if (res.code === 200) {
        ElMessage.success('修改成功')
        dialogVisible.value = false
        emit('refresh', 1, 10, '', '')
      } else {
        ElMessage.warning(res.msg)
      }
    } else {
      const res = await addConnections(rest)
      if (res.code === 200) {
        ElMessage.success('添加成功')
        dialogVisible.value = false
        emit('refresh', 1, 10, '', '')
      } else {
        ElMessage.warning(res.msg)
      }
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : props.dataSource ? '编辑失败' : '添加失败')
  }
}
watch(
  () => props.isEdit,
  (newVal) => {
    if (!newVal) {
      formData = {
        id: -1,
        name: '',
        type: '',
        host: '',
        port: 0,
        password: '',
        username: '',
        databaseName: '',
        description: '',
      }
    }
  }
)
watch(
  () => props.dataSource,
  (newVal) => {
    if (newVal) {
      formData = newVal
    }
  }
)
const test = ref(false)
const testDb = async () => {
  let res = await testConnections(formData)
  if (res.success) {
    ElMessage.success(res.message)
    test.value = true
  } else {
    ElMessage.warning(res.message)
    test.value = false
  }
}
</script>
