import type { ITask, MediaTaskDetail, TaskConflict, TaskExtract } from '@/types/task-manage'
import { requestNewAPI } from '@/utils/http/request'
export type ProjectRequest = Record<string, string>

/**
 *  获取任务列表
 * @param data
 * @returns
 */
export const getTaskList = (param: { project_id: number }) => {
  const url = `/new/tasks`
  return requestNewAPI.get<ITask[]>(url, param)
}
/**
 *  获取多模态任务列表
 * @param data
 * @returns
 */
export const getMediaTaskList = (data: { graph_id: number }) => {
  const url = `/new/extract_multi_task_list/`
  return requestNewAPI.post<unknown[]>(url, data)
}
/**
 * 多模态抽取详情
 * @param data 
 * @returns 
 */
export const getMediaTaskDetail = (data: { task_id: number }) => {
  const url = `/new/extract_task_detail/`
  return requestNewAPI.post<MediaTaskDetail>(url, data, {
    'Content-Type': 'multipart/form-data',
  })
}
/**
 * 执行抽取任务
 * @param data 
 * @returns 
 */
export const doExtractTask = (data: {
  file_type: string
  associated_ur: string
  graph_id: string
  extract_element: string
  create_date: string
  upload_file: File
}) => {
  const url = `/new/tasks`
  return requestNewAPI.post<unknown>(url, data, {
    'Content-Type': 'multipart/form-data',
  })
}
/**
 * 任务抽取结果
 * @param data 
 */
export const taskExtractResult = (data: { page: number, page_size: number, proj_id: number }, taskId: number) => {
  const url = `/new/tasks_detail/${taskId}`
  return requestNewAPI.get<{ extracted_data: TaskExtract[], raw_data: string, totalcount: number }>(url, data)
}
/**
 * 批量入库
 * @param data 
 * @returns 
 */
export const taskConflictResolve = (data: { project_id: string, six_tuple_ids: number[] }) => {
  const url = `/new/project/edges/check_and_add`
  return requestNewAPI.post<{ added_edges: number[], conflict_info: TaskConflict[] }>(url, data)
}

/**
 * 冲突解决
 */
export const handleConflict = (data: { method: number, project_id: number, six_tuple_ids: number[] }) => {
  const url = `/new/project/edges/handle_conflicts`
  return requestNewAPI.post<any>(url, data)
}
/**
 * 修复冲突六元组
 * @param data 
 * @returns 
 */
export const fixSixTuple = (data: { six_tuple_id: number, new_head_entity: string, new_relation: string, new_tail_entity: string }) => {

  const url = `/new/edit_by_six_tuple_id?six_tuple_id=${data.six_tuple_id}&new_head_entity=${encodeURIComponent(data.new_head_entity)}&new_relation=${encodeURIComponent(data.new_relation)}&new_tail_entity=${encodeURIComponent(data.new_tail_entity)}`
  return requestNewAPI.get(url)
}
/**
 * 图片上传
 * @param data 
 * @returns 
 */
export const extractFromPicture = (data: { pic_file: File, graph_id: number }) => {
  const url = `/new/extract_from_picture`
  return requestNewAPI.post<any>(url, data, {
    'Content-Type': 'multipart/form-data',
  })
}
/**
 * 视频上传
 * @param data 
 * @returns 
 */
export const extractFromVideo = (data: { video_file: File, graph_id: number }) => {
  const url = `/new/extract_from_video`
  return requestNewAPI.post<any>(url, data, {
    'Content-Type': 'multipart/form-data',
  })
}
/**
 * 音频上传
 * @param data 
 * @returns 
 */
export const extractFromAudio = (data: { audio_file: File, graph_id: number }) => {
  const url = `/new/extract_from_audio/`
  return requestNewAPI.post<any>(url, data, {
    'Content-Type': 'multipart/form-data',
  })
}