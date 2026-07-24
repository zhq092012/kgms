export type HttpRequestOptions = {
  baseUrl?: string
  timeout?: number
  headers?: Record<string, unknown>
}

export type AxiosResponseType<T> = {
  code: number
  data: T
  message: string
  count?: number
}
export type AxiosResponseType2<T> = {
  code: number
  data: T
  msg: string
  count: number
  result: boolean
}
export type AxiosResponsePython<T> = {
  code: string | number
  data: T
  msg: string
  count: number
  status_code: number | string
  detail: string
}
export type AxiosResponsePage<T> = {
  code: number
  data: {
    content: T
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
      paged: booleantrue
    }
    totalElements: number
    totalPages: number
    last: boolean
    number: number
    size: number
    sort: {
      sorted: boolean
      unsorted: boolean
      empty: boolean
    }
    numberOfElements: number
    first: boolean
    empty: boolean
  }
  msg: string
}
