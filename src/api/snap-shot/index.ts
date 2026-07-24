
import type { AxiosResponseType } from '@/types/http'
import type { Isnapshot } from '@/types/snap-shot'
import { requestAPI } from '@/utils/http/request'

/**
 *  获取快照列表
 * @param data
 * @returns
 */
export const getSnapshotList = (data: { name: string, project_id: number }) => {
  const url = `/api/amber/snapshot/list`
  return requestAPI.post<AxiosResponseType<Isnapshot[]>>(url, data)
}

/**
 *  获取快照详情分享
 * @param param
 * @returns
 */
export const getSnapshotDetailShare = (param: { token: string }) => {
  const url = `/api/amber/snapshot/share/`
  return requestAPI.get<AxiosResponseType<Isnapshot>>(url, param)
}

/**
 *  获取快照详情
 * @param param
 * @returns
 */
export const getSnapshotDetail = (param: { snapshot_id: number }) => {
  const url = `/api/amber/snapshot/`
  return requestAPI.get<AxiosResponseType<Isnapshot>>(url, param)
}


/**
 *  更新快照
 * @param param
 * @returns
 */
export const updateSnapshot = (data: Isnapshot) => {
  const url = `/api/amber/snapshot/`
  return requestAPI.put<AxiosResponseType<Isnapshot[]>>(url, data)
}

/**
 *  创建快照
 * @param param
 * @returns
 */
export const createSnapshot = (data: Isnapshot & { project_id: number }) => {
  const url = `/api/amber/snapshot/`
  return requestAPI.post<AxiosResponseType<Isnapshot>>(url, data)
}

/**
 *  快照token生成
 * @param param
 * @returns
 */
export const createSnapshotToken = (data: { snapshot_id: number, timedelta: number }) => {
  const url = `/api/amber/snapshot/share/`
  return requestAPI.post<AxiosResponseType<Isnapshot[]>>(url, data)
}
/**
 *  删除快照
 * @param param
 * @returns
 */
export const deleteSnapshot = (data: { snapshot_id: number }) => {
  const url = `/api/amber/snapshot/?snapshot_id=${data.snapshot_id}`
  return requestAPI.delete<AxiosResponseType<string>>(url)
}