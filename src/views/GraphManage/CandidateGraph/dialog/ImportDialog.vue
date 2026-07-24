<template>
  <el-dialog class="dialog" v-model="dialogVisible" title="上传文件" width="800px">
    <el-form label-width="100px" ref="formRef">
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
          <el-text type="info"> 支持 .json 文件格式 </el-text>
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
import { importSchema } from '@/api/graph-manage/graphmanage'
import { ElMessage, type UploadFile } from 'element-plus'
import { onMounted, ref } from 'vue'

const dialogVisible = defineModel()
const emit = defineEmits<{
  (e: 'loadPageData'): void
}>()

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
    if (fileList.value && fileList.value.length > 0) {
      const formData = new FormData()
      fileList.value.forEach((f) => {
        formData.append('files', f.raw!)
      })
      const res = await importSchema(formData)
      if (res.code === 200) {
        ElMessage.success('文件上传成功')
        emit('loadPageData')
        dialogVisible.value = false
      } else {
        ElMessage.warning(res.msg)
      }
    } else {
      ElMessage.warning('请选择文件')
      return
    }
  } catch (error) {
    ElMessage.warning('上传失败')
    return
  }
}
onMounted(() => {})
</script>
