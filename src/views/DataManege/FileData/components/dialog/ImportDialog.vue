<template>
  <!-- 导入数据对话框 -->
  <el-dialog class="dialog" v-model="dialogVisible" title="上传文件" width="800px">
    <el-form :model="form" label-width="100px">
      <el-form-item label="文件名">
        <el-input v-model="form.fileName" placeholder="请输入文件名称"></el-input>
      </el-form-item>
      <el-form-item label="文件类型">
        <el-select v-model="form.extract_element" multiple placeholder="请选择">
          <el-option label="文本" value="文本" />
          <el-option label="图片" value="图片" />
          <el-option label="视频" value="视频" />
          <el-option label="音频" value="音频" />
        </el-select>
      </el-form-item>
      <el-form-item label="文件列表">
        <el-upload
          class="upload"
          style="width: 100%"
          drag
          ref="uploadRef"
          action="#"
          :limit="5"
          :auto-upload="false"
          :file-list="fileList"
          :on-exceed="handleExceed"
          :on-change="handleFileChange"
          :on-remove="handleRemove"
        >
          <el-icon class="upload-icon"><Upload /></el-icon>
          <div class="upload-text">文件拖到此处，或<em>点击上传</em></div>
          <el-text type="info">
            支持 .txt .pdf .doc .mp4 .m4a .png .jpg .jpeg 文件格式，支持单个或批量上传，最多可以上传五个文件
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
import {
  getDataSourceUrlById,
  getTablesByUrl,
  importTableFromCSV,
  importTableFromDataSet,
  importTableFromExtract,
} from '@/api/data-manage'
import { ElMessage, type UploadFile } from 'element-plus'
import { ref, watch } from 'vue'

const dialogVisible = defineModel()

const dialogActiveTab = ref('file')

const form = ref<{
  fileName: string
  extract_element: string[]
  source_database: string
  source_table: string
  item_num: number
}>({
  fileName: '',
  extract_element: [],
  source_database: '',
  source_table: '',
  item_num: 1000,
})
const uploadRef = ref()
const fileList = ref<UploadFile[]>([])
// 处理文件变化
const handleFileChange = (file: UploadFile) => {
  fileList.value.push(file)
}
//处理删除文件
const handleRemove = () => {
  fileList.value = []
}
// 处理文件溢出
const handleExceed = () => {
  ElMessage.warning('一次最多上传五个文件')
}
// 处理导入
const handleImport = async () => {
  if (dialogActiveTab.value === 'file') {
    const file = fileList.value[0].raw
    if (file) {
      const fileType = file.type

      if (
        [
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'text/csv',
        ].includes(fileType)
      ) {
        const param = {
          data_name: form.value.fileName,
          file: fileList.value[0].raw!,
        }
        try {
          const extractRes = await importTableFromCSV(param)
          console.log(extractRes)
        } catch (error) {
          console.log(error)
        } finally {
          dialogVisible.value = false
        }
      } else {
        const param = {
          extract_element: JSON.stringify(form.value.extract_element),
          data_name: form.value.fileName,
          upload_file: fileList.value[0].raw!,
        }
        try {
          const extractRes = await importTableFromExtract(param)
          console.log(extractRes)
        } catch (error) {
          console.log(error)
        } finally {
          dialogVisible.value = false
        }
      }
    }
  }
  if (dialogActiveTab.value === 'database') {
    const param = {
      data_name: form.value.fileName,
      source_database: database_url.value,
      source_table: form.value.source_table,
      item_num: form.value.item_num,
    }
    try {
      const extractRes = await importTableFromDataSet(param)
      console.log(extractRes)
    } catch (error) {
      console.log(error)
    } finally {
      dialogVisible.value = false
    }
  }
}
const tables = ref([])
const database_url = ref('')
watch(
  () => form.value.source_database,
  async () => {
    if (form.value.source_database) {
      const dataSource = await getDataSourceUrlById({ datasource_id: Number(form.value.source_database) })
      if (dataSource) {
        const url = (dataSource as any).url
        if (url) {
          database_url.value = url
          const _tables = await getTablesByUrl({ url })
          if (_tables) {
            tables.value = (_tables as any).tables
          }
        }
      }
    }
  }
)
watch(dialogVisible, () => {
  form.value = {
    fileName: '',
    extract_element: [],
    source_database: '',
    source_table: '',
    item_num: 1000,
  }
  fileList.value = []
})
</script>
