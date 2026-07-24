import { requestAPI } from '@/utils/http/request'
/**
 * 主流关系统计
 * @returns
 */
export const getRelationCount = () => {
  const url = `/api/homePage/relationCount`
  return requestAPI.get<
    {
      relation: string
      num: number
    }[]
  >(url)
}
/**
 * 数据管理统计
 * @returns
 */
export const getDataManageCount = () => {
  const url = `/api/homePage/dataManageCount`
  return requestAPI.get<{
    mysqlNum: number
    todayMySqNum: number
    uploadFileNum: number
    todayUploadFileNum: number
    multiModalList: [
      {
        desc: '视频'
        percent: number
      },
      {
        desc: '音频'
        percent: number
      },
      {
        desc: '图片'
        percent: number
      },
    ]
    structureCountList: [
      {
        name: '结构化数据'
        count: number
        extract: number
        unExtract: number
      },
      {
        name: '非结构化数据'
        count: number
        extract: number
        unExtract: number
      },
      {
        name: '半结构化数据'
        count: number
        extract: number
        unExtract: number
      },
    ]
  }>(url)
}
/**
 * 获取核心本体合并记录
 * @returns
 */
export const getCoreOntoMergeRecord = () => {
  const url = `/api/homePage/coreOntoMergeRecord`
  return requestAPI.get<
    {
      record: string
      createTime: string
    }[]
  >(url)
}
/**
 * 获取核心本体层数统计
 * @returns
 */
export const getCoreOntoLayerCount = () => {
  const url = `/api/homePage/coreOntoLayerCount`
  return requestAPI.get<{
    coreOntoNum: number
    todayCoreOntoNum: number
    relationNum: number
    todayRelationNum: number
    typeLayers: [
      {
        level: '1'
        num: number
      },
      {
        level: '2'
        num: number
      },
      {
        level: '3'
        num: number
      },
      {
        level: '4'
        num: number
      },
      {
        level: '5'
        num: number
      },
    ]
  }>(url)
}
/**
 * 获取核心知识图谱节点统计
 * @returns
 */
export const getCoreKgNodeAna = () => {
  const url = `/api/homePage/coreKgNodeAna`
  return requestAPI.get<{
    keyNodeNum: number
    todayKeyNodeNum: number
    hubNodeNum: number
    bridgeNodeNum: number
    influenceNodeNum: number
    vulnerabilityNodeNum: number
  }>(url)
}
/**
 * 获取核心知识图谱合并记录
 * @returns
 */
export const getCoreKgMergeRecord = () => {
  const url = `/api/homePage/coreKgMergeRecord`
  return requestAPI.get<
    {
      record: string
      createTime: string
    }[]
  >(url)
}
/**
 * 获取核心知识图谱六元组数量统计
 * @returns
 */
export const getCoreKgCount = () => {
  const url = `/api/homePage/coreKgCount`
  return requestAPI.get<{
    coreKgNum: number
    todayCoreKgNum: number
    entityTypeResps: {
      entityType: string
      entityNum: number
      relationNum: number
    }[]
  }>(url)
}
/**
 * 获取候选本体数量统计
 * @returns
 */
export const getCandidateOntoCount = () => {
  const url = `/api/homePage/candidateOntoCount`
  return requestAPI.get<{
    candidateOntoNum: number
    todayCandidateOntoNum: number
    unmergedNum: number
    mergedNum: number
  }>(url)
}
/**
 * 获取候选知识图谱数量统计
 * @returns
 *
 */
export const getCandidateKgCount = () => {
  const url = `/api/homePage/candidateKgCount`
  return requestAPI.get<{
    candidateKgNum: number
    todayCandidateKgNum: number
    unmergedNum: number
    mergedNum: number
  }>(url)
}
/**
 * 添加核心图谱融合记录
 * @param data
 * @returns
 */
export const insertCoreKgMergeRecord = (data: any) => {
  const url = `/api/coreKg/insertCoreKgMergeRecord`
  return requestAPI.post(url, data)
}
/**
 * 添加核心本体融合记录
 * @param data
 * @returns
 */
export const insertCoreOntoMergeRecord = (data: any[]) => {
  const url = `/api/coreOntology/insertCoreOntoMergeRecord`
  return requestAPI.post(url, data)
}
