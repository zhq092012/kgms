import { type IDataSet, type IDataSouce } from './../../types/data-manage/index.d'
import { getAllDataSourceType, getDataSetList, getDataSouceList } from '@/api/data-manage'
import { importSixtuplesByCondition } from '@/api/data-manage/datamanage'
import type { SixTuple, TaskResult } from '@/types/graph-manage'
import { defineStore } from 'pinia'
export enum CurrentState {
  '进行中' = '进行中',
  '失败' = '失败',
  '已完成' = '已完成',
}
interface State {
  dataSourceTypes: string[]
  dataSouces: IDataSouce[]
  page: number
  page_size: number
  total: number
  // 数据集
  dataSet: {
    tableData: IDataSet[] | null
    page: number
    page_size: number
    total: number
    total_pages: number
  }
  extractSixtuple: SixTuple[]
  taskResult: TaskResult | null
  textId: string
  taskId: string
  currentTab: string
  draggData: {
    table: string
    field: string
    type: string
  } | null
  markedTable: string | null
  markedColumn: string | null
}
export const useDataManageStore = defineStore('data-manage', {
  state: (): State => {
    return {
      dataSourceTypes: [],
      dataSouces: [],
      page: 1,
      page_size: 15,
      total: 0,
      dataSet: {
        tableData: null,
        page: 1,
        page_size: 10,
        total: 0,
        total_pages: 0,
      },
      extractSixtuple: [],
      taskResult: null,
      textId: '',
      taskId: '',
      currentTab: 'datasouce',
      draggData: {
        table: '',
        field: '',
        type: '',
      },
      markedTable: null,
      markedColumn: null,
    }
  },
  actions: {
    setDataTransfer(draggData: { table: string; field: string; type: string } | null) {
      this.draggData = draggData
    },
    setMarkTB(tb: string | null, col: string | null) {
      this.markedTable = tb
      this.markedColumn = col
    },
    async getDataSouceType() {
      const _dataSouceType = await getAllDataSourceType()
      if (_dataSouceType) {
        this.dataSourceTypes = _dataSouceType.data
      }
    },
    async getDataSources(soucetypes: string[]) {
      const _dataTables = await getDataSouceList({ db_type: soucetypes, name: '' }, this.page, this.page_size)
      if (_dataTables) {
        this.dataSouces = _dataTables.data
      }
    },
    // 获取数据集
    async getDataSetList(state: CurrentState) {
      const dataset = await getDataSetList({ page: this.dataSet.page, page_size: this.dataSet.page_size, state: state })
      if (dataset) {
        this.dataSet.tableData = dataset.data
        this.dataSet.total = dataset.total
      }
    },
    // 保存已抽取数据
    saveExtractSixtuple(data: SixTuple[]) {
      this.extractSixtuple = data
    },
    // 保存Task抽取结果
    saveTaskExtractResult(taskResult: TaskResult) {
      this.taskResult = taskResult
    },
    // 保存文本Id
    saveExtractedTextId(id: string) {
      this.textId = id
    },
    // 保存正在抽取的任务Id
    saveExtractingTaskId(taskId: string) {
      this.taskId = taskId
    },
    // 导入数据
    async importSixtuple(data: {
      connectionId: string
      tableList: string[]
      databaseName: string
      pageNo: number
      pageSize: number
      mapping: string
    }) {
      const res = await importSixtuplesByCondition({
        pageNo: data.pageNo,
        pageSize: data.pageSize,
        connectionId: data.connectionId,
        tableList: data.tableList,
        databaseName: data.databaseName,
        mappingConfig: JSON.parse(data.mapping),
      })
      return res
    },
    setCurrentTab(tabName: string) {
      this.currentTab = tabName
    },
  },
  persist: {
    storage: localStorage,
    pick: ['dataSourceTypes', 'dataSet', 'currentTab'],
  },
})
