<template>
  <div class="container">
    <iframe :src="appUrl" class="question-iframe" frameborder="0" allow="microphone" v-if="appUrl"> </iframe>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { urlByCode } from '@/api/graph-app'

const appUrl = ref()
const loadUrlByCode = async (appCode: string) => {
  try {
    const res = await urlByCode(appCode)
    if (res) {
      appUrl.value = res
    }
  } catch (error) {
    console.error('加载图谱抽取应用地址失败:', error)
  }
}
onMounted(() => {
  loadUrlByCode('themeGraphQuestion')
})
</script>
<style lang="scss" scoped>
.container {
  width: 100%;
  height: calc(100vh - 60px - 20px);

  .question-iframe {
    width: 100%;
    height: 100%;
  }
}
</style>
