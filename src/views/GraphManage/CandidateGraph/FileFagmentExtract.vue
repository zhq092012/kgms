<template>
  <div class="container">
    <nav>
      <el-button type="primary" round @click="showDocumentExtract" icon="Files">选取文件</el-button>
      <el-input v-model="keyword" placeholder="请输入关键词" style="width: 200px"></el-input>
      <el-button type="primary" round @click="loadPageData(1, 10)" icon="Search">查询</el-button>
      <el-button type="primary" round @click="extract" icon="Search">抽取(东南大学)</el-button>
      <el-button type="primary" round @click="extractAgent" icon="Search">事件抽取</el-button>
    </nav>
    <main>
      <TableWithPageNoCard
        :table-data="tableData"
        :count="count"
        @load-page-data="loadPageData"
        row-key="id"
        ref="tableRef"
      >
        <el-table-column type="selection" width="55" reserve-selection />
        <el-table-column header-align="center" align="center" prop="chunkText" label="文件块" show-overflow-tooltip>
        </el-table-column>
        <el-table-column header-align="center" align="center" prop="chunkKeywords" label="关键词"> </el-table-column>
        <el-table-column header-align="center" align="center" prop="sourceId" label="源文件Id"> </el-table-column>
        <el-table-column header-align="center" align="center" prop="sourceName" label="源文件名称"> </el-table-column>
      </TableWithPageNoCard>
    </main>
    <section>
      <FileSelectDialog v-model="documentDialogVisible" @start-document-task="startSyncTaskResult" />
    </section>
    <section>
      <GenerateDialog
        v-model="generateDialogVisible"
        :sixtuples="sixtuples"
        :is-from-db="false"
        :ontologys="Array.from(ontologys)"
        :is-event-extract="true"
      />
    </section>
  </div>
</template>
<script setup lang="ts">
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import { onMounted, ref } from 'vue'
import FileSelectDialog from './dialog/FileSelectDialog.vue'
import type { IUploadFile } from 'datamanage'
import { extractDNDX, extractEvents, getFilesFagments } from '@/api/graph-manage/candidate'
import type { TableWithPageNoCardExpose } from '@/types/components/table'
import { ElMessage } from 'element-plus'
import type { SixGraphTuple } from '@/types/graph-manage'
import GenerateDialog from './dialog/GenerateDialog.vue'
import { useRoute } from 'vue-router'
const tableData = ref<
  {
    chunkText: string
    chunkKeywords: string[]
    sourceId: number
    sourceName: string
  }[]
>([])
const documentDialogVisible = ref(false)
// 文档抽取
const showDocumentExtract = () => {
  documentDialogVisible.value = true
}
const fileIds = ref<number[]>([])
// 异步获取文档抽取结果
const startSyncTaskResult = async (files: IUploadFile[]) => {
  console.log(files)
  if (files) {
    fileIds.value = files.map((s) => s.id)
    loadPageData(1, 10)
    documentDialogVisible.value = false
  }
}
//获取分页结果
const keyword = ref('')
const count = ref(0)
const loadPageData = async (page: number = 1, pageSize: number = 10) => {
  const res = await getFilesFagments({
    fileIds: fileIds.value,
    keyword: keyword.value,
    pageNum: page,
    pageSize: pageSize,
  })
  if (res.code === 200) {
    tableData.value = res.data.content.map((item, idx) => ({ ...item, id: idx }))
    count.value = res.data.totalElements
  }
}
const tableRef = ref<TableWithPageNoCardExpose>()
const extract = async () => {
  const selectRows = tableRef.value?.getSelectionRows()
  if (!selectRows || !selectRows.length) {
    ElMessage.warning('请选择文件片段')
    return
  }
  const sharding = selectRows.map((item, idx) => ({
    id: idx,
    content: item.chunkText,
    source: item.sourceName,
    title: item.sourceId,
  }))
  const data = {
    uuid: dn_uuid.value,
    sharding,
  }
  const res = await extractDNDX(data)
  if (res) {
    console.log(res)
  }
}
const generateDialogVisible = ref(false)
let sixtuples: Partial<SixGraphTuple>[] = []
const ontologys = ref<Set<string>>(new Set())
// 事件抽取
const extractAgent = async () => {
  const selectRows = tableRef.value?.getSelectionRows()
  if (!selectRows || !selectRows.length) {
    ElMessage.warning('请选择文件片段')
    return
  }
  const data = selectRows.map((item) => ({
    content: item.chunkText,
    metadata: {
      filename: item.sourceName,
      date: new Date().toISOString(),
      source: item.sourceId,
      keywords: item.chunkKeywords || [],
    },
  }))

  const res = await extractEvents(data)
  if (res.length) {
    generateDialogVisible.value = true
    sixtuples = res.map((item) => {
      let timeNumber
      const time = item.time
      if (time && typeof time === 'number') {
        timeNumber = time
      }
      if (time && typeof time === 'string') {
        const timeStr = time?.replace(' ', 'T')
        timeNumber = new Date(timeStr).getTime()
      }
      ontologys.value.add(item.head_category)
      ontologys.value.add(item.tail_category)
      const newSixTuple: Partial<SixGraphTuple> = {
        id: item.id,
        head: item.head,
        headCategory: item.head_category,
        relation: item.relation,
        tail: item.tail,
        tailCategory: item.tail_category,
        time: timeNumber,
      }
      return newSixTuple
    })
  }
}
const route = useRoute()
interface Entity {
  entity_name: string
  essence_name: string
  id: number
}
const dn_uuid = ref()
const dn_param = ref<Entity[]>([])
onMounted(() => {
  // 获取 uuid（简单参数）
  const uuid = Number(route.query.uuid)
  dn_uuid.value = uuid
  // 获取 params 参数（URL 解码后的字符串）
  const paramsStr = route.query.params

  console.log('原始字符串:', paramsStr)

  // 解析 JSON
  try {
    if (paramsStr) {
      const paramstr = String(paramsStr)
      // 去掉首尾的引号（你的 URL 中 params 被 %27 包裹，即单引号）
      const cleanStr = paramstr.replace(/^'|'$/g, '')
      const data = JSON.parse(cleanStr)
      if (data && Array.isArray(data)) {
        keyword.value = data.map((s) => s.entity_name).join(',')
        dn_param.value = data
      }
    }
  } catch (e) {
    console.error('解析失败:', e)
  }
})
</script>
<style lang="scss" scoped>
.container {
  nav {
    display: flex;
    gap: 10px;
  }
}
</style>
