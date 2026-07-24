/**
 * 数据源类型
 */
export interface IDataSouce {
  id?: number
  name: string
  db_type: string
  host: string
  port: number
  password: string
  username: string
  database: string
  description: string
}
/**
 * 数据集类型
 */
export interface IDataSet {
  created_at: string
  data_name: string
  data_source: string
  id: number,
  schedule: number
  raw_data: string
  size: number
  state: string
  type: string
}
/**
 * 六元组
 */
export interface IDataEntity {
  /** 数据集表名称 */
  data_source: string
  id: string
  head_entity: string
  head_entity_type: string,
  relation: string
  tail_entity: string
  tail_entity_type: string
  created_at: string
}