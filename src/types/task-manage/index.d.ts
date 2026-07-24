export interface ITask {
  //任务 ID
  id: number
  //任务名称
  task_name: string
  //六元组总数
  six_tuple_count: number
  //任务创建时间
  add_time: string
  //已入库的六元组数量
  in_database_count: number
  //图谱ID
  graph_id: number
}

export interface TaskExtract {
  id: number
  head_entity: string
  head_entity_type: string
  relation: string
  stored_at: string
  created_at: string
  tail_entity: string
  tail_entity_type: string
  task_id: number
  is_in_database: boolean
}

export interface TaskConflict {
  six_tuple_id: number
  head_entity: string
  tail_entity: string
  is_in_database: boolean
  new_relation_name: string
  message: string
  conflicts: any[]
  fix?: boolean

}
export interface MediaTaskDetail {
  file_content: File
  file_name: string
  media_type: string
  task_data: {
    create_time: string
    graph_id: string
    id: number
    model_type: string
    result: string
    save_path: string
  }
}