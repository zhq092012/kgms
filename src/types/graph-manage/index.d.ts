//候选图谱
export interface TGraphData {
  changeTime: null | string
  comment: string
  createTime: null | string
  creator: string
  id: number
  name: string
  source: string
  status: string
}
//六元组
export interface SixGraphTuple {
  candidateId: number
  candidateName: string
  head: string
  headProperties?: Record<string, string> | string
  headCategory: string
  id: number
  relation: string
  status: string
  tail: string
  tailProperties?: Record<string, string> | string
  tailCategory: string
  time: number
  source: string
}

export interface SixTupleFromDB {
  head: string
  headCategory: string
  relation: string
  tail: string
  tailCategory: string
  time: number
}
export interface MergeCache {
  head: string
  head_category: string
  head_from: string
  id: number
  operation: string
  relation: string
  score: number
  tail: string
  tail_category: string
  tail_from: string
  time: number[]
}

export interface CompleteCache extends SixGraphTuple {
  head: string
  head_category: string
  id: number
  rel: string
  tail: string
  tail_category: string
  time: any
}
export interface ConflictSixTuple extends SixGraphTuple {
  detect_time: string
  res: string
}
export interface SixGraphCountInfo {
  candidateId: number | null
  entityCount: number
  id: number
  relationCount: number
  relationTypeCount: number
  tripleCount: number
}
export interface EntitySimilarity {
  id?: number
  from: string
  fromId: number
  sim: number
  to: string
  toId?: number
}
// 文本抽取六元组
export interface SixTuple_1 {
  head: string
  head_typ: string
  id?: number
  rel: string
  tail: string
  tail_typ: string
  time?: string
}
export interface SixTuple_2 {
  [key: string]: any
  key: string | number
  head: string
  head_ds?: number
  head_db?: string
  head_tb?: string
  head_type?: string
  head_type_ds?: number
  head_type_db?: string
  head_type_tb?: string
  rel: string
  rel_ds?: number
  rel_db?: string
  rel_tb?: string
  tail: string
  tail_ds?: number
  tail_db?: string
  tail_tb?: string
  tail_type?: string
  tail_type_ds?: number
  tail_type_db?: string
  tail_type_tb?: string
  time?: string
  time_ds?: number
  time_db?: string
  time_tb?: string
}
export interface SixTuple {
  head: string
  headProperties?: Record<string, any>
  head_type: string
  id?: number | string
  rel: string
  tail: string
  tailProperties?: Record<string, any>
  tail_type: string
  time?: string | number
  properties?: Record<string, any>
}
export interface VersionData {
  name: string
  submit_time: number
  submitted_by: string
  synchronization: number
  version_number: string
}
export interface PredictResult {
  head: string
  head_typ: string
  rel: string
  tail?: string | null
  tail_typ?: string | null
  predictTable?: any[]
}
export interface RelationError {
  error_status: number
  error_typ: number
  head: string
  head_typ: string
  rel: string
  tail: string
  tail_typ: string
  time?: string
}
export interface RelationErrorOfAlgorithm {
  abnormal_score: number[]
  error_status: number
  error_typ: number
  head: string
  head_typ: string
  rel: string
  tail: string
  tail_typ: string
}
export interface RelationErrorSubmitted {
  abnormal_score: number[]
  error_status: number
  error_typ: number
  head: string
  head_new: string
  head_typ: string
  head_typ_new: string
  rel: string
  rel_new: string
  tail: string
  tail_new: string
  tail_typ: string
  tail_typ_new: string
  update_form: number
}
export interface EvaluationResult {
  error_typ: number
  head: string
  head_new: string
  head_typ: string
  head_typ_new: string
  pointer: RelationError | RelationErrorOfAlgorithm
  rel: string
  rel_new: string
  rel_radio: number
  tail: string
  tail_new: string
  tail_typ: string
  tail_typ_new: string
  update_form: number
}
interface CoreKG {
  head: string
  headProperties?: Record<string, string>
  headType: string
  relation: string
  tail: string
  tailProperties?: Record<string, string>
  tailType: string
  time: string
  version?: string
  properties?: Record<string, string>
}
/**
 * 任务抽取结果
 */
export interface TaskResult {
  nodes: {
    id: number
    name: string
    category: string
    labels: string[]
    time: string
    properties: Record<string, string>
  }[]
  relationships: {
    id: number
    properties: Record<string, string>
    source: number
    target: number
    time: string
    type: string
  }[]
}
/**
 *  paython 文本抽取结果
 */
interface Paython_Text_ExtractResult {
  id: string
  children: string[]
  parent: []
  text: string
  file_id: number
  text_id: number
  template_id: string
  status: string
  result: {
    raw: string
    cleaned: string
  }
  error_message: string
  created_at: string
  updated_at: string
}
/**
 * paython 文档抽取结果
 */
interface Paython_Document_ExtractResult {
  id: string
  children: string[]
  parent: string[]
  text: string
  file_id: string | number
  text_id: string | number
  template_id: string
  status: string
  result: {
    raw: string
    cleaned: string
  }
  error_message: string
  created_at: string
  updated_at: string
}
// 文档抽取模板
interface Prompts {
  prompt_id: string
  name: string
  description: string
  system_prompt: string
  user_template: string
  created_at?: string
  updated_at?: string
  schemas?: Schemas[]
  schema_ids: string[]
}
interface Schemas {
  schema_id: string
  name: string
  description: string
  created_at?: string
  updated_at?: string
  entity_rules: [
    {
      entity_type: string
      extraction_pattern: string
      example: string
    },
  ]
  relation_rules: [
    {
      relation_type: string
      subject_type: string
      object_type: string
      extraction_pattern: string
      example: string
    },
  ]
  property_rules: [
    {
      property_name: string
      property_type: string
      description: string
      example: string
    },
  ]
}
interface ExtractTask {
  id: string
  children?: string[]
  parent: []
  text: string
  children_sum: number
  is_grandparent: boolean
  file_id: string | number
  text_id: string | number
  template_id: string
  file_name: string
  template_name: string
  status: string
  result: {
    results: string
  }
  error_message: string
  created_at: string
  updated_at: string
}
// 图节点属性
export interface INodeProps {
  title: string //标题
  imgs?: any[] //图片路径
  videos?: string[] //视频路径
  audios?: string[] //音频路径
  introduce?: string //简介
  tags?: string[] //关键词
  properties?: Record<string, string>
}
// 核心图谱检索结果类型
export interface CoreGraphSearchResult {
  paths: string[][]
  edges: {
    head: string
    head_type: string
    relation: string
    tail: string
    tail_type: string
  }[]
  depth: number
  return_count: number
}
