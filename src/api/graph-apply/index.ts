import type { GraphProcess, InferencedSixtuples, ThemeGraph_1, ThemeGraphCreateResult } from '@/types/graph-apply'
import type { AxiosResponsePython, AxiosResponseType2 } from '@/types/http'
import type { TreeNode } from '@/types/ontology-manage'
import { requestJavaAPI, requestPythonAPI } from '@/utils/http/request'

/**
 * 获取主题图谱列表
 * @returns
 */
export const getThemeGraphList = () => {
  const url = `/pythonApi/get_theme_kg_summary`
  return requestPythonAPI.post<AxiosResponsePython<{ list: ThemeGraph_1[]; total: number }>>(url)
}
/**
 * 创建主题图谱
 * @returns
 */
export const createThemeGraph = (data: {
  types: string[]
  relations: string[]
  creater_version: string
  description: string
  theme_name: string
}) => {
  const url = `/pythonApi/create_multitheme_kg`
  return requestPythonAPI.post<AxiosResponsePython<ThemeGraphCreateResult[]>>(url, data)
}
/**
 * 获取主题图谱详情
 * @param theme_name
 * @returns
 */
export const getThemeGraphDetail = (theme_name: string, query_version: string = 'v1', size: number) => {
  const url = `/pythonApi/get_theme_kg_detail_nodes`
  return requestPythonAPI.post<
    AxiosResponsePython<{
      theme_name: string
      version: string
      description: string
      projection: {
        head: string
        head_properties: string
        head_type: string
        relation: string
        tail: string
        tail_properties: string
        tail_type: string
        core_time: string
        core_version: string
        projection_type: string
      }[]
      rule_types: []
      rule_relations: []
    }>
  >(url, {
    theme_name,
    query_version,
    size,
  })
}
/**
 * 获取推理数据
 */
export const getThemeGraphReason = (theme_name: string, query_version: string = 'v1', size: number) => {
  const url = `/pythonApi/get_theme_kg_details`
  return requestPythonAPI.post<
    AxiosResponsePython<{
      theme_name: string
      version: string
      description: string
      theme_info: {
        id: number
        theme_name: string
        description: string
        theme_rule: string
        version: string
        created_at: string
        updated_at: string
      }
      theme_tuples: {
        head: string
        head_type: string
        head_properties: string
        relation: string
        tail: string
        tail_properties: string
        tail_type: string
        core_time: string
        core_version: string
      }[]
      rule_types: string[]
      rule_relations: []
      theme_api?: string
      theme_api_full?: string
    }>
  >(url, {
    theme_name,
    query_version,
    size,
  })
}
/**
 * 主题图谱推理
 * @param theme_name
 * @returns
 */
export const themeKgInfer = (theme_name: string, query_version: string = 'v1') => {
  const url = `/pythonApi/infer_theme_kg`
  return requestPythonAPI.post<
    AxiosResponsePython<{
      theme_name: string
      version: string
      description: string
      theme_info: {
        id: number
        theme_name: string
        description: string
        theme_rule: string
        version: string
        created_at: string
        updated_at: string
      }
      theme_tuples: [
        {
          head: string
          head_type: string
          head_properties: string
          relation: string
          tail: string
          tail_properties: string
          tail_type: string
          inferred: boolean
          infer_time: string
        },
      ]
      rule_types: string[]
      rule_relations: []
    }>
  >(url, {
    theme_name,
    query_version,
  })
}
/**
 * 主题图谱推理详情
 * @param theme_name
 * @param query_version
 * @returns
 */
export const themeKgInferDetail = (theme_name: string, query_version: string = 'v1') => {
  const url = `/pythonApi/get_theme_infer_details`
  return requestPythonAPI.post<
    AxiosResponsePython<{
      theme_name: string
      version: string
      description: string
      theme_info: {
        id: number
        theme_name: string
        description: string
        theme_rule: string
        version: string
        created_at: string
        updated_at: string
      }
      infer_tuples: [
        {
          id: number
          head: string
          head_type: string
          head_properties: string
          relation: string
          tail: string
          tail_properties: string
          tail_type: string
          inferred: boolean
          infer_time: string
        },
      ]
      rule_types: string[]
      rule_relations: []
    }>
  >(url, {
    theme_name,
    query_version,
  })
}
/**
 * 删除主题图谱推理
 * @param theme_name
 * @param query_version
 * @returns
 */
export const deleteThemeKgInfer = (theme_names: string[], query_version: string = 'v1') => {
  const url = `/pythonApi/delete_theme_infer`
  return requestPythonAPI.post<AxiosResponsePython<any>>(url, {
    theme_names,
    query_version,
  })
}
/**
 * 更新主题图谱推理
 * @param theme_name
 * @param query_version
 * @returns
 */
export const updateThemeKgInfer = (data: { update_tuples: Partial<InferencedSixtuples>[] }) => {
  const url = `/pythonApi/update_theme_infer`
  return requestPythonAPI.post<AxiosResponsePython<any>>(url, data)
}

/**
 * 删除主题图谱
 * @param theme_name
 * @returns
 */
export const deleteThemeGraph = (theme_names: string[], query_version: string = 'v1') => {
  const url = `/pythonApi/delete_theme_kg`
  return requestPythonAPI.post<AxiosResponsePython<{ theme_names: string[] }>>(url, {
    theme_names,
  })
}
/**
 * 根据tag 获取主题图谱
 * @param data
 * @returns
 */
export const getThemeGraphByTag = (data: { types: string[]; relations: string[]; theme_name: string }) => {
  const url = `/pythonApi/preview_theme_type_rel`
  return requestPythonAPI.post<AxiosResponsePython<ThemeGraphCreateResult[]>>(url, data)
}
/**
 * 主题图谱分析
 */
export const themeGraphAnalysis = (data: { theme_name: string; query_version?: string }) => {
  const url = `/pythonApi/analyze_theme_kg`
  return requestPythonAPI.post<
    AxiosResponsePython<{
      centrality: Record<string, number>
      scaled_cluster: Record<string, number>
      clustering_coefficient: Record<string, number>
      scaled_centrality_log: Record<string, number>
      theme_name: string
      version: string
    }>
  >(url, data)
}
/**
 * 获取主题图谱树
 * @param data
 * @returns
 */
export const getThemeGraphTree = (data: { theme_name: string; creater_version?: string }) => {
  const url = `/pythonApi/get_theme_onto_all`
  return requestPythonAPI.post<
    AxiosResponsePython<{
      theme_name: string
      version: string
      theme_info: {
        id: number
        theme_name: string
        description: string
        theme_rule: string
        version: string
        created_at: string
        updated_at: string
      }
      rule_types: string[]
      rule_relations: string[]
      unique_types: string[]
      unique_relations: string[]
      core_onto_class: TreeNode[]
    }>
  >(url, data)
}
/**
 * 保存主题图谱快照
 * @param data
 * @returns
 */
export const saveThemeGraphSnaps = (data: { theme_name: string; base64_data: string }) => {
  const url = `/pythonApi/theme_base64_get`
  return requestPythonAPI.post<AxiosResponsePython<any>>(url, data)
}
/**
 * 保存推理
 * @param data
 * @returns
 */
export const saveThemeGraphReasoning = (data: { theme_name: string; query_version: string }) => {
  const url = `/pythonApi/theme_infer_to_core`
  return requestPythonAPI.post<AxiosResponsePython<any>>(url, data)
}
/**
 * 获取画像所有的国家
 * @returns
 */
export const getEquipmentCountryList = () => {
  const url = `/api/track/plane/country`
  return requestJavaAPI.get<AxiosResponseType2<string[]>>(url)
}

export const saveOrUpdateGraphProcess = (data: GraphProcess) => {
  const url = `/api/graphFlow/saveOrUpdate`
  return requestJavaAPI.post<AxiosResponseType2<string>>(url, data)
}
export const getGraphProcessList = () => {
  const url = `/api/graphFlow/list`
  return requestJavaAPI.get<AxiosResponseType2<GraphProcess[]>>(url)
}
export const getGraphProcessById = (id: string) => {
  const url = `/api/graphFlow/getById?_id=${id}`
  return requestJavaAPI.get<AxiosResponseType2<GraphProcess>>(url)
}
export const getCadidateGraphCount = () => {
  const url = `/api/graphFlow/candidateKgCount`
  return requestJavaAPI.get<AxiosResponseType2<number>>(url)
}
/**
 * 判断候选图谱是否已质检
 * @param id
 * @returns
 */
export const isQualityCandidateKG = (id: number) => {
  const url = `/api/candidateKg/judgeCheckStatus?candidateId=${id}`
  return requestJavaAPI.get<AxiosResponseType2<boolean>>(url)
}
/**
 *  更新流程临时表Id
 */
export const updateProgressTemporaryTable = (id: string) => {
  const url = `/api/graphFlow/updateTempFlow`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, id, { 'Content-Type': 'text/plain' })
}
