<template>
  <el-table :data="params" size="small" style="margin: 12px 0">
    <el-table-column prop="name" label="参数" width="140" />
    <el-table-column prop="in" label="位置" width="80">
      <template #default="{ row }">
        <el-tag size="small">{{ row.in }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="schema?.type" label="类型" width="100" />
    <el-table-column prop="required" label="必填" width="70">
      <template #default="{ row }">
        {{ row.required ? '是' : '否' }}
      </template>
    </el-table-column>
    <el-table-column prop="description" label="说明" />
  </el-table>
</template>

<script setup lang="ts">
defineProps<{ params: any[] }>()
</script>
