<template>
  <el-card class="container">
    <article v-html="formatedText" class="article"></article>
  </el-card>
</template>
<script setup lang="ts">
import { useUnStructDataStore } from '@/store/modules/unstructdata-manage'
import { computed } from 'vue'

const store = useUnStructDataStore()

const formatedText = computed(() => {
  return store.document.replace(/\n/g, '<br><br>')
})
</script>
<style lang="scss" scoped>
.container {
  .scroll-bar {
    height: calc(100vh - 80px);
    .article {
      border: 2px solid var(--border-color);
      padding: 10px;
      text-align: left;
    }
  }
}
</style>
