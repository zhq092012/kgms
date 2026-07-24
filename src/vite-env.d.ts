/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_BASE_ROUTER: string
  readonly VITE_API_JAVA_BASEURL: string
  readonly VITE_SERVER_URL: string
  readonly VITE_API_PYTHON_BASEURL: string
  readonly VITE_DIFY_BASE: string
  readonly VITE_DIFY_KEY: string
  readonly VITE_DIFY_QUESTION: string
  readonly VITE_PICTURE_URL: string
  readonly VITE_API_QC_BASEURL: string
  readonly VITE_MATERIAL_URL_LOCAL: string
  readonly VITE_API_ZJ_BASEURL: string
  readonly VITE_API_DNDX_BASEURL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
