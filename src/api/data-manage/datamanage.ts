/**
 * 数据管理
 */

import type {
  StructDataResponse,
  AriPlane,
  DataSouce,
  HalfStructData,
  PicDetail,
  PictureData,
  Vessel,
  Artillery,
  Bomb,
  Misile,
  PersonMan,
  Education,
  Curriculum,
  PlanData,
  TaskData,
  TextStructData,
  IUploadFile,
  DataConnection,
  T_DataBase,
  T_Table,
  TableStruct,
  SixTupleRule,
  SixtupleRule_1,
  RuleStructPage,
} from 'datamanage'
import type { AxiosResponseType2 } from '@/types/http'
import { requestJavaAPI, requestDownloadFile, requestPythonAPI, requestUploadFiles } from '@/utils/http/request'
import type { SixGraphTuple, SixTupleFromDB } from '@/types/graph-manage'
import { requestHttpAPINoLoading } from '@/utils/http/requestNoLoading'

/**
 * 获取非结构文档（数据来源）
 */
export const getAllDataSouce = () => {
  const url = `/api/crawl/findAllnopage`
  return requestJavaAPI.get<DataSouce[]>(url)
}
/**
 * 获取非结构文档（分页数据）
 */
export const getPagedUnstructureData = (page: number, page_size: number, source_id: number) => {
  const url = `/api/unstructure/getAllTextByPageandcid/${page}/${page_size}/${source_id}`
  return requestJavaAPI.get<AxiosResponseType2<TextStructData[]>>(url)
}
/**
 * 获取半结构数据（分页数据）
 */
export const getPagedHalfstructureData = (page: number, page_size: number, source_id: number) => {
  const url = `/api/semistructure/getSemistructuredDataBycid/${page}/${page_size}/${source_id}`
  return requestJavaAPI.get<AxiosResponseType2<HalfStructData[]>>(url)
}
/**
 * 根据标题查询非结构化文档
 * @param page
 * @param page_size
 * @param title
 */
export const searchAllTextByTitle = (page: number, page_size: number, title: string) => {
  const url = `/api/unstructure/getAllTextBytitle//${page}/${page_size}/${title}`
  return requestJavaAPI.get<AxiosResponseType2<TextStructData[]>>(url)
}

/**
 * 获取非结构图片数据
 */
export const getAllPicture = () => {
  const url = `/api/crawl/findAllnopage`
  return requestJavaAPI.get<PictureData[]>(url)
}
/**
 * 获取非结构化图片统计
 * @returns
 */
export const getAllPictureStatistic = () => {
  const url = `/api/image/statistic`
  return requestJavaAPI.get<{ 总数: number; _id: number }[]>(url)
}
/**
 * 获取图片分页（按类型）
 * @param page
 * @param page_size
 * @param type
 * @returns
 */
export const getAllPicturesById = (page: number, page_size: number, type: number) => {
  const url = `/api/image/getimage/${page}/${page_size}/${type}`
  return requestJavaAPI.get<AxiosResponseType2<PicDetail[]>>(url)
}
/**
 * 获取半结构数据分页
 * @param page
 * @param page_size
 * @param type
 * @returns
 */
export const getHalfStructDataByName = (page: number, page_size: number, name: string) => {
  const url = `/api/semistructure/getSemistructuredDataByname/${page}/${page_size}/${encodeURIComponent(name)}`
  return requestJavaAPI.get<AxiosResponseType2<HalfStructData[]>>(url)
}
/**
 * 获取图片分页（按类型2）
 * @param page
 * @param page_size
 * @param type
 * @returns
 */
export const getAllPicturesByType = (page: number, page_size: number, type: number, picType: string) => {
  const url = `/api/image/getimagebytype/${page}/${page_size}/${type}/${picType}`
  return requestJavaAPI.get<AxiosResponseType2<PicDetail[]>>(url)
}
/**
 * 获取图片类型
 * @param picType
 * @returns
 */
export const getPicTypes = (picType: number) => {
  const url = `/api/image/getimagetype/${picType}`
  return requestJavaAPI.get<string[]>(url)
}

/**
 * 获取所有飞机数据
 */
export const getAllAirplane = (page: number, page_size: number) => {
  const url = `/api/aircraft/findAll/${page}/${page_size}`
  return requestJavaAPI.get<StructDataResponse<AriPlane>>(url)
}
/**
 * 根据条件查询飞机数据
 */
export const searchAirplaneByCondition = (page: number, page_size: number, key: string, value: string) => {
  const url = `/api/aircraft/search?key=${key}&value=${encodeURIComponent(value)}&page=${page}&size=${page_size}`
  return requestJavaAPI.get<StructDataResponse<AriPlane>>(url)
}
/**
 * 创建飞机
 * @param data
 * @returns
 */
export const createAirPlane = (data: AriPlane) => {
  const url = `/api/aircraft/save`
  return requestJavaAPI.post(url, data)
}
/**
 * 编辑飞机
 * @param data
 * @returns
 */
export const editAirPlane = (data: AriPlane) => {
  const url = `/api/aircraft/update`
  return requestJavaAPI.put(url, data)
}
/**
 * 删除飞机
 * @param id
 * @returns
 */
export const deleteAirPlane = (id: number) => {
  const url = `/api/aircraft/deleteById/${id}`
  return requestJavaAPI.delete(url)
}
/**
 * 获取舰船数据
 * @param page
 * @param page_size
 */
export const getVessel = (page: number, page_size: number) => {
  const url = `/api/vessel/findAll/${page}/${page_size}`
  return requestJavaAPI.get<StructDataResponse<Vessel>>(url)
}
/**
 * 根据条件查询舰船数据
 */
export const searchVesselByCondition = (page: number, page_size: number, key: string, value: string) => {
  const url = `/api/vessel/search?key=${key}&value=${encodeURIComponent(value)}&page=${page}&size=${page_size}`
  return requestJavaAPI.get<StructDataResponse<Vessel>>(url)
}
/**
 * 创建舰船
 * @param data
 * @returns
 */
export const createVessel = (data: Vessel) => {
  const url = `/api/vessel/save`
  return requestJavaAPI.post(url, data)
}
/**
 * 编辑舰船
 * @param data
 * @returns
 */
export const editVessel = (data: Vessel) => {
  const url = `/api/vessel/update`
  return requestJavaAPI.put(url, data)
}
/**
 * 删除舰船
 * @param id
 * @returns
 */
export const deleteVessel = (id: number) => {
  const url = `/api/vessel/deleteById/${id}`
  return requestJavaAPI.delete(url)
}
/**
 * 获取火炮数据
 * @param page
 * @param page_size
 */
export const getArtillery = (page: number, page_size: number) => {
  const url = `/api/artillery/findAll/${page}/${page_size}`
  return requestJavaAPI.get<StructDataResponse<Artillery>>(url)
}
/**
 * 根据条件查询火炮数据
 */
export const searchArtilleryByCondition = (page: number, page_size: number, key: string, value: string) => {
  const url = `/api/artillery/search?key=${key}&value=${encodeURIComponent(value)}&page=${page}&size=${page_size}`
  return requestJavaAPI.get<StructDataResponse<Artillery>>(url)
}
/**
 * 创建火炮
 * @param data
 * @returns
 */
export const createArtillery = (data: Artillery) => {
  const url = `/api/artillery/save`
  return requestJavaAPI.post(url, data)
}
/**
 * 编辑火炮
 * @param data
 * @returns
 */
export const editArtillery = (data: Artillery) => {
  const url = `/api/artillery/update`
  return requestJavaAPI.put(url, data)
}
/**
 * 删除火炮
 * @param id
 * @returns
 */
export const deleteArtillery = (id: number) => {
  const url = `/api/artillery/deleteById/${id}`
  return requestJavaAPI.delete(url)
}
/**
 * 获取爆炸物数据
 * @param page
 * @param page_size
 */
export const getBomb = (page: number, page_size: number) => {
  const url = `/api/bomb/findAll/${page}/${page_size}`
  return requestJavaAPI.get<StructDataResponse<Bomb>>(url)
}
/**
 * 根据条件查询爆炸物数据
 */
export const searchBombByCondition = (page: number, page_size: number, key: string, value: string) => {
  const url = `/api/bomb/search?key=${key}&value=${encodeURIComponent(value)}&page=${page}&size=${page_size}`
  return requestJavaAPI.get<StructDataResponse<Bomb>>(url)
}
/**
 * 创建爆炸物
 * @param data
 * @returns
 */
export const createBomb = (data: Bomb) => {
  const url = `/api/bomb/save`
  return requestJavaAPI.post(url, data)
}
/**
 * 编辑爆炸物
 * @param data
 * @returns
 */
export const editBomb = (data: Bomb) => {
  const url = `/api/bomb/update`
  return requestJavaAPI.put(url, data)
}
/**
 * 删除爆炸物
 * @param id
 * @returns
 */
export const deleteBomb = (id: number) => {
  const url = `/api/bomb/deleteById/${id}`
  return requestJavaAPI.delete(url)
}
/**
 * 获取导弹数据
 * @param page
 * @param page_size
 */
export const getMisile = (page: number, page_size: number) => {
  const url = `/api/misile/findAll/${page}/${page_size}`
  return requestJavaAPI.get<StructDataResponse<Misile>>(url)
}
/**
 * 根据条件查询导弹数据
 */
export const searchMisileByCondition = (page: number, page_size: number, key: string, value: string) => {
  const url = `/api/misile/search?key=${key}&value=${encodeURIComponent(value)}&page=${page}&size=${page_size}`
  return requestJavaAPI.get<StructDataResponse<Misile>>(url)
}
/**
 * 创建导弹数据
 * @param data
 * @returns
 */
export const createMisile = (data: Misile) => {
  const url = `/api/misile/save`
  return requestJavaAPI.post(url, data)
}
/**
 * 编辑导弹数据
 * @param data
 * @returns
 */
export const editMisile = (data: Misile) => {
  const url = `/api/misile/update`
  return requestJavaAPI.put(url, data)
}
/**
 * 删除导弹数据
 * @param id
 * @returns
 */
export const deleteMisile = (id: number) => {
  const url = `/api/misile/deleteById/${id}`
  return requestJavaAPI.delete(url)
}
/**
 * 获取武器统计信息
 * @returns
 */
export const getWeaponryCount = () => {
  const url = `/api/weaponry/countByWeaponryType`
  return requestJavaAPI.post<
    AxiosResponseType2<{ misile: number; aircraft: number; vessel: number; bomb: number; artillery: number }>
  >(url)
}

/**
 * 获取人员统计信息
 */
export const getPersonCount = () => {
  const url = `/api/person/analysis`
  return requestJavaAPI.post<AxiosResponseType2<Record<string, Record<string, number>[]>>>(url)
}

/**
 * 查询人员信息
 * @param page
 * @param page_size
 */
export const getAllPerson = (page?: number, page_size?: number) => {
  let url = `/api/person/findAll/${page}/${page_size}`
  return requestJavaAPI.get<StructDataResponse<PersonMan>>(url)
}
/**
 * 查询人员信息
 */
export const getAllPersonNoPage = () => {
  let url = `/api/person/findAll`
  return requestJavaAPI.get<PersonMan[]>(url)
}
/**
 * 根据Id查询人员信息
 * @param personId
 */
export const getPersonById = (personId: number) => {
  const url = `/api/person/findById/${personId}`
  return requestJavaAPI.get<PersonMan>(url)
}
/**
 * 查询人员教育信息
 * @param personId
 */
export const getPersonEducation = (personId: number) => {
  const url = `/api/person/searchedu/${personId}`
  return requestJavaAPI.get<Education[]>(url)
}
/**
 * 查询人员履历信息
 * @param personId
 */
export const getPersonCurriculum = (personId: number) => {
  const url = `/api/person/searchresu/${personId}`
  return requestJavaAPI.get<Curriculum[]>(url)
}
/**
 * 查询人员计划信息
 * @param planId
 */
export const getPersonPlan = (planId: number) => {
  const url = `/api/plan/findById/${planId}`
  return requestJavaAPI.get<PlanData>(url)
}
/**
 * 根据条件查询人员数据
 */
export const searchPersonByCondition = (page: number, page_size: number, key: string, value: string) => {
  const url = `/api/person/search?key=${key}&value=${encodeURIComponent(value)}&page=${page}&size=${page_size}`
  return requestJavaAPI.get<StructDataResponse<PersonMan>>(url)
}
/**
 * 创建人物
 * @param data
 * @returns
 */
export const createPerson = (data: { person: PersonMan; education: Education[]; resume: Curriculum[] }) => {
  const url = `/api/person/save`
  return requestJavaAPI.post(url, data)
}
/**
 * 更新人物
 * @param data
 * @returns
 */
export const updatePerson = (data: { person: PersonMan; education: Education[]; resume: Curriculum[] }) => {
  const url = `/api/person/update`
  return requestJavaAPI.put(url, data)
}
/**
 * 删除人物
 * @param id
 * @returns
 */
export const deletePerson = (id: number) => {
  const url = `/api/person/deleteById/${id}`
  return requestJavaAPI.delete(url)
}
/**
 * 获取所有计划信息
 * @param page
 * @param page_size
 * @returns
 */
export const getAllPlan = (page: number, page_size: number) => {
  const url = `/api/plan/findAll/${page}/${page_size}`
  return requestJavaAPI.get<StructDataResponse<PlanData>>(url)
}
/**
 * 根据计划Id获取任务列表
 * @param id
 * @returns
 */
export const getTaskListByPlanId = (id: number) => {
  const url = `/api/task/findByPlanid/${id}`
  return requestJavaAPI.get<TaskData[]>(url)
}
/**
 * 根据计划Id获取指挥官信息
 * @param id
 * @returns
 */
export const getPersonByPlanId = (id: number) => {
  const url = `/api/person/findByPlanid/${id}`
  return requestJavaAPI.get<PersonMan[]>(url)
}
/**
 * 根据条件查询计划数据
 */
export const searchPlanByCondition = (page: number, page_size: number, key: string, value: string) => {
  const url = `/api/plan/search?key=${key}&value=${encodeURIComponent(value)}&page=${page}&size=${page_size}`
  return requestJavaAPI.get<StructDataResponse<PlanData>>(url)
}

/**
 * 创建计划
 * @param data
 * @returns
 */
export const createPlan = (data: { person_id: number | undefined; plan: PlanData; task: TaskData[] }) => {
  const url = `/api/plan/save`
  return requestJavaAPI.post(url, data)
}
/**
 * 更新计划
 * @param data
 * @returns
 */
export const updatePlan = (data: { person_id: number | undefined; plan: PlanData; task: TaskData[] }) => {
  const url = `/api/plan/update`
  return requestJavaAPI.post(url, data)
}
/**
 * 删除计划
 * @param id
 * @returns
 */
export const deletePlan = (id: number) => {
  const url = `/api/plan/deleteById/${id}`
  return requestJavaAPI.delete(url)
}
/**
 * 火炮
 * @returns
 */
export const countArtillery = () => {
  const url = `/api/artillery/statisticalAnalysis`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url)
}
/**
 * 飞机
 * @returns
 */
export const countAircraft = () => {
  const url = `/api/aircraft/statisticalAnalysis`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url)
}
/**
 * 舰船
 * @returns
 */
export const countVessel = () => {
  const url = `/api/vessel/statisticalAnalysis`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url)
}
/**
 * 爆炸物
 * @returns
 */
export const countBomb = () => {
  const url = `/api/bomb/statisticalAnalysis`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url)
}
/**
 * 导弹
 * @returns
 */
export const countMisile = () => {
  const url = `/api/misile/statisticalAnalysis`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url)
}
/**
 * 人员
 * @returns
 */
export const countPerson = () => {
  const url = `/api/person/analysis`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url)
}
/**
 * 上传文件
 */
export const uploadFile = (data: any) => {
  const url = `/pythonApi/upload`
  return requestUploadFiles(url, data)
}
/**
 * 获取文件列表
 */
export const getFilePageList = (page: number, limit: number, search: string, filtType: string) => {
  const url = `/pythonApi/files?page=${page}&limit=${limit}&search=${search}&file_type=${filtType}`
  return requestPythonAPI.get<{
    files: IUploadFile[]
    total: 3
    page: 1
    pages: 1
    limit: 10
  }>(url)
}
/**
 * 预览结果
 */
export const previewResult = (taskId: string) => {
  const url = `/pythonApi/extract/result?task_id=${taskId}`
  return requestPythonAPI.get<string[][]>(url)
}

/**
 * 删除文件
 */
export const deleteFile = (id: number) => {
  const url = `/pythonApi/delete/${id}`
  return requestPythonAPI.delete(url)
}
/**
 * 下载文件
 * @param url
 * @returns
 */
export const downLoadFile = (id: number) => {
  const url = `/pythonApi/download/${id}`
  return requestDownloadFile(url)
}

/**
 * 获取数据库链接列表
 */

export const getConnections = (page: number, page_size: number, name: string, type: string) => {
  const url = `/api/connections?page=${page}&size=${page_size}&name=${name}&type=${type}`
  return requestJavaAPI.get<{
    items: DataConnection[]
    total: number
    page: number
    size: number
    totalPages: number
  }>(url)
}
/**
 * 添加数据库链接
 * @param data
 * @returns
 */
export const addConnections = (data: Partial<DataConnection>) => {
  const url = `/api/connections`
  return requestJavaAPI.post<AxiosResponseType2<DataConnection>>(url, data)
}
/**
 * 修改数据库链接
 * @param data
 * @returns
 */
export const updateConnections = (id: number, data: Partial<DataConnection>) => {
  const url = `/api/connections/${id}`
  return requestJavaAPI.put<AxiosResponseType2<DataConnection>>(url, data)
}
/**
 * 保存前测试数据库链接
 * @param data
 * @returns
 */
export const testConnections = (data: Partial<DataConnection>) => {
  const url = `/api/connections/test`
  return requestJavaAPI.post<{
    connectionId: number
    databaseType: string
    message: string
    success: boolean
  }>(url, data)
}
/**
 * 删除数据库链接
 * @param data
 * @returns
 */
export const deleteConnections = (id: number) => {
  const url = `/api/connections/${id}`
  return requestJavaAPI.delete(url)
}
/**
 * 获取数据库链接详情
 * @param data
 * @returns
 */
export const detailConnections = (id: number) => {
  const url = `/api/connections/${id}`
  return requestJavaAPI.get<DataConnection>(url)
}
/**
 * 获取数据库列表
 */

export const getDBList = (id: number) => {
  const url = `/api/connections/${id}/databases`
  return requestJavaAPI.get<T_DataBase[]>(url)
}
/**
 * 获取数据表列表
 */

export const getTBList = (id: number, dbName: string, page: number, page_size: number) => {
  const url = `/api/connections/${id}/tables?databaseName=${dbName}&page=${page}&size=${page_size}`
  return requestJavaAPI.get<{
    items: T_Table[]
    total: number
    page: number
    size: number
    totalPages: number
  }>(url)
}
/**
 * 获取表结构
 */

export const getTbStruct = (id: number, databaseName: string, tableName: string) => {
  const url = `/api/connections/${id}/tables/${tableName}/structure?databaseName=${databaseName}`
  return requestJavaAPI.get<TableStruct[]>(url)
}
/**
 * 获取表结构(新)
 */
export const getTableStruct = (data: { connectionId: string | number; tableList: string[]; databaseName: string }) => {
  const url = `/api/connections/tables/structure`
  return requestJavaAPI.post<{ table: string; columnInfoList: TableStruct[] }[]>(url, data)
}

/**
 * 根据关系导入六元组
 * @param data
 */
export const importSixtuplesByCondition = (data: {
  pageNo: number
  pageSize: number
  connectionId: string | number
  tableList: string[]
  databaseName: string
  mappingConfig: Record<string, any> | string
}) => {
  const url = `/api/connections/tablesMapping/sixTuple`
  return requestHttpAPINoLoading.post<SixGraphTuple[]>(url, data)
}
/**
 * 测试数据库链接
 * @param data
 * @returns
 */
export const testSaveConnections = (id: number) => {
  const url = `/api/connections/${id}/test`
  return requestJavaAPI.get<{ connectionId: number; databaseType: string; message: string; success: boolean }>(url)
}
/**
 * 保存表结构构造的关系
 * @param data
 * @returns
 */
export const saveSixTupleRules = (data: SixTupleRule) => {
  const url = `/api/rules`
  return requestJavaAPI.post(url, data)
}
/**
 * 获取分页表结构规则
 * @param data
 * @returns
 */
export const getSixTupleRulesByPage = (page: number, page_size: number) => {
  const url = `/api/rules?page=${page}&size=${page_size}`
  return requestJavaAPI.get<RuleStructPage<SixTupleRule>>(url)
}

/**
 * 删除规则
 * @param id
 */
export const deleteRuleById = (id: number) => {
  const url = `/api/rules/${id}`
  return requestJavaAPI.delete(url)
}
/**
 * 同步基于表结构关系的数据
 * @param ruleId
 * @returns
 */
export const syncSixTupleDataByRule = (ruleId: number) => {
  const url = `/api/rules/${ruleId}/sync`
  return requestJavaAPI.post<{
    cancelled: boolean
    completedExceptionally: boolean
    done: boolean
    numberOfDependents: number
  }>(url)
}
/**
 * 预览导入的数据
 * @param ruleId
 * @param page
 * @param page_size
 * @returns
 */
export const previewSixtupleDataRule = (ruleId: number, page: number, page_size: number) => {
  const url = `/api/six-tuples/rule/${ruleId}?page=${page}&size=${page_size}`
  return requestJavaAPI.get<RuleStructPage<SixtupleRule_1>>(url)
}
/**
 * 全部同步
 * @returns
 */
export const syncAllRule = () => {
  const url = `/api/rules/sync-all`
  return requestJavaAPI.post(url)
}
/**
 * 基于六元组Id获取六元组规则
 * @param ruleId
 * @returns
 */
export const getSixTupleRules = (ruleId: number) => {
  const url = `/api/six-tuples/${ruleId}`
  return requestJavaAPI.get<SixtupleRule_1>(url)
}
/**
 * 获取停止导入的页码
 * @param data
 * @returns
 */
export const getStopPageNo = (data: { dataSource: string; dataBase: string; tableName: string }) => {
  const url = `/api/connections/dataSetPageInfo`
  return requestJavaAPI.post<number>(url, data)
}
/**
 * 保存或更新数据集Schema
 * @param data
 * @returns
 */
export const saveOrUpdateSchema = (data: {
  id?: number
  mappingRuleList: {
    item: string
    itemDesc: string
    mapping: string
    buildValue: string
    tableName: string
  }[]
  connectionId: number
  databaseName: string
}) => {
  const url = `/api/connections/saveOrUpdateSchema`
  return requestJavaAPI.post(url, data)
}

/**
 * 查询数据集Schema
 * @param data
 * @returns
 */
export const querySchema = (data: { connectionId: number; databaseName: string; tableName?: string }) => {
  const url = `/api/connections/querySchema`
  return requestJavaAPI.post<{
    code: number
    data: {
      connectionId: number
      createTime: string
      dataSchema: string
      databaseName: string
      id: number
      tableNames: string
    }[]
    msg: string
  }>(url, data)
}
/**
 * 删除数据集Schema
 * @param ids
 * @returns
 */
export const delSchema = (ids: number[]) => {
  const url = `/api/connections/delSchema`
  return requestJavaAPI.post<AxiosResponseType2<any>>(url, ids)
}
/**
 * 数据库数据抽取
 * @param data
 * @returns
 */
export const extractFromDbV2 = (data: {
  pageNo: number
  pageSize: number
  params?: {
    additionalProp1: {}
    additionalProp2: {}
    additionalProp3: {}
  }
  connectionId: number
  databaseName: string
  mappingRuleList: {
    item: string
    itemDesc: string
    mapping: string
    buildValue: string
    tableName: string
  }[]
}) => {
  const url = `/api/connections/tablesMapping/sixTuple/build/v2`
  return requestJavaAPI.post<AxiosResponseType2<SixTupleFromDB[]>>(url, data)
}
