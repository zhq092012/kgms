<template>
  <div class="container">
    <div class="tabcontent-topbar">
      <el-switch v-model="fullScreen" inline-prompt active-text="展开" inactive-text="收起"></el-switch>

      <div class="nav-bar-left">
        <el-space>
          <el-text style="min-width: 60px">数据源：</el-text>
          <el-select class="select" v-model="form.datasource" @change="loadDataBaseListData" filterable>
            <el-option :label="item.name" :value="item.id" v-for="item in dataSouces" :key="item.id"></el-option>
          </el-select>
        </el-space>
        <el-space>
          <el-text style="min-width: 60px">数据库：</el-text>
          <el-select class="select" v-model="form.database" @change="loadTbList(1, 100)" filterable>
            <el-option
              :label="item.databaseName"
              :value="item.databaseName"
              v-for="item in databases"
              :key="item.databaseName"
            ></el-option>
          </el-select>
        </el-space>

        <el-text style="min-width: 60px">数据表：</el-text>
        <el-select
          style="min-width: 200px; max-width: 650px"
          multiple
          collapse-tags
          collapse-tags-tooltip
          :max-collapse-tags="3"
          @clear="pdGraphRef?.disposeGraph"
          popper-class="my-select-popper"
          v-model="form.dataTable"
          filterable
          clearable
        >
          <template #header v-if="tables.length">
            <el-checkbox v-model="checkAll" @change="handleCheckAll"> 全部 </el-checkbox>
          </template>
          <el-option :label="item.tableName" :value="item.tableName" v-for="item in tables" :key="item.tableName">
            <!-- 单选的 checkbox -->
            <el-checkbox
              :model-value="form.dataTable.includes(item.tableName)"
              :label="`${item.tableName}   ${item.remarks}`"
            />
          </el-option>
        </el-select>

        <el-text>单次抽取条数：</el-text>
        <el-select v-model="extractPerCount" placeholder="请选择单次抽取条数" class="select">
          <el-option label="100条" :value="100"></el-option>
          <el-option label="1000条" :value="1000"></el-option>
          <el-option label="5000条" :value="5000"></el-option>
          <el-option label="10000条" :value="10000"></el-option>
        </el-select>
      </div>
    </div>

    <div class="grid-table-panel">
      <div class="graph-container" v-show="fullScreen">
        <el-scrollbar height="765px">
          <ErGraph ref="pdGraphRef" :pd-tables="pdTables" :relations="erRelations" />
        </el-scrollbar>
      </div>
      <div class="tb-box" :style="{ width: fullScreen ? '50%' : '100%' }">
        <div class="nav-bar">
          <el-text size="small">Schema设计</el-text>
          <div>
            <el-button type="primary" size="small" plain round @click="addRow">添加行</el-button>
            <el-button type="danger" size="small" plain round @click="batchDelete">批量删除</el-button>
          </div>
        </div>
        <TableWithPageNoCard :table-data="tableData" row-key="key" ref="tbRef">
          <el-table-column type="selection" width="55" />
          <el-table-column label="头实体" prop="head">
            <template #default="scope">
              <div style="min-height: 23px" @mouseup="handleCellDrop('head', scope.row)">
                <div
                  style="display: flex; align-items: center; gap: 4px; justify-content: center"
                  v-if="scope.row.head && scope.row.head !== '' && scope.row.headEdit !== true"
                >
                  <el-tooltip effect="dark" :content="scope.row.head" placement="top">
                    <el-text style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{
                      scope.row.head
                    }}</el-text>
                  </el-tooltip>
                  <el-icon style="cursor: pointer" color="#409EFF" @click="markTableRow(scope.row, 'head')"
                    ><Connection
                  /></el-icon>
                  <el-icon style="cursor: pointer" color="#F56C6C" @click="deleteField(scope.row, 'head')"
                    ><DeleteFilled
                  /></el-icon>
                </div>
                <div v-else style="display: flex; align-items: center; gap: 4px; justify-content: center">
                  <el-input
                    v-if="scope.row.headEdit === true"
                    v-model="scope.row.head"
                    placeholder=""
                    @blur="updateField('head', scope.row)"
                  ></el-input>
                  <el-icon v-else style="cursor: pointer" size="large" @click="showInput('head', scope.row)"
                    ><DocumentAdd
                  /></el-icon>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="头实体类型" prop="head">
            <template #default="scope">
              <div style="min-height: 23px" @mouseup="handleCellDrop('head_type', scope.row)">
                <div
                  style="display: flex; align-items: center; gap: 4px; justify-content: center"
                  v-if="scope.row.head_type && scope.row.head_type !== '' && scope.row.head_typeEdit !== true"
                >
                  <el-tooltip effect="dark" :content="scope.row.head_type" placement="top">
                    <el-text style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{
                      scope.row.head_type
                    }}</el-text>
                  </el-tooltip>
                  <el-icon style="cursor: pointer" color="#409EFF" @click="markTableRow(scope.row, 'head_type')"
                    ><Connection
                  /></el-icon>
                  <el-icon style="cursor: pointer" color="#F56C6C" @click="deleteField(scope.row, 'head_type')"
                    ><DeleteFilled
                  /></el-icon>
                </div>
                <div v-else style="display: flex; align-items: center; gap: 4px; justify-content: center">
                  <el-tree-select
                    v-if="scope.row.head_typeEdit === true"
                    :props="treeProps"
                    :data="treeData"
                    filterable
                    @node-click="handleTypeTreeNodeClick($event, 'head_type', scope.row)"
                    check-strictly
                  />
                  <el-icon v-else style="cursor: pointer" size="large" @click="showSelect('head_type', scope.row)"
                    ><DocumentAdd
                  /></el-icon>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="关系" prop="rel">
            <template #default="scope">
              <div style="min-height: 23px" @mouseup="handleCellDrop('rel', scope.row)">
                <div
                  style="display: flex; align-items: center; gap: 4px; justify-content: center"
                  v-if="scope.row.rel && scope.row.rel !== '' && scope.row.relEdit !== true"
                >
                  <el-tooltip effect="dark" :content="scope.row.rel" placement="top">
                    <el-text style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{
                      scope.row.rel
                    }}</el-text>
                  </el-tooltip>

                  <el-icon style="cursor: pointer" color="#409EFF" @click="markTableRow(scope.row, 'rel')"
                    ><Connection
                  /></el-icon>
                  <el-icon style="cursor: pointer" color="#F56C6C" @click="deleteField(scope.row, 'rel')"
                    ><DeleteFilled
                  /></el-icon>
                </div>
                <div v-else style="display: flex; align-items: center; gap: 4px; justify-content: center">
                  <el-input
                    v-if="scope.row.relEdit === true"
                    v-model="scope.row.rel"
                    placeholder=""
                    @blur="updateField('rel', scope.row)"
                  ></el-input>
                  <el-icon v-else style="cursor: pointer" size="large" @click="showInput('rel', scope.row)"
                    ><DocumentAdd
                  /></el-icon>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="尾实体" prop="tail">
            <template #default="scope">
              <div style="min-height: 23px" @mouseup="handleCellDrop('tail', scope.row)">
                <div
                  style="display: flex; align-items: center; gap: 4px; justify-content: center"
                  v-if="scope.row.tail && scope.row.tail !== '' && scope.row.tailEdit !== true"
                >
                  <el-tooltip effect="dark" :content="scope.row.tail" placement="top">
                    <el-text style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{
                      scope.row.tail
                    }}</el-text>
                  </el-tooltip>

                  <el-icon style="cursor: pointer" color="#409EFF" @click="markTableRow(scope.row, 'tail')"
                    ><Connection
                  /></el-icon>
                  <el-icon style="cursor: pointer" color="#F56C6C" @click="deleteField(scope.row, 'tail')"
                    ><DeleteFilled
                  /></el-icon>
                </div>
                <div v-else style="display: flex; align-items: center; gap: 4px; justify-content: center">
                  <el-input
                    v-if="scope.row.tailEdit === true"
                    v-model="scope.row.tail"
                    placeholder=""
                    @blur="updateField('tail', scope.row)"
                  ></el-input>
                  <el-icon v-else style="cursor: pointer" size="large" @click="showInput('tail', scope.row)"
                    ><DocumentAdd
                  /></el-icon>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="尾实体类型" prop="tail_type">
            <template #default="scope">
              <div style="min-height: 23px" @mouseup="handleCellDrop('tail_type', scope.row)">
                <div
                  style="display: flex; align-items: center; gap: 4px; justify-content: center"
                  v-if="scope.row.tail_type && scope.row.tail_type !== '' && scope.row.tail_typeEdit !== true"
                >
                  <el-text style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{
                    scope.row.tail_type
                  }}</el-text>
                  <el-icon style="cursor: pointer" color="#409EFF" @click="markTableRow(scope.row, 'tail_type')"
                    ><Connection
                  /></el-icon>
                  <el-icon style="cursor: pointer" color="#F56C6C" @click="deleteField(scope.row, 'tail_type')"
                    ><DeleteFilled
                  /></el-icon>
                </div>
                <div v-else style="display: flex; align-items: center; gap: 4px; justify-content: center">
                  <el-tree-select
                    v-if="scope.row.tail_typeEdit === true"
                    :props="treeProps"
                    :data="treeData"
                    filterable
                    @node-click="handleTypeTreeNodeClick($event, 'tail_type', scope.row)"
                    check-strictly
                  />
                  <el-icon v-else style="cursor: pointer" size="large" @click="showSelect('tail_type', scope.row)"
                    ><DocumentAdd
                  /></el-icon>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="时间" prop="time">
            <template #default="scope">
              <div style="min-height: 23px" @mouseup="handleCellDrop('time', scope.row)">
                <div
                  style="display: flex; align-items: center; gap: 4px; justify-content: center"
                  v-if="scope.row.time && scope.row.time !== '' && scope.row.timeEdit !== true"
                >
                  <el-text style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{
                    scope.row.time
                  }}</el-text>
                  <el-icon style="cursor: pointer" color="#409EFF" @click="markTableRow(scope.row, 'time')"
                    ><Connection
                  /></el-icon>
                  <el-icon style="cursor: pointer" color="#F56C6C" @click="deleteField(scope.row, 'time')"
                    ><DeleteFilled
                  /></el-icon>
                </div>
                <div v-else style="display: flex; align-items: center; gap: 4px; justify-content: center">
                  <el-input
                    v-if="scope.row.timeEdit === true"
                    v-model="scope.row.time"
                    placeholder=""
                    @blur="updateField('time', scope.row)"
                  ></el-input>
                  <el-icon v-else style="cursor: pointer" size="large" @click="showInput('time', scope.row)"
                    ><DocumentAdd
                  /></el-icon>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150px">
            <template #default="scope">
              <el-button type="primary" size="small" @click="handleExtract(scope.$index, scope.row)" plain round
                >抽取</el-button
              >
              <el-button type="success" size="small" @click="saveSchema(scope.$index, scope.row)" plain round
                >保存</el-button
              >
            </template>
          </el-table-column>
        </TableWithPageNoCard>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import ErGraph from '@/components/graph/ErGraph.vue'
import type { SixTuple_2 } from '@/types/graph-manage'
import {
  delSchema,
  getConnections,
  getDBList,
  getStopPageNo,
  getTableStruct,
  getTBList,
  querySchema,
  saveOrUpdateSchema,
} from '@/api/data-manage/datamanage'
import type { DataConnection, PDTable, T_DataBase, T_Table } from 'datamanage'
import { DocumentAdd, DeleteFilled, Connection } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import type { TreeNode } from '@/types/ontology-manage'
import { getCoreOntologyTreeData } from '@/api/ontology-manage/ontology'
import _ from 'lodash'
import { useRouter } from 'vue-router'
import { useGraphStore } from '@/store/modules/graph-manage'
import { useDataManageStore } from '@/store/modules/data-manage'
import type { FK } from '@/types/data-manage/er'
const dataMNStore = useDataManageStore()
const fullScreen = ref(true)
const extractPerCount = ref(1000)
const router = useRouter()
const store = useGraphStore()
const dataManageStore = useDataManageStore()
const pdGraphRef = ref<{ disposeGraph: () => void }>()
// 树配置
const treeProps = {
  children: 'children',
  label: 'name',
}

const dataSouces = ref<DataConnection[]>([])
const totalDataSouce = ref(0)
const databases = ref<T_DataBase[]>([])
const tables = ref<T_Table[]>([])
const totalTables = ref(0)
const form = reactive<{
  datasource: string
  datasourceName: string
  database: string
  dataTable: string[]
}>({
  datasource: '',
  datasourceName: '',
  database: '',
  dataTable: [],
})

const checkAll = ref(false)

const handleCheckAll = (val: any) => {
  form.dataTable = []
  if (val) {
    form.dataTable = tables.value.map((_) => _.tableName)
  }
}

async function loadDataSoucePageData(page: number, page_size: number) {
  const res = await getConnections(page, page_size, '', '')
  if (res) {
    dataSouces.value = res.items
    totalDataSouce.value = res.total
  }
}

async function loadDataBaseListData() {
  if (form.datasource) {
    form.datasourceName = dataSouces.value.find((s) => s.id === Number(form.datasource))?.name ?? ''
    const res = await getDBList(Number(form.datasource))
    if (res) {
      databases.value = res
    }
  }
}
async function loadTbList(page: number, page_size: number) {
  if (form.datasource) {
    const res = await getTBList(Number(form.datasource), form.database, page, page_size)
    if (res.items) {
      tables.value = res.items
      totalTables.value = res.total
    }
  }
}
watch(
  () => form.dataTable,
  () => {
    loadErGraph()
    loadSavedSchema()
  },
  { deep: true }
)

// 校验表单
function validateForm() {
  if (form.datasource === '') {
    ElMessage.warning('请选择数据源')
    return false
  }
  if (form.database === '') {
    ElMessage.warning('请选择数据库')
    return false
  }
  if (form.dataTable.length === 0) {
    ElMessage.warning('请选择数据表')
    return false
  }
  return true
}

const pdGraphData = ref<any[]>([])
const pdTables = ref<PDTable[]>([])

const erRelations = ref<FK[]>([])
const loadErGraph = async () => {
  pdTables.value = []
  pdGraphData.value = []
  if (!validateForm()) {
    return
  }
  const connectionId = form.datasource
  const tableList = form.dataTable
  const databaseName = form.database
  const res = await getTableStruct({ connectionId, tableList, databaseName })

  if (res && res.length > 0) {
    res.forEach((item) => {
      // 构建表视图
      const table: PDTable = {
        table: item.table,
        columns: item.columnInfoList.map((c) => ({
          name: c.columnName,
          type: `${c.columnType}(${c.columnSize})`,
          isPk: c.primaryKey,
          isFk: c.foreignKey,
        })),
      }
      // 构建关系
      item.columnInfoList.forEach((col) => {
        if (col.foreignKey) {
          const edge: FK = {
            fromTable: item.table,
            toTable: col.pkTableName,
            fromField: col.columnName,
            toField: col.pkColumnName,
          }
          erRelations.value.push(edge)
        }
      })
      pdTables.value.push(table)

      // 构建Pd图
      const node = {
        id: item.table,
        shape: 'er-rect',
        label: item.table,
        width: 150,
        height: 24,
        ports: item.columnInfoList.map((c) => {
          return {
            id: `${item.table}-${c.columnName}`,
            group: 'list',
            attrs: {
              portNameLabel: {
                text: c.columnName,
              },
              portTypeLabel: {
                text: `${c.columnType}(${c.columnSize})`,
              },
            },
          }
        }),
      }

      pdGraphData.value.push(node)
      // 如果存在外键，构建关系
      item.columnInfoList.forEach((col) => {
        if (col.foreignKey) {
          const edge = {
            id: `${item.table}-${col.columnName}`,
            shape: 'edge',
            source: {
              cell: item.table,
              port: `${item.table}-${col.columnName}`,
            },
            target: {
              cell: col.pkTableName,
              port: `${col.pkTableName}-${col.pkColumnName}`,
            },
            attrs: {
              line: {
                stroke: '#A2B1C3',
                strokeWidth: 2,
              },
            },
            zIndex: 0,
          }
          pdGraphData.value.push(edge)
        }
      })
    })
  }
}
const tableData = ref<SixTuple_2[]>([])
// 添加一行
const addRow = () => {
  const newRow = {
    key: String(tableData.value.length + 1),
    head: '',
    head_type: '',
    head_tb: '',
    head_db: '',
    head_ds: 0,
    rel: '',
    tail: '',
    tail_type: '',
    tail_tb: '',
    tail_db: '',
    tail_ds: 0,
    time: '',
  }
  tableData.value.push(newRow)
}
const tbRef = ref<{ clearSelection: () => void; getSelectionRows: () => Array<{ key: string }> }>()
//批量删除
const batchDelete = async () => {
  const ids = tbRef.value?.getSelectionRows().map((item) => Number(item.key))
  if (ids) {
    const res = await delSchema(ids)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      loadSavedSchema()
    }
  }
}
const stopPageNo = ref(1)
// 抽取
const handleExtract = async (index: number, row: SixTuple_2) => {
  if (!form.datasource) {
    ElMessage.warning('请选择数据源')
    return
  }
  if (!form.database) {
    ElMessage.warning('请选择数据库')
    return
  }
  if (form.dataTable.length <= 0) {
    ElMessage.warning('请选择数据表')
    return
  }
  const pageNo = await getStopPageNo({
    dataSource: form.datasource,
    dataBase: form.database,
    tableName: form.dataTable.join(','),
  })
  stopPageNo.value = pageNo + 1
  const data = {
    connectionId: Number(form.datasource),
    pageNo: stopPageNo.value,
    pageSize: extractPerCount.value,
    databaseName: form.database,
    mappingRuleList: [
      {
        item: row.head,
        itemDesc: '头实体',
        mapping: 'name',
        buildValue: row.head,
        tableName: row.head_tb ? row.head_tb : '',
      },
      {
        item: row.tail,
        itemDesc: '尾实体',
        mapping: 'name',
        buildValue: row.tail,
        tableName: row.tail_tb ? row.tail_tb : '',
      },
      {
        item: row.head_type ? row.head_type : '',
        itemDesc: '头实体类型',
        mapping: 'type',
        buildValue: row.head_type ? row.head_type : '',
        tableName: row.head_type_tb ? row.head_type_tb : '',
      },
      {
        item: row.tail_type ? row.tail_type : '',
        itemDesc: '尾实体类型',
        mapping: 'type',
        buildValue: row.tail_type ? row.tail_type : '',
        tableName: row.tail_type_tb ? row.tail_type_tb : '',
      },
      {
        item: row.rel,
        itemDesc: '关系',
        mapping: '',
        buildValue: row.rel,
        tableName: row.rel_tb ? row.rel_tb : '',
      },
      {
        item: row.time ? row.time : '',
        itemDesc: '时间',
        mapping: '',
        buildValue: row.time ? row.time : '',
        tableName: row.time_tb ? row.time_tb : '',
      },
    ],
  }
  // 清空TaskId
  dataManageStore.saveExtractingTaskId('')
  store.saveExtracteParam(data, stopPageNo.value, form.datasource, form.database, form.dataTable)
  router.push({
    name: 'FileExtractResult',
  })
}

// 保存Schema
const saveSchema = async (index: number, row: SixTuple_2) => {
  // 这里可以添加保存逻辑
  console.log('保存Schema行:', index, row)
  const data = {
    connectionId: Number(form.datasource),
    databaseName: form.database,
    id: Number(row.key),
    mappingRuleList: [
      {
        item: row.head,
        itemDesc: '头实体',
        mapping: 'name',
        buildValue: row.head,
        tableName: row.head_tb ? row.head_tb : '',
      },
      {
        item: row.tail,
        itemDesc: '尾实体',
        mapping: 'name',
        buildValue: row.tail,
        tableName: row.tail_tb ? row.tail_tb : '',
      },
      {
        item: row.head_type ? row.head_type : '',
        itemDesc: '头实体类型',
        mapping: 'type',
        buildValue: row.head_type ? row.head_type : '',
        tableName: row.head_type_tb ? row.head_type_tb : '',
      },
      {
        item: row.tail_type ? row.tail_type : '',
        itemDesc: '尾实体类型',
        mapping: 'type',
        buildValue: row.tail_type ? row.tail_type : '',
        tableName: row.tail_type_tb ? row.tail_type_tb : '',
      },
      {
        item: row.rel,
        itemDesc: '关系',
        mapping: '',
        buildValue: row.rel,
        tableName: row.rel_tb ? row.rel_tb : '',
      },
      {
        item: row.time ? row.time : '',
        itemDesc: '时间',
        mapping: '',
        buildValue: row.time ? row.time : '',
        tableName: row.time_tb ? row.time_tb : '',
      },
    ],
  }
  await saveOrUpdateSchema(data)
  ElMessage.success('Schema已保存')
}
const activeTable = ref('')
const activeColumn = ref('')
// 标记表格行
const markTableRow = (row: SixTuple_2, field: string) => {
  // 这里可以添加标记逻辑
  console.log('标记行:', row)
  switch (field) {
    case 'head':
      activeTable.value = String(row.head_tb)
      activeColumn.value = String(row.head)
      break
    case 'head_type':
      activeTable.value = String(row.head_type_tb)
      activeColumn.value = String(row.head_type)
      break
    case 'rel':
      activeTable.value = String(row.rel_tb)
      activeColumn.value = String(row.rel)
      break
    case 'tail':
      activeTable.value = String(row.tail_tb)
      activeColumn.value = String(row.tail)
      break
    case 'tail_type':
      activeTable.value = String(row.tail_type_tb)
      activeColumn.value = String(row.tail_type)
      break
    case 'time':
      activeTable.value = String(row.time_tb)
      activeColumn.value = String(row.time)
      break
  }
  // 标记高亮
  dataMNStore.setMarkTB(activeTable.value, activeColumn.value)
  ElMessage.success(`已标记表格行: ${row.key}`)
}
// 删除字段
const deleteField = (row: SixTuple_2, field: string) => {
  // 这里可以添加删除逻辑
  console.log('删除字段:', row)
  ElMessage.success(`已删除字段: ${field} from row: ${row.key}`)
  const index = tableData.value.findIndex((r) => r.key === row.key)
  if (index !== -1) {
    delete tableData.value[index][field as keyof SixTuple_2]
  }
}

const showInput = (field: string, row: SixTuple_2) => {
  // 这里可以添加显示输入框的逻辑
  console.log('显示输入框:', field)
  const targetRow = tableData.value.find((r) => r.key === row.key) // 找到目标行
  if (targetRow) {
    targetRow[`${field}Edit`] = true // 显示输入框
  }
}
const updateField = (field: string, row: SixTuple_2) => {
  const targetRow = tableData.value.find((r) => r.key === row.key) // 找到目标行
  if (targetRow) {
    targetRow[`${field}Edit`] = false // 隐藏输入框
  }
}

const handleTypeTreeNodeClick = (node: TreeNode, field: string, row: SixTuple_2) => {
  console.log('点击树节点:', node)
  const targetRow = tableData.value.find((r) => r.key === row.key) // 找到目标行
  if (targetRow) {
    targetRow[field] = node.name // 更新字段值
    targetRow[`${field}Edit`] = false // 隐藏输入框
    console.log(targetRow)
  }
}
/**
 * 显示下拉框
 *
 * @param field 需要显示下拉框的字段名
 * @param row 当前行的数据
 */
const showSelect = (field: string, row: SixTuple_2) => {
  // 这里可以添加显示下拉框的逻辑
  console.log('显示下拉框:', field)
  const targetRow = tableData.value.find((r) => r.key === row.key) // 找到目标行
  if (targetRow) {
    targetRow[`${field}Edit`] = true // 显示输入框
  }
}
// 拖拽处理函数
function handleCellDrop(cType: string, row: SixTuple_2) {
  const data = dataMNStore.draggData
  if (data) {
    const { table, field, type } = data
    switch (cType) {
      case 'head':
        row.head = field
        row.head_tb = table
        row.head_ds = Number(form.datasource)
        row.head_db = form.database
        break
      case 'head_type':
        row.head_type = field
        row.head_type_tb = table
        row.head_type_ds = Number(form.datasource)
        row.head_type_db = form.database
        break
      case 'rel':
        row.rel = field
        row.rel_tb = table
        row.rel_ds = Number(form.datasource)
        row.rel_db = form.database
        break
      case 'tail':
        row.tail = field
        row.tail_tb = table
        row.tail_ds = Number(form.datasource)
        row.tail_db = form.database
        break
      case 'tail_type':
        row.tail_type = field
        row.tail_type_tb = table
        row.tail_type_ds = Number(form.datasource)
        row.tail_type_db = form.database
        break
      case 'time':
        row.time = field
        row.time_tb = table
        row.time_ds = Number(form.datasource)
        row.time_db = form.database
        break
    }
    // 清空拖拽数据
    dataMNStore.setDataTransfer(null)
    // 更新表格数据
    const index = tableData.value.findIndex((r) => r.key === row.key)
    if (index !== -1) {
      tableData.value[index] = row
    } else {
      tableData.value.push(row)
    }
  }
}

// 删除行
// const handleDelete = (index: number, row: SixTuple_2) => {
//   tableData.value.splice(index, 1)
// }
// 树数据
const treeData = ref<TreeNode[]>([])
async function loadTreeData() {
  const res = await getCoreOntologyTreeData()
  if (res) {
    const { data, result } = res
    if (result) {
      treeData.value = [data]
    }
  }
}
const loadSavedSchema = async () => {
  tableData.value = []
  if (!form.dataTable.length) {
    return
  }
  const res = await querySchema({
    connectionId: Number(form.datasource),
    databaseName: form.database,
    tableName: form.dataTable.join(','),
  })
  console.log(res)
  if (res.code === 200) {
    if (res.data && res.data.length > 0) {
      res.data.forEach((item, index) => {
        const tbJson = item.dataSchema
        const dataSchema = JSON.parse(tbJson)
        const tbRow: SixTuple_2 = {
          key: String(item.id),
          head: '',
          head_type: '',
          head_tb: '',
          head_db: '',
          head_ds: 0,
          rel: '',
          tail: '',
          tail_type: '',
          tail_tb: '',
          tail_db: '',
          tail_ds: 0,
          time: '',
        }
        if (dataSchema && Array.isArray(dataSchema) && dataSchema.length > 0) {
          dataSchema.forEach(
            (schema: { buildValue: string; item: string; itemDesc: string; mapping: string; tableName: string }) => {
              switch (schema.itemDesc) {
                case '头实体':
                  tbRow.head = schema.item
                  tbRow.head_tb = schema.tableName
                  tbRow.head_ds = Number(form.datasource)
                  tbRow.head_db = form.database
                  break
                case '头实体类型':
                  tbRow.head_type = schema.item
                  tbRow.head_type_tb = schema.tableName
                  tbRow.head_type_ds = Number(form.datasource)
                  tbRow.head_type_db = form.database
                  break
                case '关系':
                  tbRow.rel = schema.item
                  tbRow.rel_tb = schema.tableName
                  tbRow.rel_ds = Number(form.datasource)
                  tbRow.rel_db = form.database
                  break
                case '尾实体':
                  tbRow.tail = schema.item
                  tbRow.tail_tb = schema.tableName
                  tbRow.tail_ds = Number(form.datasource)
                  tbRow.tail_db = form.database
                  break
                case '尾实体类型':
                  tbRow.tail_type = schema.item
                  tbRow.tail_type_tb = schema.tableName
                  tbRow.tail_type_ds = Number(form.datasource)
                  tbRow.tail_type_db = form.database
                  break
                case '时间':
                  tbRow.time = schema.item
                  tbRow.time_tb = schema.tableName
                  tbRow.time_ds = Number(form.datasource)
                  tbRow.time_db = form.database
                  break
              }
            }
          )
          tableData.value.push(tbRow)
        } else {
          tableData.value = []
        }
      })
    } else {
      tableData.value = []
    }
  }
}
onMounted(() => {
  loadDataSoucePageData(1, 100)
  loadTreeData()
})
</script>
<style lang="scss" scoped>
.container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;

  .tabcontent-import-button {
    display: flex;
  }
  .tabcontent-topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;

    .segment-item-box {
      display: flex;
      align-items: center;
    }
    .nav-bar-left {
      gap: 10px;
      display: flex;
      align-items: center;
      width: 100%;
      .select {
        width: 200px;
      }
    }
  }

  .summary-bar {
    display: flex;
    padding: 10px 0;
  }
  .grid-table-panel {
    display: flex;
    gap: 10px;
    width: 100%;
    .graph-container {
      background-color: var(--menu-bg-color);
      overflow: auto;
      width: 50%;
    }
    .tb-box {
      height: auto;
      .nav-bar {
        display: flex;
        justify-content: space-between;
        background-color: var(--menu-bg-color);
        padding: 5px;
      }
    }
  }
}
</style>
