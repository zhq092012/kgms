import type { HttpRequestOptions } from '@/types/http'
import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'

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
    // 请求拦截器
    instance.interceptors.request.use(
      (config) => {
        // 添加时间戳，避免缓存
        if (config.method === 'get') {
          config.params = { ...config.params }
        } else {
          config.data = { ...config.data }
        }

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
        const { status, data } = response
        if (status === 200 || status === 201 || status === 204) {
          return data
        } else {
          ElMessage.error(`请求失败：${status}`)
          return Promise.reject(new Error(`HTTP状态码：${status}`))
        }
      },
      (error) => {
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
const requestHttpAPINoLoading = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_JAVA_BASEURL,
  headers: {
    'Content-Type': 'application/json',
  },
})
const requestPythonAPINoLoading = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_PYTHON_BASEURL,
  headers: {
    'Content-Type': 'application/json',
  },
})
const requestPythonAPI_1 = new HttpRequest({
  baseUrl: import.meta.env.VITE_API_PYTHON_BASEURL,
  headers: {
    'Content-Type': 'application/json',
  },
})
export { requestHttpAPINoLoading, requestPythonAPINoLoading, requestPythonAPI_1 }
