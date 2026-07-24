/**
 * 北航本体管理
 */
import type { IGraphEdge, IGraphNode } from '@/types/graph-apply'
import type { AxiosResponseType } from '@/types/http'
import { requestAPI } from '@/utils/http/request'

/**
 * 创建本体
 * @param data
 * @returns
 */
export const createOntology = (data: Partial<IGraphNode>) => {
  return requestAPI.post<AxiosResponseType<unknown>>(`/api/system/ontology/`, data)
}
/**
 * 修改本体
 * @param data
 * @returns
 */
export const updateOntology = (data: Partial<IGraphNode>) => {
  return requestAPI.put<AxiosResponseType<unknown>>(`/api/system/ontology/`, data)
}
/**
 * 删除本体
 * @param data
 * @returns
 */
export const deleteOntology = (ontology_id: number) => {
  const url = `/api/system/ontology/?ontology_id=${ontology_id}`
  return requestAPI.delete<AxiosResponseType<unknown>>(url)
}
/**
 * 创建关系
 * @param data
 * @returns
 */
export const createRelation = (data: Partial<IGraphEdge>) => {
  return requestAPI.post<AxiosResponseType<unknown>>(`/api/system/relation/`, data)
}
/**
 * 更新关系
 * @param data
 * @returns
 */
export const updateRelation = (data: Partial<IGraphEdge>) => {
  return requestAPI.put<AxiosResponseType<unknown>>(`/api/system/relation/`, data)
}
/**
 * 删除关系
 * @param data
 * @returns
 */
export const deleteRelation = (data: { id: number }) => {
  return requestAPI.delete<AxiosResponseType<unknown>>(`/api/system/relation/`, data)
}
