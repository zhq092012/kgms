import { TreeNode } from './../ontology-manage/index.d'
import type { IEdge, INode } from '@antv/g6'
/**
 * 项目
 */
export interface IProject {
  id: number
  zh_name: string
  en_name: string
  describe: string
  create_time: string
  update_time: string
  theme: string
  /**重点快照 */
  principal: number
  settings: {
    style: StylePropertyMap
    control: [
      {
        function: string
        display: boolean
        name: string
      },
    ]
  }
  time_axis: boolean
  position_axis: boolean
}

export type IProjectCreateForm = Pick<IProject, 'zh_name' | 'en_name' | 'describe'> & {
  data_source_type?: string
  data_source_id: string
}
export type IProjecteditForm = Pick<IProject, 'id' | 'zh_name' | 'en_name' | 'describe' | 'principal'>
// 节点属性表
export interface NodeTableProps {
  id?: number
  zh_name: string
  en_name: string
  type: string
  unit: string
  length: number
  describe: string
  is_null: boolean
  is_zh: boolean
}
export interface NodeStyleProps {
  size: number
  color: string
  border_color: string
  border_width: number
  show_text: boolean
  text_position: string
  text_color: string
  show_icon: boolean
  icon: string
}

/**
 * 本体Form
 */
export interface OntologyAdd {
  id?: number
  zh_name: string
  en_name: string
  style: Record<string, any>
}

// 实体类型
export interface IGraphNode extends INode {
  id: number
  project_id: number
  zh_name: string
  en_name: string
  parameters: NodeTableProps[]
  describe: string
  style: Partial<NodeStyleProps>
}
// 关系类型
export interface IGraphEdge extends IEdge {
  id: number
  project_id: number
  name: string
  ontology_src_name?: number
  ontology_sid: number
  ontology_dst_name?: number
  ontology_did: number

  type: string
  type_list: []
  style: {}
  parameters: NodeTableProps[]
}
// 项目详情
export interface IProjectDetail {
  id: number
  zh_name: string
  en_name: string
  describe: string
  create_time: string
  update_time: string
  theme: string
  principal: number
  settings: {
    style: {}
    control: [
      {
        function: string
        display: boolean
        name: string
      },
    ]
  }
  time_axis: boolean
  position_axis: boolean
  ontology_list: IGraphNode[]
  relation_list: IGraphEdge[]
  data_source_id: number
  data_source_name: string
}

export interface IProjectLayout {
  update_time: string
  id: number
  layout: [
    {
      label: string
      key: string
      layout: {}
    },
  ]
  is_delete: boolean
  create_time: string
  project_id: number
}
interface ThemeGraph_1 {
  theme_name: string
  theme_versions: [
    {
      base64_data: string
      theme_name: string
      version: string
      description: string
      created_by: string
      created_at: string
      updated_at: string
      record_count: number
      node_count: number
      type_count: number
      relation_count: number
      rule_types: string[]
      rule_relations: string[]
      theme_types: string[]
      theme_relations: string[]
    },
  ]
}
/**
 * 主题图谱
 */
interface ThemeGraph {
  version: string
  description: string
  theme_name: string
  created_by: string
  created_at: string
  updated_at: string
  record_count: number
  node_count: number
  type_count: number
  relation_count: number
  theme_time: string
  theme_types: string[]
  theme_relations: string[]
}
interface ThemeGraphCreateResult {
  head: string
  head_properties: string
  head_type: string
  relation: string
  tail: string
  tail_properties: string
  tail_type: string
  core_time?: string
  core_version?: string
  projection_type?: string
}

export interface ThemeVersion {
  theme_info: {
    id: number
    theme_name: string
    description: string | null
    theme_rule: string
    version: string
  }
  rule_types: string[]
  rule_relations: any
  rule_onto: {
    id: number
    class_name: string
    parent_id: number
  }[]
  unique_types: string[]
  unique_relations: string[]
  core_onto_class: TreeNode[]
}
export interface ThemeGraphDetail_Version {
  theme_info: {
    id: number
    theme_name: string
    description: string
    theme_rule: string
    version: string
    created_at: string
    updated_at: string
  }
  theme_tuples: ThemeGraphCreateResult[]
}
export interface ThemeGraphQuestionRecord {
  question: string
  answer: string
  time: string
  graphName: string
}
export interface InferencedSixtuples {
  id?: number
  head: string
  head_type: string
  relation: string
  tail: string
  tail_type: string
  inferred?: boolean
  infer_time?: string
}
export interface EquipmentListItem {
  content: {
    _id: string
    name: string
    manufacture: null
    image: string
    introduction: null | string
    firstFlightDate: null
    rdDep: null
    aerodynamicConfiguration: null
    engineNum: null
    attention: null
    flySpeed: null
    crew: null
    planeLength: null
    wingspan: null
    planeHeight: null
    engine: null
    maxFlySpeed: null
    maxRange: null
    bigType: string
    type: string
    serveTime: null
    retireTime: null
    maxFlyWeight: null
    weight: null
    proDept: null
    background: null
    price: null
    fixTime: null
    combatRadius: null
    ceiling: null
    weaponSystems: null
    reconnaissanceCapability: null
    technicalGrade: null
    useCase: null
  }[]
  pageable: {
    sort: {
      empty: boolean
      sorted: boolean
      unsorted: boolean
    }
    offset: number
    pageNumber: number
    pageSize: number
    unpaged: boolean
    paged: boolean
  }
  totalPages: number
  totalElements: number
  last: boolean
  number: number
  size: number
  sort: {
    empty: boolean
    sorted: boolean
    unsorted: boolean
  }
  numberOfElements: number
  first: boolean
  empty: boolean
}
export interface EquipmentBase {
  _id: string
  name: string
  manufacture: string
  image: string
  introduction: string
  firstFlightDate: string
  rdDep: string
  aerodynamicConfiguration: string
  engineNum: string
  attention: string
  flySpeed: string
  crew: string
  planeLength: string
  wingspan: string
  planeHeight: string
  engine: string
  maxFlySpeed: string
  maxRange: string
  bigType: string
  type: string
  serveTime: string
  retireTime: null
  maxFlyWeight: string
  weight: string
  proDept: string
  background: string
  price: string
  fixTime: string
  combatRadius: string
  ceiling: string
  weaponSystems: {
    weaponBigType: string
    weaponType: string
    weaponName: string
    image: string
  }[]
  reconnaissanceCapability: {
    radarName: string
    radarImage: string
    radarArea: string
    sensor: string
    ew: string
    infraredSignal: string
  }
  technicalGrade: null
  useCase: null
}
export interface EquipmentAnalysis {
  _id: string
  equipmentName: string
  cognitionAdvantage: [{ title: string; content: string; keyFeatures: [{ featureName: string; featureContent }] }]

  cognitionWeakness: [{ title: string; content: string; keyFeatures: [{ featureName: string; featureContent }] }]

  featureHide: { features: [{ title: string; content: string }]; structImage: string }
  featureImpetus: { features: [{ title: string; content: string }]; structImage: string }
  featureAvionics: { features: [{ title: string; content: string }]; structImage: string }
  featureCabin: { features: [{ title: string; content: string }]; structImage: string }
  featurePaint: { features: [{ title: string; content: string }]; structImage: string }
  maneuverBase: {
    climbRate: string
    lowTurnRadius: string
    highTurnRadius: string
    lowTurnSpeed: string
    highTurnSpeed: string
    maxPosLoad: string
    maxNegLoad: string
    lowToSuperTime: string
    superToLowTime: string
  }
  designFeature: string
  maneuverFeature: string
  derivativeModels: [
    {
      derivativeProcess: string
      derivativeName: string
      derivativeImage: string
    },
  ]
  dynamicAccident: [
    {
      title: string
      subTitle: string
      img: string
      airplane: string
      keywords: string[]
      area: string
      time: string
      content: string
    },
  ]
  dynamicCase: string
  dynamicPurchaseAgreement: string
  dynamicFuturePlan: string
  dynamicExercise: string
  dynamicAction: string
  payloadCombats: [
    {
      moduleName: string
      adaptModel: string
      combatFeature: [{ featureName: string; featureContent }]
      payloadInfo: [
        { taskName: string; payloads: [{ payloadName: string; payloadCount: string; payloadImage: string }] },
      ]
    },
  ]
  formationCombats: {
    moduleName: string
    formationName: string
    formationPattern: string
    formationInfo: string
    combatProcess: string
  }[]
}

export interface RelatedIncidents {
  _id: string
  equipmentName: string
  relatedEvents: [
    {
      title: string
      content: string
      eventTime: string
    },
  ]
  monitorings: [
    {
      img: string
      title: string
      content: string
      eventTime: string
      source: string
      type: string
    },
  ]
  simulations: [
    {
      title: string
      content: string
      eventTime: string
      source: string
      type: string
    },
  ]
}
export interface GraphProcess {
  get_id?: string
  _id?: string
  state: number
  finished: string[]
  current: string[]
  notexecuted: string[]
  next: string[]
  graphId: number
  ontologyId: number
  fileName?: string[]
  graph?: {
    id: number
    graphName: string
  }
  onto?: {
    id: number
    ontoName: string
  }
}
