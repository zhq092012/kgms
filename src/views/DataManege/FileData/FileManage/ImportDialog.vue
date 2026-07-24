<template>
  <el-dialog class="dialog" v-model="dialogVisible" title="上传文件" width="800px">
    <el-form :model="form" label-width="100px" ref="formRef" :rules="rules">
      <!-- <el-form-item label="文 件 名" prop="filename_def_by_user">
        <el-input v-model="form.filename_def_by_user" placeholder="请输入文件名称"></el-input>
      </el-form-item>
      <el-form-item label="文件描述" prop="description">
        <el-input v-model="form.description" :rows="2" type="textarea" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="自动抽取" prop="is_auto_extract">
        <el-switch v-model="form.is_auto_extract" />
      </el-form-item>
      <el-form-item label="抽取模板" prop="template_id" v-if="form.is_auto_extract">
        <el-select v-model="form.template_id" placeholder="请选择">
          <el-option
            :label="prompt.name"
            :value="prompt.prompt_id"
            v-for="prompt in promptTable"
            :key="prompt.prompt_id"
          >
          </el-option>
        </el-select>
      </el-form-item> -->
      <el-form-item label="文件列表">
        <el-upload
          class="upload"
          style="width: 100%"
          drag
          ref="uploadRef"
          action="#"
          :multiple="true"
          :limit="20"
          :auto-upload="false"
          :file-list="fileList"
          :on-exceed="handleExceed"
          :on-change="handleFileChange"
          :on-remove="handleRemove"
        >
          <el-icon class="upload-icon"><Upload /></el-icon>
          <div class="upload-text">文件拖到此处，或<em>点击上传</em></div>
          <el-text type="info">
            支持 .txt .pdf .doc .mp4 .m4a .png .jpg .jpeg 文件格式，支持单个或批量上传，最多可以上传二十个文件
          </el-text>
        </el-upload>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleImport">上传</el-button>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
import { uploadFile } from '@/api/data-manage/datamanage'
import { getAllPromptsPageList } from '@/api/graph-manage/graphmanage'
import type { Prompts } from '@/types/graph-manage'
import { ElMessage, type FormInstance, type FormRules, type UploadFile } from 'element-plus'
import { onMounted, reactive, ref } from 'vue'

const dialogVisible = defineModel()
const emit = defineEmits<{
  (e: 'loadPageData'): void
}>()
const form: {
  filename_def_by_user: string
  description: string
  is_auto_extract: boolean
  template_id: string
  files: File[]
} = reactive({
  filename_def_by_user: '',
  description: '',
  is_auto_extract: false,
  template_id: '',
  files: [],
})
const promptTable = ref<Prompts[]>([])
const promptTotal = ref(0)
async function loadPromptList(page: number, limit: number) {
  const res = await getAllPromptsPageList(page, limit)
  if (res.items) {
    promptTotal.value = res.total
    promptTable.value = res.items
  }
}
const formRef = ref<FormInstance>()
const rules = ref<
  FormRules<{
    filename_def_by_user: ''
    description: ''
  }>
>({
  filename_def_by_user: [{ required: true, message: '请输入' }],
})
const uploadRef = ref()
const fileList = ref<UploadFile[]>([])
// 处理文件变化
const handleFileChange = (file: UploadFile) => {
  fileList.value.push(file)
}
type UploadFiles = UploadFile[]
//处理删除文件
const handleRemove = (_uploadFile: UploadFile, uploadFiles: UploadFiles) => {
  fileList.value = uploadFiles
}
// 处理文件溢出
const handleExceed = () => {
  ElMessage.warning('一次最多上传二十个文件')
}
// 处理导入
const handleImport = async () => {
  try {
    await formRef.value?.validate(async (valid) => {
      if (valid) {
        if (fileList.value && fileList.value.length > 0) {
          const formData = new FormData()
          fileList.value.forEach((f) => {
            formData.append('files', f.raw!)
          })
          const res = await uploadFile(formData)
          if (res.data.files.length > 0) {
            ElMessage.success('文件上传成功')
          }
          dialogVisible.value = false
          emit('loadPageData')
        } else {
          ElMessage.warning('请选择文件')
          return
        }
      }
    })
  } catch (error) {
    ElMessage.warning('上传失败')
    return
  }
}
onMounted(() => {
  loadPromptList(1, 100)
})
</script>
