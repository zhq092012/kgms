import type { IDataEntity, IDataSet, IDataSouce } from '@/types/data-manage'
import type { AxiosResponseType } from '@/types/http'
import { requestAPI, requestNewAPI } from '@/utils/http/request'


export interface DataSourceRequest {
  db_type: string[]
  name: string
}
/**
 * 获取所有的数据源类型
 */
export const getAllDataSourceType = () => {
  return requestAPI.get<AxiosResponseType<string[]>>('/api/system/data_source/type')
}

/**
 *  获取数据源列表
 * @param data
 * @returns
 */
export const getDataSouceList = (data: DataSourceRequest, page: number, limit: number) => {
  const url = `/api/system/data_source/list?page=${page}&limit=${limit}`
  return requestAPI.post<AxiosResponseType<IDataSouce[]>>(url, data)
}
/**
 * 新增数据源
 * @param data 
 * @returns 
 */
export const addDataSouce = (data: IDataSouce) => {
  return requestAPI.post<AxiosResponseType<IDataSouce>>('/api/system/data_source/', data)
}
/**
 * 更新数据源
 * @param data 
 * @returns 
 */
export const updateDataSouce = (data: IDataSouce) => {
  return requestAPI.put<AxiosResponseType<IDataSouce>>('/api/system/data_source/', data)
}

/**
 * 根据Id查询数据源
 * @param params 
 * @returns 
 */
export const getDataSouceById = (params: { data_source_id: number }) => {
  return requestAPI.get<AxiosResponseType<IDataSouce>>('/api/system/data_source/', params)
}
/**
 * 获取数据源Url
 */
export const getDataSourceUrlById = (data: { datasource_id: number }) => {
  return requestNewAPI.post<ResponseDataSet>('/new/get_datasource', data,
  )
}
/**
 * 根据Url获取表
 * @param data 
 * @returns 
 */
export const getTablesByUrl = (data: { url: string }) => {
  return requestNewAPI.post<ResponseDataSet>('/new/get_tables', data,
  )
}
/**
 * 根据Id删除数据源
 * @param params 
 * @returns 
 */
export const deleteDataSouceById = (params: Record<string, number>) => {
  return requestAPI.delete<AxiosResponseType<IDataSouce>>('/api/system/data_source', params)
}
/**
 * 测试连接
 */
export const testDbConnect = (data: Partial<IDataSouce>) => {
  const url = `/api/system/data_source/test_conn`
  return requestAPI.post<AxiosResponseType<any>>(url, data)
}

export interface ResponseDataSet {
  data: IDataSet[]
  page: number
  page_size: number
  total: number
  total_pages: number
}
/**
 * 获取导入的数据集列表
 * @param data 分页
 */
export const getDataSetList = (data: { page: number, page_size: number, state: string }) => {
  return requestNewAPI.post<ResponseDataSet>('/new/list_of_import', data, {
    'Content-Type': 'multipart/form-data',
  })
}

/**
 * 从文件导入数据集
 * @param data 
 * @returns 
 */
export const importTableFromCSV = (data: { data_name: string, file: File }) => {
  return requestNewAPI.post<unknown>('/new/import_table_csv', data, {
    'Content-Type': 'multipart/form-data',
  })
}
/**
 * 抽取非数据集
 * @param data 
 * @returns 
 */
export const importTableFromExtract = (data: { extract_element: string, data_name: string, upload_file: File }) => {
  return requestNewAPI.post<unknown>('/new/import_from_extract', data, {
    'Content-Type': 'multipart/form-data',
  })
}

/**
 * 从数据源导入数据集
 * @param data 
 * @returns 
 */
export const importTableFromDataSet = (data: { data_name: string, source_database: string, source_table: string, item_num: number }) => {
  return requestNewAPI.post<unknown>('/new/import_table_dataset', data, {
    'Content-Type': 'multipart/form-data',
  })
}
/**
 * 从数据集生成图谱
 * @param data 
 * @returns 
 */
export const generateGraphFromDataSet = (data: {
  data_source_id: number
  zh_name: string
  en_name: string
  describe: string
  data_source_name: string
}) => {
  return requestNewAPI.post<unknown>('/new/data_create_graph', data,)
}
/**
 * 查看数据集详情
 * @param data 
 * @returns 
 */
export const showImportDSDetail = (data: { data_source: string, page: number, page_size: number }) => {
  return requestNewAPI.post<unknown>('/new/import_detail', data, {
    'Content-Type': 'multipart/form-data',
  })
}

/**
 * 编辑数据集
 * @param data 
 * @returns 
 */
export const updateDataSet = (data: IDataEntity) => {
  return requestNewAPI.post<unknown>('/new/edit_data', data, {
    'Content-Type': 'multipart/form-data',
  })
}
