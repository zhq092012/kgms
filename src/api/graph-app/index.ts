import type { EquipmentAnalysis, EquipmentBase, EquipmentListItem, RelatedIncidents } from '@/types/graph-apply'
import type { AxiosResponseType } from '@/types/http'
import { requestJavaAPI } from '@/utils/http/request.ts'

/**
 * 根据编码获取图谱应用url
 * @param appCode
 */
export const urlByCode = (appCode: string) => {
  const url = `/api/graphApp/urlByCode?appCode=${appCode}`
  return requestJavaAPI.get(url)
}
/**
 * 获取武器画像分页列表
 * @param planeType 飞机类型
 * @param pageNum 当前页
 * @param pageSize 每页大小
 * @param equipmentType 武器类型
 * @param technicalGrade 技术等级
 * @param useCase 装备用途
 * @param manufacture 所属国家
 * @param years 装备年限
 * @returns
 */
export const getEquipmentPageList = (
  planeType: string,
  pageNum: number,
  pageSize: number,
  equipmentType?: string,
  technicalGrade?: string,
  useCase?: string,
  manufacture?: string,
  years?: string
) => {
  let url = `/api/track/equipment/type/page?planeType=${planeType}&pageNum=${pageNum}&pageSize=${pageSize}`
  if (equipmentType) {
    url = url + `&equipmentType=${equipmentType}`
  }
  if (technicalGrade) {
    url = url + `&technicalGrade=${technicalGrade}`
  }
  if (useCase) {
    url = url + `&useCase=${useCase}`
  }
  if (manufacture) {
    url = url + `&manufacture=${manufacture}`
  }
  if (years) {
    url = url + `&years=${years}`
  }
  return requestJavaAPI.get<AxiosResponseType<EquipmentListItem>>(url)
}
/**
 * 获取武器基本信息
 * @param data
 * @returns
 */
export const getEquipmentBase = (data: { name: string; id: string }) => {
  const url = `/api/track/equipment/base`
  return requestJavaAPI.post<AxiosResponseType<EquipmentBase[]>>(url, data)
}
/**
 * 获取武器分析数据
 * @param data
 * @returns
 */
export const getEquipmentAnalysis = (data: { equipmentName: string }) => {
  const url = `/api/track/equipment/ana`
  return requestJavaAPI.post<AxiosResponseType<EquipmentAnalysis[]>>(url, data)
}
/**
 * 获取相关事件数据
 * @param data 设备名称
 * @returns
 */
export const getRelatedIncidents = (data: { equipmentName: string }) => {
  const url = `/api/track/equipment/related/query`
  return requestJavaAPI.post<AxiosResponseType<RelatedIncidents[]>>(url, data)
}
