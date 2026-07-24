<template>
  <div class="html-preview" :class="{ 'markdown-body': !!markdown }" v-html="sanitizedHtml" />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import DOMPurify from 'dompurify'
import { marked } from 'marked'
import 'github-markdown-css/github-markdown-light.css'
import 'prismjs/themes/prism-tomorrow.css'
import Prism from 'prismjs'

/* ---------- props ---------- */
const props = defineProps<{
  html?: string // 直接 HTML
  markdown?: string // Markdown 字符串
}>()

/* ---------- 响应式数据 ---------- */
const sanitizedHtml = ref('')

/* ---------- 解析 & 净化 ---------- */
// 监听 props 变化并处理异步解析
watch(
  () => [props.html, props.markdown],
  async () => {
    const raw = props.html ?? (props.markdown ? await marked.parse(props.markdown) : '')
    const clean = DOMPurify.sanitize(raw, {
      // 允许 code 标签做高亮
      ADD_TAGS: ['code'],
      ADD_ATTR: ['class'],
    })

    sanitizedHtml.value = clean

    // 等待 DOM 更新后高亮
    setTimeout(() => Prism.highlightAll(), 0)
  },
  { immediate: true }
)
</script>

<style scoped>
.html-preview {
  padding: 16px;
  background: #fff;
  border: 1px solid #eaeaea;
  border-radius: 6px;
  line-height: 1.6;
  font-size: 14px;
  color: #333;
}
/* 修复 prism 与 markdown-body 冲突 */
/* .html-preview :deep(pre) {
  background: #282c34 !important;
  padding: 1em;
  overflow: auto;
} */
</style>
