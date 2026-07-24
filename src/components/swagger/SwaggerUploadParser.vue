<template>
  <el-container class="swagger-box">
    <!-- 头部 -->
    <el-header class="top-bar" height="56px">
      <el-upload accept=".json,.yaml,.yml" :show-file-list="false" :before-upload="beforeUpload">
        <el-button type="primary" :icon="Upload">上传 OpenAPI</el-button>
      </el-upload>

      <el-input
        v-model="keyword"
        placeholder="搜索接口"
        clearable
        style="width: 260px; margin-left: auto; padding-right: 10px"
      >
        <template #prefix
          ><el-icon><Search /></el-icon
        ></template>
      </el-input>
      <el-button type="danger" icon="CircleClose" @click="reset">重置</el-button>
    </el-header>

    <el-container>
      <!-- 左侧 tag 导航 -->
      <el-aside width="220px" class="side">
        <div v-for="t in tags" :key="t" :class="{ active: t === activeTag }" class="tag-item" @click="filterTag(t)">
          {{ t }}
        </div>
      </el-aside>

      <!-- 右侧接口卡片 -->
      <el-main class="main">
        <div v-for="path in filterPaths" :key="path.key" class="path-card">
          <div class="path-header" :class="path.method" @click="toggleCollapse(path.key)">
            <div>
              <span class="method" :class="path.method">{{ path.method.toUpperCase() }}</span>
              <span class="path">{{ path.path }}</span>
            </div>

            <el-icon class="collapse-icon">
              <ArrowUp v-if="!collapsed.includes(path.key)" />
              <ArrowDown v-else />
            </el-icon>
          </div>

          <el-collapse-transition>
            <div v-show="!collapsed.includes(path.key)" class="detail">
              <p class="summary">{{ path.summary }}</p>

              <!-- 参数表格 -->
              <ParamTable v-if="path.parameters?.length" :params="path.parameters" />
            </div>
          </el-collapse-transition>
        </div>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import type { UploadRawFile } from 'element-plus'
import { ElMessage } from 'element-plus'
import { Upload, Search, ArrowUp, ArrowDown } from '@element-plus/icons-vue'
import * as yaml from 'yaml'

/* ----------------- 类型 ----------------- */
interface Parameter {
  name: string
  in: 'query' | 'path' | 'body'
  required?: boolean
  schema?: any
  description?: string
}
interface PathItem {
  key: string
  method: string
  path: string
  summary: string
  parameters: Parameter[]
  loading: boolean
  res?: { status: number; data: any; ok: boolean }
  tag: string
}
interface OpenAPI {
  openapi: string
  info: { title: string; version: string }
  paths: Record<string, Record<string, any>>
  tags?: { name: string }[]
}

/* ----------------- 状态 ----------------- */
// 搜索关键词
const keyword = ref('')
// 激活的菜单
const activeTag = ref('')
const collapsed = ref<string[]>([])
const tags = ref<string[]>([])
const paths = reactive<PathItem[]>([])
const filterPaths = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const tag = activeTag.value

  // 先走更便宜的 tag 过滤，再走文本匹配
  const byTag = tag ? paths.filter((p) => p.tag.includes(tag)) : paths
  return kw ? byTag.filter((p) => p.path.includes(kw) || p.summary.includes(kw)) : byTag
})
// 重置
const reset = () => {
  keyword.value = ''
  activeTag.value = ''
}
/* ----------------- 上传解析 ----------------- */
const beforeUpload = (file: UploadRawFile) => {
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const text = reader.result as string
      const json: OpenAPI = file.name.endsWith('.json') ? JSON.parse(text) : (yaml.parse(text) as OpenAPI)
      // 清空旧数据
      paths.length = 0
      tags.value = []
      reset()
      // 开始解析
      parseOpenAPI(json)
      ElMessage.success('解析成功')
    } catch (e) {
      ElMessage.error('文件格式错误')
    }
  }
  reader.readAsText(file)
  return false
}

function parseOpenAPI(doc: OpenAPI) {
  paths.length = 0

  Object.entries(doc.paths).forEach(([route, methods]) => {
    Object.entries(methods).forEach(([method, meta]) => {
      if (['get', 'post', 'put', 'delete', 'patch'].includes(method)) {
        const tag = Array.isArray(meta.tags) ? meta.tags[0] : ''
        if (tag && !tags.value.includes(tag)) tags.value.push(tag)
        paths.push({
          key: `${method}-${route}`,
          method,
          path: route,
          summary: meta.description || meta.summary || '',
          parameters: (meta.parameters || []).map((p: any) => ({
            ...p,
            in: p.in || 'query',
          })),
          loading: false,
          tag: tag,
        })
      }
    })
  })
  if (tags.value.length) activeTag.value = tags.value[0]
}

/* ----------------- Try it out ----------------- */

function toggleCollapse(key: string) {
  const idx = collapsed.value.indexOf(key)
  idx > -1 ? collapsed.value.splice(idx, 1) : collapsed.value.push(key)
}
/**
 * 菜单筛选Tag
 * @param tag
 */
const filterTag = (tag: string) => {
  activeTag.value = tag
}
</script>

<script lang="ts">
import ParamTable from './ParamTable.vue'
</script>

<style scoped lang="scss">
.swagger-box {
  height: calc(100vh - 80px);
  background: var(--app-bg-color);
}
.top-bar {
  display: flex;
  align-items: center;
  background: var(--scrollbar-thumb);
  padding: 0 16px;
}
.side {
  padding: 12px 0;
  height: calc(100vh - 80px - 60px);
  overflow-y: auto;
  .tag-item {
    padding: 8px 16px;
    cursor: pointer;
    border-left: 8px;
    border-color: var(--dark-bg-color);
    transition: background 0.2s;
    &.active {
      background: var(--dark-bg-color);
    }

    &:hover {
      background: #606266;
      color: var(--atlas-app-color-primary);
    }
  }
}
.main {
  padding: 16px 8px;
  height: calc(100vh - 80px - 60px);
  overflow-y: auto;
}
.path-card {
  border-radius: 2px;
  margin-bottom: 16px;
  background: var(--dark-bg-color);
  box-shadow: 2px 2px 5px rgba(47, 61, 182, 0.1);
}
.path-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  cursor: pointer;
  user-select: none;
  &.get {
    border-left: 4px solid #67c23a;
  }
  &.post {
    border-left: 4px solid #409eff;
  }
  &.put {
    border-left: 4px solid #e6a23c;
  }
  &.delete {
    border-left: 4px solid #f56c6c;
  }
  .method {
    width: 70px;
    font-weight: 600;
    font-size: 14px;
  }
  .path {
    flex: 1;
    margin: 0 8px;
    font-family: monospace;
  }
  .collapse-icon {
    transition: transform 0.2s;
  }
}
.detail {
  padding: 12px;
  background: var(--nav-bar-background);
}
.response {
  margin-top: 12px;
  .res-body {
    background: val(--app-bg-color);
    color: #abb2bf;
    padding: 12px;
    border-radius: 4px;
    overflow-x: auto;
    font-size: 13px;
  }
}
</style>
