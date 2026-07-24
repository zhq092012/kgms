<template>
  <template v-if="route.name === 'CoreKgVersion'">
    <div class="container">
      <div class="table-box">
        <TableWithPage :table-data="versionTablePageData" :count="total" @load-page-data="loadPageData">
          <el-table-column prop="version_number" label="版本号" :show-overflow-tooltip="true"> </el-table-column>
          <el-table-column prop="name" label="版本名称" :show-overflow-tooltip="true"> </el-table-column>
          <el-table-column label="提交时间">
            <template #default="scope">
              <span>{{ dayjs(scope.row.submit_time).format('YYYY-MM-DD HH:mm:ss') }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="submitted_by" label="提交人"> </el-table-column>
          <el-table-column label="是否同步">
            <template #default="scope">
              <el-text v-if="scope.row.synchronization === 1" type="success">已同步</el-text>
              <el-text v-if="scope.row.synchronization === 0" type="danger">未同步</el-text>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button type="primary" plain size="small" @click="showVersionDetail(scope.row.version_number)" round
                >详情</el-button
              >
            </template>
          </el-table-column>
        </TableWithPage>
      </div>
    </div>
  </template>
  <template v-else>
    <router-view></router-view>
  </template>
</template>
<script setup lang="ts">
import { getVersionByPage } from '@/api/graph-manage/graphmanage'
import type { VersionData } from '@/types/graph-manage'
import dayjs from 'dayjs'
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TableWithPage from '@/components/table/TableWithPage.vue'
import { useGraphStore } from '@/store/modules/graph-manage'
const store = useGraphStore()
const router = useRouter()
const route = useRoute()
onMounted(() => {
  loadPageData(1, 10)
  syncData()
})
const total = ref(0)
const versionTablePageData = ref<VersionData[]>([])

const showVersionDetail = (id: string) => {
  store.saveVersionId(id)
  router.push({
    name: 'CoreKgCache',
  })
}
async function loadPageData(page: number, page_size: number) {
  const res = await getVersionByPage(page, page_size)
  if (res.result) {
    versionTablePageData.value = res.data
    total.value = res.count
  }
}

async function syncData() {
  loadPageData(1, 10)
}
</script>
<style lang="scss" scoped>
.container {
  :deep(.atlas-app-card__body) {
    padding: 10px;
  }
  .nav-bar {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    padding: 5px;
    gap: 10px;
    background: var(--nav-bar-background);
  }
}
</style>
