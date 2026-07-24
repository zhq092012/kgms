/**
 * 本体管理2
 */

import type { AxiosResponseType2 } from '@/types/http'
import type {
  CandidateOntology,
  OntologyAttribute,
  OntologyClass,
  OntologyEdge,
  OntologyNode,
  OntologyRelation,
  TreeNode,
} from '@/types/ontology-manage'
import { requestJavaAPI } from '@/utils/http/request'

/**
 * 获取候选本体列表
 * @param data
 * @returns
 */
export const getOntologyList = (data: { page: number; limit: number }) => {
  const url = `/api/candidateOntology/getAllCandidateOntology?page=${data.page}&limit=${data.limit}`
  return requestJavaAPI.post<AxiosResponseType2<CandidateOntology[]>>(url)
}
/**
 * 获取候选本体列表（未合并）
 * @param data
 * @returns
 */
export const getAllNotMergedOntology = (page: number, limit: number, name?: string) => {
  let url = `/api/candidateOntology/getAllNotMergedCandidateOntology?page=${page}&limit=${limit}`
  if (name) {
    url += `&name=${name}`
  }
  return requestJavaAPI.post<AxiosResponseType2<CandidateOntology[]>>(url)
}
/**
 * 根据候选本体Id查询本体树
 * @param id
 * @returns
 */
export const getTreeDataByOntologyId = (id: number | undefined) => {
  const url = `/api/candidateOntology/getTreeClassByCandidateOntologyId?candidateOntologyId=${id}`
  return requestJavaAPI.post<AxiosResponseType2<TreeNode>>(url)
}
/**
 * 根据Id删除候选本体
 * @param id
 * @returns
 */
export const deleteOntologyById = (id: number) => {
  const url = `/api/candidateOntology/deleteCandidateOnto/${id}`
  return requestJavaAPI.delete<AxiosResponseType2<unknown>>(url)
}
/**
 * 删除候选本体树节点
 * @param data
 * @returns
 */
export const deleteOntologyClass = (data: { belongCandidateId?: number; id?: number; name?: string }) => {
  const url = `/api/candidateOntology/deleteClass`
  return requestJavaAPI.delete<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 删除核心本体树节点
 * @param data
 * @returns
 */
export const deleteCoreOntologyClass = (data: { name?: string }) => {
  const url = `/api/coreOntology/deleteClass`
  return requestJavaAPI.delete<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 增加候选本体树节点
 * @param data
 * @returns
 */
export const addOntologyClass = (data: {
  belongCandidateId?: number
  id?: number | string
  name?: string
  parentId?: number | null
}) => {
  const url = `/api/candidateOntology/addClass`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 增加核心本体树节点
 * @param data
 * @returns
 */
export const addCoreOntologyClass = (data: { name?: string; parentId?: number | null }) => {
  const url = `/api/coreOntology/addClass`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 获取本体节点之间关系
 * @param classId
 */
export const getOntologyEdgesById = (id: number) => {
  const url = `/api/candidateOntology/getGraphEdge/${id}`
  return requestJavaAPI.get<AxiosResponseType2<OntologyEdge[]>>(url)
}
/**
 * 获取本体节点
 * @param id
 * @returns
 */
export const getOntologyNodesById = (id: number | undefined) => {
  const url = `/api/candidateOntology/getGraphNode/${id}`
  return requestJavaAPI.get<AxiosResponseType2<OntologyNode[]>>(url)
}
/**
 * 添加本体之间的关系
 * @param data
 * @returns
 */
export const addOntologyRelation = (data: {
  belongCandidateOntologyId: number
  headClassName: string
  relationName: string
  tailClassName: string
}) => {
  const url = `/api/candidateOntology/addRelation`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}

/**
 * 添加核心本体之间的关系
 * @param data
 * @returns
 */
export const addCoreOntologyRelation = (data: {
  headClassName: string
  relationName: string
  tailClassName: string
}) => {
  const url = `/api/coreOntology/addRelation`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 根据Id获取本体属性
 * @param treeId
 * @param attibuteId
 * @returns
 */
export const getAttributeById = (treeId?: number, attibuteId?: number) => {
  const url = `/api/candidateOntology/getAttribute/${treeId}/${attibuteId}`
  return requestJavaAPI.get<
    AxiosResponseType2<
      {
        id: number
        classId: number
        className: string
        attributeName: string
        comment: string
        belongCandidateId: number
      }[]
    >
  >(url)
}
/**
 * 根据Id获取核心本体属性
 * @param treeId
 * @returns
 */
export const getCoreAttributeById = (treeId?: number) => {
  const url = `/api/coreOntology/getAttribute/${treeId}`
  return requestJavaAPI.get<
    AxiosResponseType2<
      {
        id: number
        classId: number
        className: string
        attributeName: string
        comment: string
        belongCandidateId: number
      }[]
    >
  >(url)
}
/**
 * 获取核心本体类别
 * @param id
 * @returns
 */
export const getCoreRelationsById = (id: number) => {
  const url = `/api/coreOntology/getGraphEdgeByClassId?classId=${id}`
  return requestJavaAPI.get<AxiosResponseType2<string[]>>(url)
}
/**
 * 添加候选本体属性
 * @param data
 * @returns
 */
export const addAttribute = (data: {
  attributeName: string
  belongCandidateId?: number
  classId?: number
  comment: string
}) => {
  const url = `/api/candidateOntology/addAttribute`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}

/**
 * 添加核心本体属性
 * @param data
 * @returns
 */
export const addCoreAttribute = (data: { attributeName: string; classId?: number; comment: string }) => {
  const url = `/api/coreOntology/addAttribute`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 删除属性
 * @param attibuteId
 * @returns
 */
export const deleteAttribute = (attibuteId: number) => {
  const url = `/api/candidateOntology/deleteAttribute/${attibuteId}`
  return requestJavaAPI.delete<AxiosResponseType2<unknown>>(url)
}
/**
 * 删除核心本体属性
 * @param attibuteId
 * @returns
 */
export const deleteCoreAttribute = (attibuteId: number) => {
  const url = `/api/coreOntology/deleteAttribute/${attibuteId}`
  return requestJavaAPI.delete<AxiosResponseType2<unknown>>(url)
}
/**
 * 获取核心本体树
 * @returns
 */
export const getCoreOntologyTreeData = () => {
  const url = `/api/coreOntology/getTreeData`
  return requestJavaAPI.get<AxiosResponseType2<TreeNode>>(url)
}
/**
 * 获取核心本体节点
 * @returns
 */
export const getCoreOntologyNodes = () => {
  const url = `/api/coreOntology/getGraphNode`
  return requestJavaAPI.get<AxiosResponseType2<OntologyNode[]>>(url)
}
/**
 * 获取核心本体树
 * @returns
 */
export const getCoreOntologyData = () => {
  const url = `/api/coreOntology/getOntologyData`
  return requestJavaAPI.get<AxiosResponseType2<TreeNode[]>>(url)
}
/**
 * 获取核心本体关系
 * @returns
 */
export const getCoreOntologyEdges = () => {
  const url = `/api/coreOntology/getGraphEdge`
  return requestJavaAPI.get<AxiosResponseType2<OntologyEdge[]>>(url)
}
/**
 * 生成候选本体
 * @param data
 * @returns
 */
export const generateOntology = (data: { name: string; creatorName: string; comment: string }) => {
  const url = `/api/candidateOntology/addCandidateOntology`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 候选本体转换
 * @param data
 * @returns
 */
export const structuredDataToOntology = (name: string) => {
  const url = `/api/candidateOntology/structuredDataToOntology/${name}`
  return requestJavaAPI.get<AxiosResponseType2<unknown>>(url)
}
/**
 * 获取本体类
 * @returns
 */
export const getGenerateOntologyClass = () => {
  const url = `/api/bigdata/getClass`
  return requestJavaAPI.get<AxiosResponseType2<OntologyClass[]>>(url)
}
/**
 * 获取本体关系
 * @returns
 */
export const getGenerateOntologyRelation = () => {
  const url = `/api/bigdata/getRelation`
  return requestJavaAPI.get<AxiosResponseType2<OntologyRelation[]>>(url)
}
/**
 * 获取本体属性
 * @returns
 */
export const getGenerateOntologyAttribute = () => {
  const url = `/api/bigdata/getAttribute`
  return requestJavaAPI.get<AxiosResponseType2<OntologyAttribute[]>>(url)
}
/**
 * 合并候选本体到核心本体
 * @returns
 */
export const mergeOntology = (data: {
  beMergedClassId: number
  candidateOntologyId: number
  coreOntologyClassId: number
}) => {
  const url = `/api/coreOntology/mergeOntology?beMergedClassId=${data.beMergedClassId}&candidateOntologyId=${data.candidateOntologyId}&coreOntologyClassId=${data.coreOntologyClassId}`
  return requestJavaAPI.put<AxiosResponseType2<unknown>>(url, data)
}
/**
 * 候选本体与候选本体融合
 * @param candidateOntologyIdList
 * @param name
 * @param creatorName
 * @param comment
 * @returns
 */
export const mergeOntologyOfCandidate = (
  candidateOntologyIdList: number[],
  name: string,
  creatorName: string,
  comment: string
) => {
  const url = `/api/candidateOntology/mergeCandidateOntologiesToNewCandidateOntology`
  return requestJavaAPI.put<AxiosResponseType2<unknown>>(
    url,
    {
      candidateOntologyIdList: candidateOntologyIdList.join(','),
      name: name,
      creatorName: creatorName,
      comment: comment,
    },
    {
      'Content-Type': 'multipart/form-data',
    }
  )
}
