<template>
  <div class="table-container" v-if="showtype === 'table'">
    <div class="table-box">
      <el-table :data="dataTable" style="width: 100%">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="data_name" label="数据集名称" />
        <el-table-column prop="data_source" label="数据源" />
        <el-table-column prop="type" label="来源" />
        <el-table-column prop="schedule" label="进度" width="100">
          <template #default="scope">
            <span>{{ scope.row.schedule }}%</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300">
          <template #default="scope">
            <el-button type="primary" size="small" @click="showDetail(scope.$index, scope.row)">详情</el-button>
            <el-button type="primary" size="small" @click="showGenerateDialog(scope.$index, scope.row)"
              >生成图谱</el-button
            >
            <el-button size="small" type="primary" @click="handleView(scope.$index, scope.row)"> 查看源数据 </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="pagination-box">
      <el-pagination
        v-model:current-page="store.dataSet.page"
        v-model:page-size="store.dataSet.page_size"
        :page-sizes="[10, 15, 20, 25, 30]"
        layout="total,sizes,prev, pager, next,jumper"
        :total="store.dataSet.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      >
      </el-pagination>
    </div>
  </div>
  <div class="card-container" v-if="showtype === 'card'">
    <el-space :size="20" alignment="start" wrap>
      <el-card class="card" v-for="data in dataTable" :key="data.id">
        <div slot="header">{{ data.data_name }}</div>
        <div class="content">
          <el-descriptions title="" border :column="1">
            <el-descriptions-item label="数据源">{{ data.data_source }}</el-descriptions-item>
            <el-descriptions-item label="数据来源">{{ data.type }}</el-descriptions-item>
            <el-descriptions-item label="导入进度">{{ data.schedule }}%</el-descriptions-item>
          </el-descriptions>
        </div>
      </el-card>
    </el-space>
  </div>
  <el-dialog title="生成候选图谱" v-model="generateDialogVisible" width="800">
    <el-form :model="generateForm" ref="generateFormRef" :rules="generateFormRules" :label-width="120">
      <el-form-item label="数据库" prop="data_source_id">
        <el-select v-model="generateForm.data_source_id" placeholder="请选择">
          <el-option v-for="item in store.dataSouces" :key="item.id" :label="item.name" :value="item.id"> </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="图谱名称" prop="zh_name">
        <el-input v-model="generateForm.zh_name"></el-input>
      </el-form-item>
      <el-form-item label="英文名称" prop="en_name">
        <el-input v-model="generateForm.en_name"></el-input>
      </el-form-item>
      <el-form-item label="描述" prop="describe">
        <el-input v-model="generateForm.describe"></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button @click="generateDialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="generateGraph">确 定</el-button>
    </div>
  </el-dialog>
  <DetailDialog v-model="detailDialogVisible" :article="article" :detail-type="detailType" />
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref, watchEffect } from 'vue'
import { CurrentState, useDataManageStore } from '@/store/modules/data-manage'
import type { IDataSet } from '@/types/data-manage'
import { generateGraphFromDataSet } from '@/api/data-manage'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
const detailDialogVisible = ref(false)
const router = useRouter()
const store = useDataManageStore()
interface IProps {
  showtype: string
  searchInput: string
  selectedSource: string
}
const props = withDefaults(defineProps<IProps>(), {
  showtype: 'table',
  searchInput: '',
  selectedSource: '',
})
const dataTable = ref<IDataSet[] | null>(store.dataSet.tableData)
const handleSizeChange = async (val: number) => {
  store.dataSet.page_size = val
  await store.getDataSetList(CurrentState.已完成)
}
const handleCurrentChange = async (val: number) => {
  store.dataSet.page = val
  await store.getDataSetList(CurrentState.已完成)
}
// 加载数据集
const getDataSet = async () => {
  await store.getDataSetList(CurrentState.已完成)
}
watchEffect(() => {
  if (props.searchInput) {
    dataTable.value = store.dataSet.tableData?.filter((s) => s.data_name.includes(props.searchInput.trim())) ?? []
  } else if (props.selectedSource) {
    dataTable.value = store.dataSet.tableData?.filter((s) => s.type === props.selectedSource) ?? []
  } else {
    dataTable.value = store.dataSet.tableData
  }
})
// 展示数据集详情
const showDetail = async (_index: number, row: IDataSet) => {
  router.push({
    name: 'DatasetDetail',
    query: {
      data_source: row.data_source,
    },
  })
}
// 编辑
const edit = (_index: number, row: IDataSet) => {}
// 文章
const article = ref('')
const detailType = ref('')
// 查看数据源
const handleView = async (index: number, row: IDataSet) => {
  console.log(row)
  if (row.raw_data) {
    article.value = row.raw_data
    detailDialogVisible.value = true
    detailType.value = 'article'
  } else {
    ElMessage.warning('没有找到源文件')
    return
  }
}
interface IData {
  data_source_id: number
  zh_name: string
  en_name: string
  describe: string
  data_source_name: string
}

const generateDialogVisible = ref(false)
const generateFormRef = ref<FormInstance>()
const generateFormRules = reactive<FormRules<IData>>({
  data_source_id: [{ required: true, message: '请选择数据库', trigger: 'blur' }],
  zh_name: [
    { required: true, message: '请输入图谱名称', trigger: 'blur' },
    { max: 10, message: '最长十个字符', trigger: 'blur' },
  ],
  en_name: [
    { required: true, message: '请输入英文名称', trigger: 'blur' },
    { max: 10, message: '最长十个字符', trigger: 'blur' },
  ],
  describe: [
    { required: true, message: '请输入图谱描述', trigger: 'blur' },
    { max: 10, message: '最长十个字符', trigger: 'blur' },
  ],
})
const generateForm = reactive<IData>({
  data_source_id: 50,
  zh_name: '',
  en_name: '',
  describe: '',
  data_source_name: '',
})
// 生成图谱弹框
const showGenerateDialog = (_index: number, row: IDataSet) => {
  console.log(row)
  generateForm.data_source_name = row.data_source
  generateDialogVisible.value = true
}
//生成图谱
const generateGraph = async () => {
  await generateFormRef.value?.validate()
  const res = await generateGraphFromDataSet(generateForm)
}

onMounted(() => {
  // 加载已完成
  getDataSet()
})
</script>

<style lang="scss" scoped>
.table-container {
  .pagination-box {
    padding: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
.card-container {
  display: flex;
  gap: 10;
  .card {
    width: 350px;
    height: 200px;
    .content {
      padding-top: 10px;
    }
  }
}
</style>
