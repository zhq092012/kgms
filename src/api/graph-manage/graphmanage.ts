import type {
  EntitySimilarity,
  TGraphData,
  SixGraphCountInfo,
  SixGraphTuple,
  SixTuple,
  SixTuple_1,
  ConflictSixTuple,
  MergeCache,
  VersionData,
  CompleteCache,
  RelationError,
  RelationErrorOfAlgorithm,
  EvaluationResult,
  CoreKG,
  Paython_Document_ExtractResult,
  Prompts,
  Schemas,
  ExtractTask,
  Paython_Text_ExtractResult,
  TaskResult,
  CoreGraphSearchResult,
} from '@/types/graph-manage'
import type { AxiosResponsePython, AxiosResponseType, AxiosResponseType2 } from '@/types/http'
import { downloadFile, requestJavaAPI, requestPythonAPI, requestQCAPI, requestZJAPI } from '@/utils/http/request'
import { requestPythonAPINoLoading } from '@/utils/http/requestNoLoading'

import type { HalfStructData, TextStructData } from 'datamanage'
/**
 * 获取融合图谱
 * @param page
 * @param limit
 * @param containMergeStatus 是否包含已融合图谱 0 不包含 1 包含
 * @returns
 */
export const getAllCandidateKg = (page: number, limit: number, containMergeStatus: number = 0) => {
  const url = `/api/candidateKg/getAllCandidateKg?page=${page}&limit=${limit}&containMergeStatus=${containMergeStatus}`
  return requestJavaAPI.post<AxiosResponseType2<TGraphData[]>>(url)
}
/**
 * 获取原始图谱
 * @param page
 * @param limit
 * @returns
 */
export const getAllOldCandidateKg = (page: number, limit: number) => {
  const url = `/api/candidateKg/getAllOldCandidateKg?page=${page}&limit=${limit}`
  return requestJavaAPI.post<AxiosResponseType2<TGraphData[]>>(url)
}
/**
 * 获取候选图谱六元组（不分页）
 * @param id
 * @returns
 */
export const getGraphSixTuplesNotPage = (id: number, size: number = 0) => {
  const url = `/api/triples/getTriplesFromSameKgNotByPage?id=${id}&size=${size}`
  return requestJavaAPI.post<AxiosResponseType2<SixGraphTuple[]>>(url)
}
/**
 * 获取图谱统计信息
 * @param id
 * @returns
 */
export const getKGCountInfo = (id: number) => {
  const url = `/api/candidateKg/info`
  return requestJavaAPI.post<AxiosResponseType2<SixGraphCountInfo>>(url, { id })
}
/**
 * 获取候选图谱六元组
 * @param id
 * @returns
 */
export const getGraphSixTuples = (id: number, page: number, limit: number) => {
  const url = `/api/triples/getTriplesFromSameKg?page=${page}&limit=${limit}&id=${id}`
  return requestJavaAPI.post<AxiosResponseType2<SixGraphTuple[]>>(url)
}
/**
 * 删除图谱
 * @param id
 * @returns
 */
export const deleteKg = (id: number) => {
  const url = `/api/candidateKg/deleteKg`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, { id })
}
export const deleteKgBatch = (ids: number[]) => {
  const url = `/api/candidateKg/batchDeleteKg`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, ids)
}
/**
 * 半结构化数据抽取
 * @param data
 * @returns
 */
export const extractHalfStructData = (data: { tableData: HalfStructData[]; translate: string }) => {
  const url = `/api/semistructure/converttotriples`
  return requestJavaAPI.post<SixGraphTuple[]>(url, data)
}
/**
 * 导出半结构化数据抽取结果
 * @param data
 * @returns
 */
export const exportHalfStructExtractData = (data: { data: SixGraphTuple[]; ids: number[] }) => {
  const url = `/api/candidate/savesemidataExtraction`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 获取文本数据列表
 * @param page
 * @param limit
 * @returns
 */
export const getAllTextDataByPage = (page: number, limit: number) => {
  const url = `/api/unstructure/getAllTrueTextByPage?page=${page}&limit=${limit}`
  return requestJavaAPI.post<AxiosResponseType2<TextStructData[]>>(url)
}

/**
 * 获取文本数据列表(演示模式)
 * @param page
 * @param limit
 * @returns
 */
export const getAllTextDataYsModelByPage = (page: number, limit: number) => {
  const url = `/api/unstructure/getAllTextByPage?page=${page}&limit=${limit}`
  return requestJavaAPI.post<AxiosResponseType2<TextStructData[]>>(url)
}
/**
 * 文本抽取六元组
 * @param data
 * @returns
 */
export const getSixTupleDataByTextExtract = (data: { data: string }) => {
  const url = `/pythonApi/triple_extraction_demo`
  return requestPythonAPI.post<{ data: { tuples: SixTuple_1[]; _id: string }; status: number }>(url, data)
}
/**
 * 文档抽取
 * @param data
 */
export const extractDocument = (data: { file_id: number; template_id: string }) => {
  const url = `/pythonApi/extract/by_file_id/async`
  return requestPythonAPI.post<Paython_Document_ExtractResult>(url, data)
}
/**
 * 多文档抽取
 */
export const extractMuiltiDocument = (data: {
  textIdList?: string[] | number[]
  fileIdList?: number[]
  templateId: string
  taskType: string
  tableName?: string
}) => {
  const url = `/api/document-processing/batch`
  return requestJavaAPI.post<{
    batchInstanceId: string
    totalDocuments: number
    message: string
  }>(url, data)
}
/**
 * 获取多文档抽取结果
 */
export const getMuiltiExtractResult = (batchInstanceId: string) => {
  const url = `/api/document-processing/batch/${batchInstanceId}/status`
  return requestJavaAPI.get<{
    batchInstanceId: string
    totalDocuments: number
    activeDocuments: any[]
    progress: number
    processedDocuments: number
    status: string
  }>(url)
}
/**
 * 文件抽取
 * @param data
 * @returns
 */
export const extractText = (data: { text: string; template_id: string; text_id: number; table_name: string }) => {
  const url = `/pythonApi/extract/text`
  return requestPythonAPI.post<Paython_Text_ExtractResult>(url, data)
}
/**
 * 导出文本抽取结果
 * @param data
 * @returns
 */
export const exportTextStructExtractData = (data: { data: SixTuple_1[]; ids: string[] }) => {
  const url = `/api/candidate/saveExtraction`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 保存导出实体
 * @param data
 * @returns
 */
export const exportUnstructuredTextExtraction = (data: {
  data: SixTuple_1[]
  ids: string[]
  nodes: TaskResult['nodes']
}) => {
  const url = `/api/candidate/saveUnstructuredTextExtraction`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 获取候选六元组
 * @param page
 * @param limit
 */
export const getAllCadinateTuples = (page: number, limit: number) => {
  const url = `/api/triples/getAllCandidateTriples?page=${page}&limit=${limit}`
  return requestJavaAPI.post<AxiosResponseType2<SixGraphTuple[]>>(url)
}
/**
 * 获实体库
 * @param page
 * @param limit
 */
export const getAllEntities = (page: number, limit: number) => {
  const url = `/api/entity/getAllEntity?page=${page}&limit=${limit}`
  return requestJavaAPI.post<AxiosResponseType2<{ id: number; name: string; category: string }[]>>(url)
}
/**
 * 获关系库
 * @param page
 * @param limit
 */
export const getAllRelations = (page: number, limit: number) => {
  const url = `/api/relation/getAllRelation?page=${page}&limit=${limit}`
  return requestJavaAPI.post<AxiosResponseType2<{ id: number; name: string }[]>>(url)
}
/**
 * 获六元组库
 * @param page
 * @param limit
 */
export const getAllSixTuples = (page: number, limit: number) => {
  const url = `/api/triples/getAllTriplesByPage?page=${page}&limit=${limit}`
  return requestJavaAPI.post<AxiosResponseType2<SixGraphTuple[]>>(url)
}
/**
 * 根据条件查询六元组
 * @returns
 */
export const getSixtuplesByCondition = (
  page: number,
  limit: number,
  source: string | null,
  startTime: number | null,
  endTime: number | null
) => {
  let url = `/api/triples/getAllCandidateTriplesConditionally?page=${page}&limit=${limit}&source=${source}`
  if (startTime && endTime) {
    url += `&startTime=${startTime}&endTime=${endTime}`
  }
  return requestJavaAPI.post<AxiosResponseType2<SixGraphTuple[]>>(url)
}
/**
 * 更新六元组库
 * @param page
 * @param limit
 */
export const updateSixTuple = (data: { newTriple: SixTuple }) => {
  const url = `/api/candidateKg/update`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 获六元组库
 * @param page
 * @param limit
 */
export const deleteSixTuple = (data: { id: number }) => {
  const url = `/api/candidateKg/delete`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 创建图谱
 * @param data
 * @returns
 */
export const createNewGraph = (data: { comment: string; name: string; source: string }) => {
  const url = `/api/candidateKg/new`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 创建图谱
 * @param data
 * @returns
 */
export const insertNewGraphTuples = (data: {
  triples: Partial<SixGraphTuple>[]
  id: number
  ontologys: string[]
  dataSetDto?: { dataSource: string; dataBase: string; tableName: string; currentPage: number }
}) => {
  const url = `/api/triples/insertTriples`
  return requestJavaAPI.post<AxiosResponseType2<{ graphId: number; ontologyId: number; ontologyName: string }>>(
    url,
    data
  )
}
/**
 * 获取上次更新时间
 * @returns
 */
export const getLatestUpdateTime = () => {
  const url = `/api/getLatestUpdateTime`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url)
}
/**
 * 获取上次更新记录
 * @returns
 */
export const getLatestUpdateRecords = () => {
  const url = `/api/getLatestUpdateRecords`
  return requestJavaAPI.post<AxiosResponseType2<unknown[]>>(url)
}
/**
 * 获取上次程序状态
 * @returns
 */
export const getLatestProgrammeStatus = () => {
  const url = `/api/getLatestProgrammeStatus`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url)
}
/**
 * 启动任务
 * @param time
 * @returns
 */
export const startTask = (time: number) => {
  const url = `/api/startTask?interval=${time}`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url)
}

/**
 * 手动更新
 * @param time
 * @returns
 */
export const manualUpdate = () => {
  const url = `/api/manualUpdate`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url)
}
/**
 * 停止任务
 * @param time
 * @returns
 */
export const stopTask = () => {
  const url = `/api/stopTask`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url)
}
/**
 * 计算相似度
 * @param data
 * @returns
 */
export const calculateSimilarity = (data: {
  algorithm: string
  firstEntity: SixGraphTuple[]
  secondEntity: SixGraphTuple[]
  threshold: number
}) => {
  const url = `/pythonApi/calculateEntitySimilarity`
  return requestPythonAPI.post<AxiosResponsePython<EntitySimilarity[]>>(url, data)
}
/**
 * 计算相似度(核心图谱)
 * @param data
 * @returns
 */
export const calculateSimilarityCoreKg = (data: {
  algorithm: string
  secondEntity: SixGraphTuple[]
  threshold: number
}) => {
  const url = `/pythonApi/calculateEntitySimilarityFromCoreKg`
  return requestPythonAPI.post<AxiosResponsePython<EntitySimilarity[]>>(url, data)
}
/**
 * 置信度检测
 * @param data
 * @returns
 */
export const calculateConflictKG = (data: { data: SixGraphTuple[] }) => {
  const url = `/pythonApi/triple_classification`
  return requestPythonAPI.post<AxiosResponsePython<ConflictSixTuple[]>>(url, data)
}

/**
 * 候选图谱融合
 * @param data
 * @returns
 */
export const blendKG = (data: {
  alignmentEntities: EntitySimilarity[]
  fromKg: SixGraphTuple[]
  newKgComment: string
  newKgName: string
  oldKgId: number
  selectedId: number[]
  strategy: string
  targetKg: SixGraphTuple[]
}) => {
  const url = `/api/triples/mergeKg`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}

/**
 * 核心图谱融合
 * @param data
 * @returns
 */
export const blendKGCore = (data: {
  kg: ConflictSixTuple[]
  mergeTable: SixGraphTuple[]
  oldKgId: number[]
  strategy: string
}) => {
  const url = `/api/triples/mergeKg`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 获取融合中数据
 * @param page
 * @param limit
 * @returns
 */
export const getMergeCacheByPage = (page: number, limit: number) => {
  const url = `/api/triples/getMergeCacheByPage?page=${page}&limit=${limit}`
  return requestJavaAPI.post<AxiosResponseType2<MergeCache[]>>(url)
}
/**
 * 获取对齐中数据
 * @param page
 * @param limit
 * @returns
 */
export const getCompletionCacheByPage = (page: number, limit: number) => {
  const url = `/api/triples/getCompletionCacheByPage?page=${page}&limit=${limit}`
  return requestJavaAPI.post<AxiosResponseType2<CompleteCache[]>>(url)
}
/**
 * 获取质检中数据
 * @param page
 * @param limit
 * @returns
 */
export const getEvaluationCacheByPage = (page: number, limit: number) => {
  const url = `/api/triples/getEvaluationCacheByPage?page=${page}&limit=${limit}`
  return requestJavaAPI.post<AxiosResponseType2<SixGraphTuple[]>>(url)
}
/**
 * 获取融合中数据
 * @param page
 * @param limit
 * @returns
 */
export const getBlendVersion = (page: number, limit: number, versionId: string) => {
  const url = `/api/version/getMergeByPage?page=${page}&limit=${limit}&versionId=${versionId}`
  return requestJavaAPI.post<AxiosResponseType2<MergeCache[]>>(url)
}
/**
 * 获取对齐中数据
 * @param page
 * @param limit
 * @returns
 */
export const getCompletionByPage = (page: number, limit: number, versionId: string) => {
  const url = `/api/version/getCompletionByPage?page=${page}&limit=${limit}&versionId=${versionId}`
  return requestJavaAPI.post<AxiosResponseType2<SixGraphTuple[]>>(url)
}
/**
 * 获取质检中数据
 * @param page
 * @param limit
 * @returns
 */
export const getEvaluationByPage = (page: number, limit: number, versionId: string) => {
  const url = `/api/version/getEvaluationByPage?page=${page}&limit=${limit}&versionId=${versionId}`
  return requestJavaAPI.post<AxiosResponseType2<SixGraphTuple[]>>(url)
}
/**
 * 删除缓存
 * @returns
 */
export const deleteAllCache = () => {
  const url = `/api/version/deleteAllCache`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url)
}
/**
 * 添加缓存
 * @param data
 * @returns
 */
export const addNewCache = (data: { mergeNumber: number; completionNumber: number; evaluationNumber: number }) => {
  const url = `/api/version/insertNewVersion`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 融合（核心图谱）
 * @param data
 * @returns
 */
export const mergeCoreKg = (data: {
  kg: SixGraphTuple[] | ConflictSixTuple[]
  mergeTable: EntitySimilarity[]
  oldKgId: number[]
  strategy: string
}) => {
  const url = `/api/triples/mergeCoreKg`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 点击树节点获取结果
 * @param data
 * @returns
 */
export const integrity_results_and_missing_res = (data: { data: string; rate: number }) => {
  const url = `/pythonApi/return_integrity_results`
  return requestPythonAPI.post<{
    complete_label_graph: SixTuple_1[]
    missing_situations_table: {
      ent: string
      label: string
      missing_count: number
      missing_tuple: SixTuple_1[]
    }[]
  }>(url, data)
}
/**
 * 获取实体
 * @returns
 */
export const getEntitySet = () => {
  const url = `/pythonApi/get_entSet`
  return requestPythonAPI.post<{ data: { ent_typ: string; value: string }[] }>(url)
}
/**
 * 获取关系
 * @returns
 */
export const getRelationSet = () => {
  const url = `/pythonApi/get_relSet`
  return requestPythonAPI.post<{ data: { value: string }[] }>(url)
}
/**
 * 获取模型
 * @returns
 */
export const getModSet = () => {
  const url = `/pythonApi/get_modSet`
  return requestPythonAPI.post<{ data: { label: string; value: string }[] }>(url)
}
/**
 * 获取预测演示数据
 * @returns
 */
export const get_link_prediction_demo = () => {
  const url = `/pythonApi/link_prediction_demo`
  return requestPythonAPI.post<{ data: { ent: string; ent_typ: string; rel: string }[] }>(url)
}
/**
 * 获取补全确实数据
 * @param data
 * @returns
 */
export const return_tuple_integrity_graph = (data: { ent: string; ent_typ: string; missing_tuple: SixTuple_1[] }) => {
  const url = `/pythonApi/return_tuple_integrity_graph`
  return requestPythonAPI.post<{ tuple_integrity_graph: SixTuple_1[] }>(url, data)
}
/**
 * 获取关系预测数据
 * @returns
 */
export const get_link_prediction = (data: {
  data: {
    ent_and_rel: { ent: string; ent_typ: string; rel: string }[]
    model_name: string
  }
}) => {
  const url = `/pythonApi/link_prediction`
  return requestPythonAPI.post<{
    data: {
      linked_status: number
      preds: any[]
      res_str: any[]
    }
  }>(url, data)
}
/**
 * 获取链接预测模型List
 * @returns
 */
export const get_lpm_table = () => {
  const url = `/pythonApi/get_lpm_table`
  return requestPythonAPI.post<{
    data: {
      create_time: string
      model_address: string
      model_name: string
      train_status: number
    }[]
  }>(url)
}
/**
 * 获取GPU使用状态
 * @returns
 */
export const get_gpu_status = () => {
  const url = `/pythonApi/get_status_of_gpu`
  return requestPythonAPI.post<any>(url)
}
/**
 * 获取CPU使用状态
 * @returns
 */
export const get_cpu_status = () => {
  const url = `/pythonApi/get_status_of_cpu`
  return requestPythonAPI.post<any>(url)
}
/**
 * 删除模型
 * @param data
 * @returns
 */
export const remove_lpm = (data: { data: string }) => {
  const url = `/pythonApi/remove_lpm`
  return requestPythonAPI.post<{ data: boolean }>(url, data)
}
/**
 * 将模型添加到训练池
 * @param data
 * @returns
 */
export const addModelToLpmTable = (data: {
  data: { batch: string; epoch: string; model: string; name: string; path: string }
}) => {
  const url = `/pythonApi/add_model_to_lpm_table`
  return requestPythonAPI.post<{ data: string }>(url, data)
}
/**
 * 是否训练完成
 * @param data
 * @returns
 */
export const isTrainFinish = (data: { data: string }) => {
  const url = `/pythonApi/learning_finish`
  return requestPythonAPI.post<{ data: boolean }>(url, data)
}
/**
 * 训练模型
 * @param data
 * @returns
 */
export const trainModel = (data: {
  data: { batch: string; epoch: string; model: string; name: string; path: string }
}) => {
  const url = `/pythonApi/train_new_model`
  return requestPythonAPI.post<{ data: boolean }>(url, data)
}
/**
 * 获取关系补全列表
 * @returns
 */
export const getLinkCompletion = () => {
  const url = `/pythonApi/linked_completion`
  return requestPythonAPI.post<{ data: SixTuple_1[] }>(url)
}
/**
 * 链接异常（本体规则检测）
 * @returns
 */
export const getErrorRelationList = () => {
  const url = `/pythonApi/get_relation_error_list`
  return requestPythonAPI.post<{ data: RelationError[] }>(url)
}
/**
 * 链接异常（智能匹配检测）
 * @returns
 */
export const getErrorAlgorithmList = () => {
  const url = `/pythonApi/get_abnormal_by_algorithm`
  return requestPythonAPI.post<{ data: RelationErrorOfAlgorithm[] }>(url)
}
/**
 * 关系补全
 * @param data
 * @returns
 */
export const handleCompletion = (data: { res: SixTuple_1[] }) => {
  const url = `/api/triples/completionCoreKg`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 获取分页数据
 * @param page
 * @param limit
 * @returns
 */
export const getVersionByPage = (page: number, limit: number) => {
  const url = `/api/version/getVersionByPage?page=${page}&limit=${limit}`
  return requestJavaAPI.post<AxiosResponseType2<VersionData[]>>(url)
}
/**
 * 同步核心图谱版本数据
 * @returns
 */
export const syncVersionData = () => {
  const url = `/pythonApi/coreKG2neo4j`
  return requestPythonAPI.post<{ data: boolean }>(url)
}
/**
 * 获取核心图谱信息
 * @returns
 */
export const getCoreGraphInfo = () => {
  const url = `/api/coredata/briefInformation`
  return requestJavaAPI.post<
    AxiosResponseType2<{
      childKg: string
      entityNum: string
      latest: string
      nodeNum: string
      relationNum: string
      updateTimes: string
    }>
  >(url)
}
/**
 * 获取核心图谱更新时间轴
 * @returns
 */
export const getCoreGraphUpdateTimeLine = () => {
  const url = `/api/version/getVersionByPageByTimeDesc`
  return requestJavaAPI.post<
    AxiosResponseType2<
      {
        name: string
        submit_time: number
        submitted_by: string
        synchronization: number
        version_number: string
      }[]
    >
  >(url)
}
/**
 * 获取核心图谱统计图信息
 * @returns
 */
export const getCoreGraphBarOptions = () => {
  const url = `/api/coreKg/submitRecord`
  return requestJavaAPI.post<{ date: string; num: number }[]>(url)
}
/**
 *  获取图谱关联数据
 */
export const getGraphRelated = (data: { data: RelationError }) => {
  const url = `/pythonApi/draw_graph`
  return requestPythonAPI.post<{ data: SixTuple_1[] }>(url, data)
}
/**
 * 核心图谱质量评估
 * @param data
 * @returns
 */
export const saveEvaluationCoreKg = (data: { res: EvaluationResult[] }) => {
  const url = `/api/triples/evaluationCoreKg`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 获取核心图谱六元组数据（前1000条）
 * @returns
 */
export const getCoreKg = (size: number = 0) => {
  const url = `/api/coreKg/getCoreKg?size=${size}`
  return requestJavaAPI.get<CoreKG[]>(url)
}

/**
 * 获取所有Prompts
 */
export const getAllPromptsPageList = (page: number, limit: number) => {
  const url = `/pythonApi/prompts?page=${page}&page_size=${limit}`
  return requestPythonAPI.get<{ items: Prompts[]; total: number; page: number; page_size: number; pages: number }>(url)
}
/**
 * 删除Prompts
 * @param template_id
 * @returns
 */
export const deletePrompts = (template_id: string) => {
  const url = `/pythonApi/prompts/${template_id}`
  return requestPythonAPI.delete(url)
}
/**
 * 新增Prompts
 * @param data
 * @returns
 */
export const addNewPrompts = (data: Partial<Prompts>) => {
  const url = `/pythonApi/prompts`
  return requestPythonAPI.post<Partial<Prompts>>(url, data)
}
/**
 * 更新Prompts
 * @param prompt_id
 * @param data
 * @returns
 */
export const updatePrompts = (prompt_id: string, data: Partial<Prompts>) => {
  const url = `/pythonApi/prompts/${prompt_id}`
  return requestPythonAPI.put(url, data)
}
/**
 * 获取所有Schema
 */
export const getAllSchemaPageList = (page: number, limit: number) => {
  const url = `/pythonApi/schemas?page=${page}&page_size=${limit}`
  return requestPythonAPI.get<{ items: Schemas[]; total: number; page: number; pages: number; page_size: number }>(url)
}
/**
 * 创建新Schema
 */
export const createNewSchema = (data: Partial<Schemas>) => {
  const url = `/pythonApi/schemas`
  return requestPythonAPI.post<Schemas>(url, data)
}
/**
 * 更新Schema
 */
export const updateSchema = (id: string, data: Partial<Schemas>) => {
  const url = `/pythonApi/schemas/${id}`
  return requestPythonAPI.put<Schemas>(url, data)
}

/**
 * 删除Schema
 */
export const deleteSchema = (id: string) => {
  const url = `/pythonApi/schemas/${id}`
  return requestPythonAPI.delete<{ detail: string }>(url)
}
/**
 * 获取所有Task
 */
export const getAllTaskList = () => {
  const url = `/pythonApi/tasks/list/`
  return requestPythonAPI.get<ExtractTask[]>(url)
}
/**
 * 获取任务详情
 * @param taskId
 * @returns
 */
export const getTaskDetail = (taskId: string) => {
  const url = `/pythonApi/tasks/${taskId}`
  return requestPythonAPINoLoading.get<ExtractTask>(url)
}
/**
 * 获取任务抽取结果
 * @param taskId
 * @returns
 */
export const getTaskResult = (taskId: string, size: number = 0) => {
  const url = `/pythonApi/tasks/result/?task_id=${taskId}&size=${size}`
  return requestPythonAPINoLoading.get<TaskResult>(url)
}
/**
 * 检索核心图谱
 * @param data
 * @returns
 */
export const searchCoreGraph = (data: {
  start_entity: string
  start_type: string
  rel_filters: string[]
  depth: number
  size: number
}) => {
  const url = `/pythonApi/core_multi_hop`
  return requestPythonAPI.post<AxiosResponsePython<CoreGraphSearchResult>>(url, data)
}
/**
 * 图谱融合（一、预加载数据）
 * @param data
 * @returns
 */
export const preLoadData = (data: { candidateIdList: number[]; coreMergeStatus?: boolean }) => {
  const url = `/load_data`
  return requestQCAPI.post<{
    message: string
    core_relations_count: number
    core_properties_count: number
    candidate_relations_count: number
    candidate_properties_count: number
  }>(url, data)
}
/**
 *  图谱融合（二、预筛选数据）
 * @param data
 * @returns
 */
export const prescreenEntities = (data: { threshold_partial: number; threshold_ratio: number }) => {
  const url = `/prescreen_entities`
  return requestQCAPI.post<{ candidate_entity_pairs: Record<string, string> }>(url, data)
}
/**
 *  图谱融合（三、实体对齐）
 * @param data
 * @returns
 */
export const entityAlignment = (data: {
  candidate_entity_pairs: Record<string, string>
  confidence_threshld: number
}) => {
  const url = `/entity_alignment`
  return requestQCAPI.post<{
    fused_entities: Record<string, string>
    uncertain_entity_pairs: [
      {
        candidate_entity: string
        core_entity: string
        is_same_entity: string
        confidence: number
        reason: string
      },
    ]
  }>(url, data)
}
/**
 *  图谱融合（四、属性对齐）
 * @param data
 * @returns
 */
export const attributeAlignment = (data: { fused_entities: Record<string, string>; confidence_threshld: number }) => {
  const url = `/attribute_alignment`
  return requestQCAPI.post<{
    need_update_attribute: Record<
      string,
      { entity: string; entity_type: string; attr_name: string; attr_value: string; attr_tag: string }
    >
    new_props_to_add: [{ entity: string; entity_type: string; attr_name: string; attr_value: string; attr_tag: string }]
    uncertain_property_pairs: [
      {
        candidate_property: {
          entity: string
          entity_type: string
          attr_name: string
          attr_value: string
          attr_tag: string
        }
        core_property: {
          entity: string
          entity_type: string
          attr_name: string
          attr_value: string
          attr_tag: string
        }
        llm_response: {
          is_same_semantic: string
          is_conflict: string
          final_name: string
          final_value: string
          strategy: string
          confidence: number
          reason: string
        }
        strategy: {
          final_name: ''
          final_value: ''
          strategy: ''
        }
      },
    ]
  }>(url, data)
}

/**
 *  图谱融合（五、属性对齐结果处理）
 * @param data
 * @returns
 */
export const handleDealedProperties = (data: {
  dealed_property_pairs: {
    candidate_property: {
      entity: string
      entity_type: string
      attr_name: string
      attr_value: string
      attr_tag: string
    }
    core_property: {
      entity: string
      entity_type: string
      attr_name: string
      attr_value: string
      attr_tag: string
    }
    strategy: {
      final_name: string
      final_value: string
      strategy: string
    }
  }[]
}) => {
  const url = `/handle_dealed_properties`
  return requestQCAPI.post<any>(url, data)
}

/**
 *  图谱融合（六、关系对齐）
 * @param data
 * @returns
 */
export const relationAlignment = (data: { fused_entities: Record<string, string>; confidence_threshld: number }) => {
  const url = `/relation_alignment`
  return requestQCAPI.post<{
    need_fused_relations: [
      {
        head: string
        head_type: string
        relation: string
        tail: string
        tail_type: string
        time: number
        candidateId: number
      },
    ]
  }>(url, data)
}
/**
 * 处理融合结果（（七、处理融合结果））
 * @param data
 * @returns
 */
export const mergeRelation = (data: any) => {
  const url = `/api/coreKg/mergeRelation`
  return requestJavaAPI.post<AxiosResponseType<any>>(url, data)
}
/**
 * 1.预加载数据（质检）
 */
export const preLoadQualityData = (data: { candidateIdList?: number[]; is_core_graph: boolean }) => {
  const url = `/load_data`
  return requestZJAPI.post<{
    message: string
    relations_count: number
    entities_count: number
  }>(url, data)
}
/**
 * 2.类型检查（质检）
 */
export const qualityTypeCheck = (data: { confidence_threshold: number }) => {
  const url = `/type_check`
  return requestZJAPI.post<{
    issues: [
      {
        issue_type: string
        entity: string
        description: string
        suggestion: string
      },
    ]
    updated_entities: Record<string, string>
    candidate_id: number
  }>(url, data)
}
/**
 * 3.处理前端对于类型问题列表的处理接口（质检）
 */
export const qualityTypeUpdate = (data: {
  update_entities: {
    entity: string
    old_type: string
    final_type: string
  }[]
}) => {
  const url = `/type_update`
  return requestZJAPI.post<{
    update_entities: {
      entity: string
      old_type: string
      final_type: string
    }[]
    candidate_id: number
  }>(url, data)
}
/**
 * 4.预筛选实体
 */
export const filterEntities = (data: { threshold_partial: number; threshold_ratio: number }) => {
  const url = `/prescreen_entities`
  return requestZJAPI.post<Record<string, string>>(url, data)
}
/**
 * 5.实体对齐
 */
export const alignEntities = (data: {
  candidate_entity_pairs: Record<string, string>
  confidence_threshold: number
}) => {
  const url = `/entity_alignment`
  return requestZJAPI.post<{
    fused_entities: Record<string, string>
    uncertain_entity_pairs: {
      candidate_entity: string
      core_entity: string
      is_same_entity: string
      confidence: number
      reason: string
    }[]
    candidate_id: number
  }>(url, data)
}
/**
 * 6.实体对齐
 */
export const handleUncertainEntities = (data: { dealed_entities_pairs: Record<string, string> }) => {
  const url = `/deal_uncertain_entity`
  return requestZJAPI.post<any>(url, data)
}
/**
 * 7.关系检查
 */
export const relationCheck = (data: { confidence_threshold: number }) => {
  const url = `/relation_check`
  return requestZJAPI.post<{
    issues: [
      {
        issue_type: string
        entity_or_relation: string
        description: string
        final_relation: string
        suggestion: string
      },
    ]
    updated_relations: { head_type: string; old_relation: string; new_relation: string; tail_type: string }[]
    candidate_id: number
  }>(url, data)
}
/**
 * 8.属性检查
 */
export const attributeCheck = (data: { confidence_threshold: number }) => {
  const url = `/attributes_check`
  return requestZJAPI.post<{
    issues: [
      {
        entity_name: string
        entity_type: string
        attribute_name: string
        attribute_values: string[]
        llm_suggestion: string
      },
    ]
    updated_attributes: Record<string, Record<string, string | number>>
    candidate_id: number
  }>(url, data)
}
/**
 * 图谱质检不确定的实体对齐结果更新
 * @param data
 */
export const updateUncertainType = (data: { dealed_entities_pairs: Record<string, string>; candidate_id?: number }) => {
  const url = `/api/coreKg/updateUncertainType`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url, data)
}
/**
 * 图谱质检关系检查接口关系更新
 * @param data
 */
export const updateRelation = (data: {
  updated_relations: {
    head_type: string
    old_relation: string
    new_relation: string
    tail_type: string
  }[]
  candidate_id?: number
}) => {
  const url = `/api/coreKg/updateRelation`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url, data)
}
/**
 * 图谱质检修改实体类型问题列表接口
 * @param data
 */
export const updateQuestionType = (data: {
  update_entities: {
    entity: string
    old_type: string
    final_type: string
  }[]
  candidate_id?: number
}) => {
  const url = `/api/coreKg/updateQuestionType`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url, data)
}
/**
 * 图谱质检修改实体接口
 * @param data
 */
export const updateEntity = (data: { updated_entities: Record<string, string>; candidate_id?: number }) => {
  const url = `/api/coreKg/updateEntity`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url, data)
}
/**
 * 图谱质检属性更新接口
 * @param data
 */
export const updateAttr = (data: {
  updated_attributes: Record<string, Record<string, any>>
  issues: {
    entity_name: string
    entity_type: string
    attribute_name: string
    update_value: string
  }[]
  candidate_id?: number
}) => {
  const url = `/api/coreKg/updateAttr`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url, data)
}
/**
 * 图谱质检实体对齐实体类型修改
 * @param data
 */
export const updateAlignType = (data: { fused_entities: Record<string, string>; candidate_id?: number }) => {
  const url = `/api/coreKg/updateAlignType`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url, data)
}
/**
 * 导出schema
 */
export const exportSchema = (ids: string) => {
  const url = `/api/schema/exportJsonFile?schemaIds=${ids}`
  return downloadFile(url)
}
// 导入schema
export const importSchema = (data: FormData) => {
  const url = `/api/schema/importJsonFile`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data, {
    'Content-Type': 'multipart/form-data',
  })
}
