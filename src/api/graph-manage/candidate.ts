import type { AxiosResponsePage, AxiosResponseType2 } from '@/types/http'
import { requestAgentAPI, requestBlendAPI, requestDNDX, requestJavaAPI } from '@/utils/http/request'
// 候选融合
/**
 * 加载数据
 * @returns
 */
export const loadCandidateData = (data: { candidateIdList: number[] }) => {
  const url = `/load_data`
  return requestBlendAPI.post<{
    message: '数据加载成功'
    relations_count: 24
    entities_count: 18
  }>(url, data)
}
/**
 * 预筛选实体
 * @returns
 */
export const preScreenEntities = (data: { threshold_partial: number; threshold_ratio: number }) => {
  const url = `/prescreen_entities`
  return requestBlendAPI.post<Record<string, string>>(url, data)
}
/**
 * 实体对齐
 * @param data
 * @returns
 */
export const entityAlignment = (data: {
  candidate_entity_pairs: Record<string, string>
  confidence_threshold: number
}) => {
  const url = `/entity_alignment`
  return requestBlendAPI.post<{
    fused_entities: Record<string, string>
    uncertain_entity_pairs: {
      candidate_entity: string
      core_entity: string
      is_same_entity: string
      confidence: number
      reason: string
    }[]
  }>(url, data)
}
/**
 * 处理不确定实体对
 * @param data
 * @returns
 */
export const handleUncertainEntities = (data: { dealed_entities_pairs: Record<string, string> }) => {
  const url = `/deal_uncertain_entity`
  return requestBlendAPI.post<Record<string, string>>(url, data)
}
/**
 * 属性冲突融合
 * @param data
 * @returns
 */
export const attrConflictBlend = (data: { confidence_threshold: number }) => {
  const url = `/attributes_conflict_deal`
  return requestBlendAPI.post<{
    issues: {
      entity_name: string
      entity_type: string
      attribute_name: string
      attribute_values: any[]
      llm_suggestion: string
    }[]
    updated_attributes: Record<string, Record<string, string>>
  }>(url, data)
}
/**
 * 处理属性冲突
 * @param data
 * @returns
 */
export const handleAttrConflict = (data: {
  dealed_attributes: {
    entity_name: string
    entity_type: string
    attribute_name: string
    final_value: string
  }[]
}) => {
  const url = `/deal_uncertain_attributes`
  return requestBlendAPI.post<
    {
      entity_name: string
      entity_type: string
      attribute_name: string
      final_value: string
    }[]
  >(url, data)
}
/**
 * 关系冲突融合
 * @param data
 * @returns
 */
export const relationConflictBlend = (data: { confidence_threshold: number }) => {
  const url = `/relations_conflict_deal`
  return requestBlendAPI.post<{
    issues: any[]
    updated_relations: {
      head: string
      head_type: string
      relation: string
      tail: string
      tail_type: string
      head_properties: Record<string, string>
      tail_properties: Record<string, string>
      candidateId: number
    }[]
  }>(url, data)
}
/**
 * 处理关系冲突
 * @param data
 * @returns
 */
export const handleRelationConflict = (data: {
  dealed_relations: {
    head: string
    head_type: string
    tail: string
    tail_type: string
    final_relation: string
  }[]
}) => {
  const url = `/deal_uncertain_relations`
  return requestBlendAPI.post<{
    relations: {
      head: string
      head_type: string
      relation: string
      tail: string
      tail_type: string
      head_properties: Record<string, string>
      tail_properties: Record<string, string>
      candidateId: number
    }[]
  }>(url, data)
}
/**
 * 候选融合最终写入数据库
 * @param data
 * @returns
 */
export const candidateKgBlend = (data: {
  relations: {
    head: string
    head_type: string
    relation: string
    tail: string
    tail_type: string
    head_properties: Record<string, string>
    tail_properties: Record<string, string>
    candidateId: number
  }[]
  candidateName: string
  candidateComment: string
}) => {
  const url = `/api/candidateKg/merge`
  return requestJavaAPI.post<AxiosResponseType2<unknown>>(url, data)
}
// 东南大学（查询拆分文件结果）
export const getFilesFagments = (data: { fileIds: number[]; keyword: string; pageNum: number; pageSize: number }) => {
  const url = `/api/extractChunk/query`
  return requestJavaAPI.post<
    AxiosResponsePage<
      {
        chunkText: string
        chunkKeywords: string[]
        sourceId: number
        sourceName: string
      }[]
    >
  >(url, data)
}

// 图谱应用--事件抽取
export const extractEvents = (
  data: {
    content: string
    metadata: {
      filename: string
      date: string
      source: string
      keywords: string[]
    }
  }[]
) => {
  const url = `/api/military/process/chunk`
  return requestAgentAPI.post<
    {
      id: number
      head: string
      head_category: string
      tail: string
      relation: string
      tail_category: string
      time: string
    }[]
  >(url, data)
}
// 东南大学抽取
export const extractDNDX = (data: {
  sharding: { id: number; content: string; source: string; title: string }[]
  uuid: string
}) => {
  const url = `/callback/sharding`
  return requestDNDX.post(url, data)
}
