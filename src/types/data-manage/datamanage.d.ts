import { SixtupleRule_1 } from './datamanage.d'
declare module 'datamanage' {
  interface DataSouce {
    cid: number
    cron: string
    imagecount: number
    name: string
    path: string
    pid: number
  }

  interface TextStructData {
    author: string
    cid: number
    content: string
    create_time: string
    origin: string
    publish_time: string
    status: string
    title: string
    _id: string
  }
  interface HalfStructData {
    ceiling: null | number | string
    cid: number
    create_time: string
    crew: null | number | string
    displacement: null | number | string
    draught: null | number | string
    height: null | number | string
    horsepower: null | number | string
    length: null | number | string
    manufacturer: null | number | string
    max_speed: null | number | string
    name: string
    origin: string
    range: null | number | string
    service_year: null | number | string
    status: string
    type: string
    weight: null | number | string
    width: null | number | string
    _id: string
  }

  interface PictureData {
    cid: number
    cron: string
    imagecount: number
    name: string
    path: string
    pid: number
    remark: string
    spider_name: string
    status: number
    website: string
    count?: number
  }
  interface PicDetail {
    cid: number
    create_time: string
    imageName: null | string
    origin: string
    path: string
    type: string
    _id: string
  }
  /**
   * 飞机
   */
  interface AriPlane {
    aircraft_name: string
    crew_num: string
    description: string
    empty_wgt: string
    engine: string
    engines_num: string
    fist_flight: string
    height: string
    id?: number
    length: string
    max_speed: string
    picture: string
    rd_company: string
    type: string
    winspan: string
  }
  /**
   * 舰船
   */
  interface Vessel {
    crew_num: string
    description: string
    full_load_displacement: string
    id?: number
    launch_time: string
    length: string
    manufacturer: string
    name: string
    picture?: string
    product_date: string
    service_time: string
    speed: string
    status: string
    subtype: null | string | number
    task_id?: number
    type: string
    width: string
  }
  /**
   * 火炮
   */
  interface Artillery {
    barrel_length: string
    country: string
    description: string
    diameter: string
    id?: number
    length: string
    muzzle_velocity: string
    name: string
    picture: string
    product_date: string
    rd_company: string
    scope: string
    type: string
    weight: string
  }
  /**
   * 爆炸物
   */
  interface Bomb {
    bomb_length: string
    charge_type: string
    description: string
    id?: number
    name: string
    picture: string
    rd_company: string
    type: string
    weight: string
  }
  /**
   * 导弹
   */
  interface Misile {
    bomb_length: string
    bomb_weight: string
    description: string
    guidance_system: string
    id?: number
    max_speed: string
    name: string
    picture: string
    rd_company: string
    scope: string
    type: string
    winspan: string
  }
  /**
   * 人员信息
   */
  interface PersonMan {
    address: string
    gender: string
    id?: number
    name_cn: string
    name_en: string
    picture?: string
    plan_id?: number
    task_id?: null | string | number
    educations?: Education[]
    curriculum?: Curriculum[]
  }
  interface Education {
    degree: string
    finish_time: string
    id?: number
    major: null | string
    person_id?: number
    start_time: string
  }
  interface Curriculum {
    department: string
    end_time: string
    id?: number
    person_id?: number
    start_time: string
    title: string
  }

  interface PlanData {
    end_time: string
    id?: number
    plan_name: string
    plan_status: string
    start_time: string
  }
  interface TaskData {
    id?: number
    end_time: string
    start_time: string
    task_name: string
    task_status: string
    plan_id?: number
  }
  type StructDataResponse<T> = {
    endRow: number
    hasNextPage: boolean
    hasPreviousPage: boolean
    isFirstPage: boolean
    isLastPage: boolean
    list: T[]
    navigateFirstPage: number
    navigateLastPage: number
    navigatePages: number
    navigatepageNums: number[]
    nextPage: number
    pageNum: number
    pageSize: number
    pages: number
    prePage: number
    size: number
    startRow: number
    total: number
  }
}

export interface IUploadFile {
  filename: string
  original_filename: string
  filename_def_by_user: string
  file_size: number
  file_hash: string
  file_type: string
  upload_path: string
  description: string
  extract_task_id: string
  extract_status: string
  id: number
  upload_time: string
}
//数据库链接
export interface DataConnection {
  createTime: string
  databaseName: string
  description: string
  driverClass: string
  enabled: true
  host: string
  id: number
  name: string
  params: string
  password: string
  port: number
  type: string
  updateTime: string
  url: string
  username: string
}
export interface T_DataBase {
  databaseName: string
  type: string
  version: string
}
export interface T_Table {
  createTime: string
  remarks: string
  tableName: string
  tableType: string
  updateTime: string
}

export interface TableStruct {
  columnName: string
  columnSize: number
  columnType: string
  decimalDigits: number
  defaultValue: string
  nullable: boolean
  primaryKey: boolean
  pkTableName: string
  pkColumnName: string
  relation: string
  foreignKey: boolean
  nullable: boolean
  remarks: string
  checked: boolean
}
export interface CNode {
  id: string
  label: string
  columns: { name: string; type: string; isPk?: boolean; isFk: boolean }[]
  checkState: {
    table: boolean
    columns: boolean[]
  }
}
export interface CEdge {
  id: string
  label: string
  source: string
  target: string
}
export interface SixTupleRule {
  createTime?: number
  enabled?: boolean
  id?: number
  joinCondition: string
  lastSyncTime?: number
  objectField: string
  objectType: string | undefined
  relationType: string
  ruleDescription: string
  ruleName: string
  sourceDbConfigId: number
  sourceDbName: string
  sourceTableName: string
  subjectField: string
  subjectType: string | undefined
  syncBatchSize?: number
  syncStatus?: number
  targetDbConfigId: number
  targetDbName: string
  targetTableName: string
  updateTime?: number
}
export interface SixtupleRule_1 {
  createTime: number
  id: number
  object: string
  objectType: string
  relation: string
  ruleId: number
  subject: string
  subjectType: string
  timestamp: string
}

export interface RuleStructPage<T> {
  content: T[]
  pageable: {
    sort: {
      sorted: boolean
      unsorted: boolean
      empty: boolean
    }
    pageNumber: number
    pageSize: number
    offset: number
    unpaged: boolean
    paged: boolean
  }
  totalElements: number
  totalPages: number
  last: boolean
  first: boolean
  sort: {
    sorted: boolean
    unsorted: boolean
    empty: boolean
  }
  numberOfElements: number
  size: number
  number: number
  empty: boolean
}
export interface PDTable {
  table: string
  columns: {
    name: string
    type: string
    isPk: boolean
    isFk: boolean
  }[]
}
export {}
