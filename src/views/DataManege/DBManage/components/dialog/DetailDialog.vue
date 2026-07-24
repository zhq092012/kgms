<template>
  <!-- 详情dialog -->
  <el-dialog v-model="dialogVisible" title="原始数据" width="800">
    <template v-if="detailType === 'article'">
      <div v-html="props.article"></div>
    </template>

    <template #footer>
      <el-button @click="dialogVisible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
interface Props {
  article: string
  detailType: string
}
const props = withDefaults(defineProps<Props>(), {
  article: '',
  detailType: 'article',
})
const dialogVisible = defineModel()
</script>
<style lang="scss" scoped>
.pagination-box {
  display: flex;
  justify-content: flex-end;
  padding: 10px;
}
</style>
