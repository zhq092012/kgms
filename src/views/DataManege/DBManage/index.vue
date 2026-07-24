<template>
  <div class="container">
    <el-tabs v-model="store.currentTab" @tab-click="handleTabClick" class="el-tabs--topbar">
      <el-tab-pane v-for="tab in tabs" :label="tab.label" :name="tab.name">
        <component :is="currentComponent" :key="store.currentTab"></component>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script setup lang="ts">
import type { TabsPaneContext } from 'element-plus'
import { computed, shallowRef } from 'vue'
import TableToRelation from './DataSet/TableToRelation.vue'
import DataSouceManage from './DataSouce/DataSouceManage.vue'
import { useDataManageStore } from '@/store/modules/data-manage'
const store = useDataManageStore()
//数据管理store
const tabs = shallowRef([
  {
    label: '数据源管理',
    name: 'datasouce',
    comp: DataSouceManage,
  },
  {
    label: '构建关系',
    name: 'relation',
    comp: TableToRelation,
  },
])

const currentComponent = computed(() => {
  return tabs.value.find((tab) => tab.name === store.currentTab)?.comp
})
// 改变tab
const handleTabClick = (tab: TabsPaneContext, event: Event) => {
  store.setCurrentTab(String(tab.paneName))
}
</script>
<style lang="scss" scoped>
.container {
  width: 100%;
  height: 100%;
  .el-tabs--topbar {
    width: 100%;
    height: 100%;
  }
}
</style>
