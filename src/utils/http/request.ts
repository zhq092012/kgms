import type { HttpRequestOptions } from '@/types/http'
import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { ElMessage, ElLoading } from 'element-plus'
import type { LoadingInstance } from 'element-plus/es/components/loading/src/loading'

type RequestMethods = 'get' | 'post' | 'put' | 'delete'

/**
 * HTTP请求类，用于封装Axios的配置和拦截器设置
 */
class HttpRequest {
  private readonly baseURL: string
  private readonly timeout: number
  private axiosInstance: AxiosInstance
  /**
   * HttpRequst构造函数
   * @param options 其他请求配置
   */
  constructor(options: HttpRequestOptions) {
    this.baseURL = options.baseUrl || import.meta.env.VITE_API_BASE_URL
    this.timeout = options.timeout || 30 * 60 * 1000
    this.axiosInstance = this.createAxiosInstance(options.headers)
  }

  /**
   * 创建axios实例并配置拦截器
   */
  private createAxiosInstance(headers: Record<string, unknown> = {}): AxiosInstance {
    const instance = axios.create({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    })

    this.setupInterceptors(instance)
    return instance
  }

  /**
   * 配置拦截器
   */
  private setupInterceptors(instance: AxiosInstance): void {
    // 维护loading状态的Map
    const loadingMap = new Map<string, LoadingInstance>()
    // 请求拦截器
    instance.interceptors.request.use(
      (config) => {
        const requestId = `${config.method}_${config.url}`
        loadingMap.set(
          requestId,
          ElLoading.service({
            lock: true,
            text: '加载中...',
            background: 'rgba(0, 0, 0, 0.7)',
          })
        )

        // 动态获取最新 token（从 localStorage获取,因为store可能不存在）
        const token = localStorage.getItem('atlas-token')
        if (token) {
          config.headers!.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => {
        ElMessage.error('请求配置错误：' + error.message)
        return Promise.reject(error)
      }
    )

    // 响应拦截器
    instance.interceptors.response.use(
      (response: AxiosResponse) => {
        const requestId = `${response.config.method}_${response.config.url}`
        const loading = loadingMap.get(requestId)
        if (loading) {
          loading.close()
          loadingMap.delete(requestId)
        }
        const { status, data } = response
        if (status === 200 || status === 201 || status === 204) {
          return data
        } else {
          ElMessage.error(`请求失败：${status}`)
          return Promise.reject(new Error(`HTTP状态码：${status}`))
        }
      },
      (error) => {
        // 关闭所有loading
        loadingMap.forEach((loading) => loading?.close())
        loadingMap.clear()

        // 错误处理
        if (error.response) {
          const { status } = error.response

          switch (status) {
            case 401:
              // ElMessage.error('未授权，请重新登录')

              break
            case 403:
              ElMessage.error('拒绝访问')
              break
            case 404:
              ElMessage.error('请求的资源不存在')
              break
            case 409:
              ElMessage.error('请求的资源不存在')
              break
            case 500:
              ElMessage.error('服务器错误')
              break
            default:
              ElMessage.error(`请求失败：${error.message}`)
          }
        } else if (error.request) {
          ElMessage.error('网络错误，请检查您的网络连接')
        } else {
          ElMessage.error(`请求错误：${error.message}`)
        }

        return Promise.reject(error)
      }
    )
  }

  /**
   * 创建请求配置
   */
  private createRequestConfig(
    method: RequestMethods,
    url: string,
    data?: any,
    headers: Record<string, string> = {}
  ): AxiosRequestConfig {
    const config: AxiosRequestConfig = {
      url,
      method,
      headers: {
        ...headers,
      },
    }

    if (method === 'get') {
      config.params = data
    } else {
      config.data = data //post put delete方法
    }

    return config
  }

  /**
   * 发送请求的通用方法
   */
  private async request<T = unknown>(config: AxiosRequestConfig): Promise<T> {
    try {
      return await this.axiosInstance.request<unknown, T>(config)
    } catch (error) {
      return Promise.reject(error)
    }
  }

  /**
   * GET请求
   */
  public get<T = unknown>(url: string, params?: any, headers: Record<string, string> = {}): Promise<T> {
    return this.request<T>(this.createRequestConfig('get', url, params, headers))
  }

  /**
   * POST请求
   */
  public post<T = unknown>(url: string, data?: any, headers: Record<string, string> = {}): Promise<T> {
    return this.request<T>(this.createRequestConfig('post', url, data, headers))
  }

  /**
   * PUT请求
   */
  public put<T = unknown>(url: string, data?: any, headers: Record<string, string> = {}): Promise<T> {
    return this.request<T>(this.createRequestConfig('put', url, data, headers))
  }

  /**
   * DELETE请求
   */
  public delete<T = unknown>(url: string, data?: any, headers: Record<string, string> = {}): Promise<T> {
    return this.request<T>(this.createRequestConfig('delete', url, data, headers))
  }
}

/**
 * 请求后端API接口
 */
const requestAPI = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})
const requestNewAPI = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_NEW_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})
const requestJavaAPI = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_JAVA_BASEURL,
  headers: {
    'Content-Type': 'application/json',
  },
})
const requestAgentAPI = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_AGENT_BASEURL,
  headers: {
    'Content-Type': 'application/json',
  },
})
const requestPythonAPI = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_PYTHON_BASEURL,
  headers: {
    'Content-Type': 'application/json',
  },
})
const requestQCAPI = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_QC_BASEURL,
  headers: {
    'Content-Type': 'application/json',
  },
})
const requestBlendAPI = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_BLEND_BASEURL,
  headers: {
    'Content-Type': 'application/json',
  },
})
const requestZJAPI = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_ZJ_BASEURL,
  headers: {
    'Content-Type': 'application/json',
  },
})
const requestDNDX = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_DNDX_BASEURL,
  headers: {
    'Content-Type': 'application/json',
  },
})
const requestUploadFiles = (url: string, data: any) => {
  return axios.post(url, data)
}
const requestDownloadFile = (url: string) => {
  return axios.get(`${url}`, { responseType: 'blob' })
}
/**
 * 下载文件（Postman Send & Download 效果）
 * @param url     下载接口地址
 * @param data    POST 参数（GET 可留空）
 * @param config  额外 axios 配置（headers、timeout...）
 */
export function downloadFile(url: string, data?: any, config?: AxiosRequestConfig) {
  const method = data ? 'POST' : 'GET'

  axios({
    url,
    method,
    data,
    responseType: 'blob', // 关键：流式二进制
    headers: {
      'Content-Type': 'application/json',
      ...config?.headers,
    },
    onDownloadProgress(progress) {
      // 可选：实时进度（0~100）
      const percent = Math.round((progress.loaded / (progress.total || 1)) * 100)
      console.log(`已下载 ${percent}%`)
    },
    ...config,
  }).then((res) => {
    // 提取文件名（后端 Content-Disposition 里给出）
    const disposition = res.headers['content-disposition'] as string | undefined

    // 1. 优先匹配 filename*=UTF-8''xxx
    let fileName =
      disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1] ||
      // 2. 匹配 filename="xxx" 或 filename=xxx
      disposition?.match(/filename\s*=\s*"?([^";]+)"?/i)?.[1] ||
      'unknown-file'

    fileName = decodeURIComponent(fileName).trim() // 去掉首尾空格或引号

    // 创建 Blob 链接并触发下载
    const blob = new Blob([res.data])
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = decodeURIComponent(fileName)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  })
}
export {
  requestAPI,
  requestNewAPI,
  requestJavaAPI,
  requestPythonAPI,
  requestQCAPI,
  requestZJAPI,
  requestAgentAPI,
  requestBlendAPI,
  requestDNDX,
  requestDownloadFile,
  requestUploadFiles,
}
