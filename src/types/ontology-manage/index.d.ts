export interface TreeNode {
  id: number
  parentId: number | null
  belongCandidateId: number
  name?: string
  children?: TreeNode[]
}

export interface OntologyEdge {
  id: number
  belongCandidateOntologyId: number
  headClassId: number
  headClassName: string
  relationId: number | null
  relationName: string
  tailClassId: number
  tailClassName: string
}
export interface OntologyNode extends TreeNode {}

interface OntologyClass {
  createdAt: number
  detail: string
  id: string
  name: string
  parentId: string
}
interface OntologyRelation {
  createdAt: number
  detail: null | number | string
  endId: string
  id: string
  name: string
  startId: string
}
interface OntologyAttribute {
  classId: string
  createdAt: number
  detail: string
  id: string
  name: string
  valueType: string
}

interface CandidateOntology {
  mergeStatus?: number //0 未合并 1 已合并
  changeTime: number
  comment: string
  createTime: number
  creatorName: string
  id: number
  name: string
}
