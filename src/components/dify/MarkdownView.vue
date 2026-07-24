<template>
  <!-- 外层 div 只是为了加样式，可删 -->
  <div class="markdown-body" v-html="html"></div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { marked } from 'marked'
import Prism from 'prismjs'

// 让 marked 使用 prism 高亮
marked.setOptions({
  highlight(code, lang) {
    if (!lang) return Prism.highlight(code, Prism.languages.plaintext, 'plaintext')
    return Prism.highlight(code, Prism.languages[lang] || Prism.languages.plaintext, lang)
  },
})

const props = defineProps({
  md: { type: String, default: '' },
})

const html = computed(() => marked(props.md))

// 高亮必须在 DOM 更新后触发
import { nextTick, watch } from 'vue'
watch(html, () => nextTick(() => Prism.highlightAll()))
</script>
