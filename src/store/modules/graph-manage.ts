import {
  getBlendVersion,
  getCompletionByPage,
  getCompletionCacheByPage,
  getEvaluationByPage,
  getEvaluationCacheByPage,
  getMergeCacheByPage,
} from '@/api/graph-manage/graphmanage'
import type {
  EvaluationResult,
  MergeCache,
  RelationError,
  RelationErrorOfAlgorithm,
  SixGraphTuple,
  SixTuple_1,
} from '@/types/graph-manage'
import type { TextStructData } from 'datamanage'
import { defineStore } from 'pinia'
interface ExtractDataSource {
  sourceType: 'db' | 'file' | 'text'

  fileName?: string
  db?: {
    datasource: string | number
    database: string
    datatable: string
  }
}
interface State {
  demoMode: boolean
  demoModeText: string
  textExtractData: TextStructData[] | null
  textExtractDataDemoMode: TextStructData[] | null
  graphType: boolean
  mergeCacheTable: MergeCache[] /** 合并缓存 */
  mergeCacheCount: number
  completionCacheTable: SixGraphTuple[] /** 补全缓存 */
  completionCacheCount: number
  evaluationCacheTable: SixGraphTuple[] /** 质检缓存 */
  evaluationCacheCount: number
  editingSixTuple: RelationErrorOfAlgorithm | RelationError | null
  relatedSixTuple: SixTuple_1[]
  modifiedTable: EvaluationResult[]
  versionId: string
  extractParam: any
  stopPageNo: number
  dataSource: string
  dataBase: string
  tables: string[]
  extractsource?: ExtractDataSource
  childrenTaskIds: string[]
}
export const useGraphStore = defineStore('graph-manage', {
  state: (): State => {
    return {
      demoMode: false,
      demoModeText: '演示模式',
      textExtractData: null,
      textExtractDataDemoMode: null,
      graphType: true,
      mergeCacheTable: [],
      mergeCacheCount: 0,
      completionCacheTable: [],
      completionCacheCount: 0,
      evaluationCacheTable: [],
      evaluationCacheCount: 0,
      relatedSixTuple: [],
      editingSixTuple: null,
      modifiedTable: [],
      versionId: '',
      extractParam: null,
      stopPageNo: 1,
      dataSource: '',
      dataBase: '',
      tables: [],
      childrenTaskIds: [],
    }
  },
  getters: {
    getDemoModeLabel: (state) => (state.demoMode ? '翻译文本' : '原始文本'),
  },
  actions: {
    switchGraphType() {
      this.graphType = !this.graphType
    },
    switchDemoMode() {
      this.demoMode = !this.demoMode
    },
    setTextExtractData(data: TextStructData[]) {
      this.textExtractData = data
    },
    setTextExtractDataDemoMode(data: TextStructData[]) {
      this.textExtractDataDemoMode = data
    },
    // 获取合并缓存数据
    async loadMergeCacheData(page: number, page_size: number) {
      let resCache
      if (this.versionId) {
        resCache = await getBlendVersion(page, page_size, this.versionId)
      } else {
        resCache = await getMergeCacheByPage(page, page_size)
      }
      if (resCache.result) {
        this.mergeCacheTable = resCache.data
        this.mergeCacheCount = resCache.count
      }
    },
    // 获取补全缓存数据
    async loadCompletionCacheData(page: number, page_size: number) {
      let resCache
      if (this.versionId) {
        resCache = await getCompletionByPage(page, page_size, this.versionId)
      } else {
        resCache = await getCompletionCacheByPage(page, page_size)
      }
      if (resCache.result) {
        this.completionCacheTable = resCache.data
        this.completionCacheCount = resCache.count
      }
    },
    // 获取质检缓存数据
    async loadEvaluationCacheData(page: number, page_size: number) {
      let resCache
      if (this.versionId) {
        resCache = await getEvaluationByPage(page, page_size, this.versionId)
      } else {
        resCache = await getEvaluationCacheByPage(page, page_size)
      }

      if (resCache.result) {
        this.evaluationCacheTable = resCache.data
        this.evaluationCacheCount = resCache.count
      }
    },
    // 保存质量检查临近节点
    saveRelatedSixtuple(data: SixTuple_1[]) {
      this.relatedSixTuple = data
    },
    // 保存正在编辑的质检六元组
    saveEditingSixTuple(data: RelationError | RelationErrorOfAlgorithm) {
      this.editingSixTuple = data
    },
    //保存正在修改的数据
    saveModifyTable(data: EvaluationResult) {
      const { head, rel, tail } = data
      const index = this.modifiedTable?.findIndex((r) => r.head === head && r.rel === rel && r.tail === tail)
      if (index > -1) {
        this.modifiedTable?.splice(index, 1, data)
      } else {
        this.modifiedTable?.push(data)
      }
    },
    // 修改已保存的数据
    updateModifyTable(data: EvaluationResult[]) {
      this.modifiedTable = data
    },
    // 版本号
    saveVersionId(id: string) {
      this.versionId = id
    },
    // 保存抽取参数
    saveExtracteParam(data: any, stopPageNo: number, dataSource: string, dataBase: string, tables: string[]) {
      this.extractParam = data
      this.stopPageNo = stopPageNo
      this.dataSource = dataSource
      this.dataBase = dataBase
      this.tables = tables
    },
    // 保存抽取数据来源
    saveExtractsource(source: ExtractDataSource) {
      this.extractsource = source
    },
    // 保存子任务Ids
    saveChildrenTaskIds(ids: string[]) {
      this.childrenTaskIds = ids
    },
  },
  persist: {
    storage: localStorage,
    pick: ['demoMode', 'graphType'],
  },
})
