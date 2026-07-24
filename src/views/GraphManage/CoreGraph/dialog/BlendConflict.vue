<template>
  <div class="container">
    <el-dialog title="融合确认列表" v-model="dialogVisible" width="800">
      <div class="main">
        <div>
          <el-text>实体（目标图谱）</el-text>
          <el-table :data="targetTable" style="width: 100%" border> </el-table>
        </div>
        <div>
          <el-text>实体（候选图谱）</el-text>
          <el-table :data="sourceTable" style="width: 100%" border> </el-table>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'

const dialogVisible = defineModel()
const targetTable = ref([])
const sourceTable = ref([])
</script>
<style lang="scss" scoped>
.container {
  .main {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
