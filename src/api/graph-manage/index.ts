import type {
  IProject,
  IProjectCreateForm,
  IProjectDetail,
  IProjecteditForm,
  IProjectLayout,
} from '@/types/graph-apply'
import type { AxiosResponseType } from '@/types/http'
import { requestAPI, requestNewAPI } from '@/utils/http/request'

/**
 *  获取项目列表
 * @param data
 * @returns
 */
export const getProjectList = (data: { name: string }, page: number, page_size: number) => {
  const url = `/api/system/project/list?page=${page}&size=${page_size}`
  return requestAPI.post<AxiosResponseType<IProject[]>>(url, data)
}
/**
 * 新增项目
 * @param data
 * @returns
 */
export const createProject = (data: IProjectCreateForm) => {
  return requestAPI.post<AxiosResponseType<IProject>>('/api/system/project/', data)
}
/**
 * 更新项目
 * @param data
 * @returns
 */
export const updateProject = (data: Partial<IProjecteditForm>) => {
  return requestAPI.put<AxiosResponseType<IProjectDetail>>('/api/system/project/', data)
}

/**
 * 根据Id查询项目
 * @param params
 * @returns
 */
export const getProjectById = (params: Record<string, number>) => {
  return requestAPI.get<AxiosResponseType<IProjectDetail>>('/api/system/project/detail', params)
}
/**
 * 根据Id删除项目
 * @param params
 * @returns
 */
export const deleteProjectById = (projectId: number) => {
  const path = `new/delete_proj`
  return requestNewAPI.post<AxiosResponseType<IProject>>(path, { project_id: projectId })
}

/**
 * 获取项目操作列表
 * @returns
 */
export const getProjectFunctionList = () => {
  return requestAPI.post('/api/system/project/function')
}
/**
 * 获取项目布局
 * @param param
 * @returns
 */
export const getProjectLayout = (param: { project_id: number }) => {
  return requestAPI.get<AxiosResponseType<IProjectLayout>>('/api/system/project/layout', param)
}
/**
 * 更新项目布局
 * @param data
 * @returns
 */
export const updateProjectLayout = (data: { project_id: number; layout: [null] }) => {
  return requestAPI.put<AxiosResponseType<IProjectLayout>>('/api/system/project/layout', data)
}
/**
 * 重置项目布局
 * @param data
 * @returns
 */
export const resetProjectLayout = (data: { project_id: number; layout_key: number }) => {
  return requestAPI.post<AxiosResponseType<IProjectLayout>>('/api/system/project/reset_layout', data)
}

/***********************************************图谱统计信息***************************************************** */
/**
 * 获取单日新增节点统计
 * @param id 项目Id
 */
export const getDailyNodeCount = (id: number) => {
  return requestNewAPI.get(`/new/project/${id}/nodes/daily_count`)
}
/**
 * 获取单日新增边统计
 * @param id 项目Id
 */
export const getDailyEdgeCount = (id: number) => {
  return requestNewAPI.get(`/new/project/${id}/edges/daily_count`)
}
/**
 * 获取单日新统计
 * @param id 项目Id
 */
export const getDailyAllCount = (id: number) => {
  return requestNewAPI.get(`/new/project/${id}/all_count`)
}
/**
 * 保存项目详情
 * @param data
 * @returns
 */
export const mapSave = (project_id: number) => {
  const path = `/new/map_and_save?project_id=${project_id}`
  return requestNewAPI.post(path)
}

/**
 * 获取下载模板
 */
export const getTemplate = () => {
  return requestAPI.get(`/api/system/template/`)
}
/**
 * 获取字段类型
 */
export const getFieldType = () => {
  return requestAPI.get(`/api/system/current/field_type`)
}

/**
 * 节点搜索
 */
export const searchNode = (data: any) => {
  return requestNewAPI.post<AxiosResponseType<unknown>>(`/new/project/nodes/search`, data)
}
/**
 * 添加节点
 * @param data
 * @returns
 */
export const addNdoe = (data: { ontology_id: number; stmt: { 名称: string } }) => {
  return requestAPI.post<unknown>(`/api/amber/vertex/`, data)
}

/**
 *  社群发现
 * @param data
 * @returns
 */
export const communityApi = (data: {
  edges_list: { dst_id: string; rank: number; src_id: string; type: string }[]
  weight: boolean
}) => {
  return requestAPI.post<{ combo: number; id: string }[]>(`/api/algorithm/community/`, data)
}

export interface ResponseExpandRelaion {
  edge_list: {
    create_date: string
    dst_id: string
    label: string
    properties: {
      text_argm: string | null
      type_type: string | null
    }
    rank: number
    src_id: string
  }[]
  vertex_list: { name: string; properties: {}; type: string; vertex_id: string }[]
}
/**
 * 节点拓展
 * @param data
 * @returns
 */
export const expandRelation = (data: {
  direct: string
  project_id: string
  vertex_ids: string
  edge_type?: string[]
  steps?: number
}) => {
  return requestNewAPI.post<AxiosResponseType<ResponseExpandRelaion>>(`/new/project/edges/expand_relation_name`, data)
}

/**
 * 最短路径
 * @param data
 * @returns
 */

export const findShortestPath = (data: {
  dst_vid: string
  edge_type: any[]
  project_id: string
  src_vid: string
  steps: number
}) => {
  return requestAPI.post<AxiosResponseType<ResponseExpandRelaion>>(`/api/amber/path/find_shortest_path`, data)
}
/**
 * 节点推理
 * @param data
 */
export const nodeLogic = (data: { project_id: string; relation_name: string; start_node_name: string }) => {
  const url = `/new/predict`
  return requestNewAPI.post<{ edge_list: any; message: string; score_list: any; vertex_list: any }>(url, data)
}
