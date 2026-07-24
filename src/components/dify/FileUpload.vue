<script setup lang="ts">
import { readFileAsText } from '@/utils/yum/file'
import { parseYum } from '@/utils/yum/yum'

const emit = defineEmits<{ (e: 'loaded', data: any): void }>()

async function onChange(e: Event) {
  const file = (e.target as HTMLInputElement).files![0]
  const text = await readFileAsText(file) // 工具函数：FileReader
  const json = await parseYum(text) // 工具函数：yaml → js
  emit('loaded', json)
}
</script>

<template>
  <input type="file" accept=".yml,.yaml" @change="onChange" />
</template>
