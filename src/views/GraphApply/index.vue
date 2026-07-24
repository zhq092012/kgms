<template>
  <template v-if="route.name === 'ThemeGraph'">
    <div class="container">
      <div class="nav-bar">
        <el-button type="primary" @click="handleNewGraph" plain round>创建主题图谱</el-button>
        <el-button type="danger" @click="handleDelete('')" plain round>批量删除({{ selectGraphs.length }})</el-button>
      </div>

      <div class="content-box">
        <el-card class="card" v-for="(graph, idx) in graphList" :key="idx">
          <div>
            <el-descriptions class="desc" :column="1" :border="true" size="small">
              <el-descriptions-item>
                <template #label>
                  <el-checkbox
                    :value="graph.theme_name"
                    style="padding-left: 10px"
                    v-model="selectGraphs"
                  ></el-checkbox>
                </template>
                <div class="imgbox">
                  <img
                    :src="graph.theme_versions[0].base64_data"
                    alt=""
                    srcset=""
                    style="object-fit: fill; width: 100px; height: 100px"
                  />
                </div>
              </el-descriptions-item>
              <el-descriptions-item>
                <template #label>
                  <div style="width: 80px; display: inline-block">主题图谱名称</div>
                </template>
                <div style="display: flex; align-items: center; justify-content: space-between">
                  <el-text tag="b"> {{ graph.theme_name }}</el-text>
                </div>
              </el-descriptions-item>
              <el-descriptions-item label="主题图谱信息">
                <div class="graph-info">
                  <div class="graph-info-item">
                    <span class="graph-info-label">最新版本</span>
                    <span class="graph-info-value"> {{ graph.theme_versions[0].version }}</span>
                  </div>
                  <div class="graph-info-item">
                    <span class="graph-info-label">点类型个数</span>
                    <span class="graph-info-value"> {{ graph.theme_versions[0].node_count }}</span>
                  </div>
                  <div class="graph-info-item">
                    <span class="graph-info-label">边类型个数</span>
                    <span class="graph-info-value"> {{ graph.theme_versions[0].type_count }}</span>
                  </div>
                  <div class="graph-info-item">
                    <span class="graph-info-label">关系个数</span>
                    <span class="graph-info-value"> {{ graph.theme_versions[0].relation_count }}</span>
                  </div>
                </div>
              </el-descriptions-item>

              <el-descriptions-item label="主题图谱标签">
                <div style="height: 82px; width: 250px; overflow: hidden">
                  <el-space :size="5" spacer="" wrap>
                    <el-tag
                      type="success"
                      v-for="tag in graph.theme_versions[0].theme_types.filter((s) => s !== '').slice(0, 10)"
                      :key="tag"
                      style="cursor: pointer"
                      @click="showThemeDetail(graph.theme_name, tag, graph.theme_versions[0].version)"
                      round
                    >
                      {{ tag }}
                    </el-tag>
                  </el-space>
                </div>
              </el-descriptions-item>
              <el-descriptions-item label="创建时间">
                {{ dayjs(graph.theme_versions[0].created_at).format('YYYY-MM-DD HH:mm:ss') }}
              </el-descriptions-item>
              <el-descriptions-item label="更新时间">
                {{ dayjs(graph.theme_versions[0].updated_at).format('YYYY-MM-DD HH:mm:ss') }}
              </el-descriptions-item>
              <el-descriptions-item label="操作">
                <el-button
                  type="primary"
                  size="small"
                  @click="showThemeDetail(graph.theme_name, '', graph.theme_versions[0].version)"
                  plain
                  round
                  >详情</el-button
                >
                <el-button type="danger" size="small" @click="handleDelete(graph.theme_name)" plain round
                  >删除</el-button
                >
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </div>
    </div>
  </template>
  <template v-else>
    <router-view></router-view>
  </template>
</template>
<script setup lang="ts">
import { deleteThemeGraph, getThemeGraphList } from '@/api/graph-apply'
import type { ThemeGraph_1 } from '@/types/graph-apply'
import { dayjs, ElMessage, ElMessageBox } from 'element-plus'
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const router = useRouter()
const route = useRoute()

// 显示主题图谱详情
const showThemeDetail = (themeName: string, tag: string, currentVersion: string) => {
  const versions = graphList.value.find((s) => s.theme_name === themeName)?.theme_versions.map((s) => s.version)
  router.push({
    name: 'ThemeGraphDetail',
    params: {
      name: JSON.stringify([themeName, tag, versions, currentVersion]),
    },
  })
}
const selectGraphs = ref([])
// 删除主题图谱
const handleDelete = (theme_name = '') => {
  if (theme_name !== '') {
    ElMessageBox.confirm('确认删除?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(async () => {
      const res = await deleteThemeGraph([theme_name])
      if (res.code === 200) {
        ElMessage.success('删除成功')
        loadData()
      } else {
        ElMessage.warning(res.detail)
      }
    })
  } else {
    if (selectGraphs.value.length > 0) {
      ElMessageBox.confirm('确认删除?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(async () => {
        const res = await deleteThemeGraph(selectGraphs.value)
        if (res.code === 200) {
          ElMessage.success('删除成功')
          loadData()
        } else {
          ElMessage.warning(res.detail)
        }
      })
    }
  }
}

// 创建主题图谱
const handleNewGraph = () => {
  router.push({ name: 'ThemeGraphCreate' })
}
watch(
  () => route.name,
  () => {
    loadData()
  }
)
onMounted(() => {
  loadData()
})

const graphList = ref<ThemeGraph_1[]>([])
async function loadData() {
  const res = await getThemeGraphList()
  graphList.value = res.data.list
}
</script>
<style lang="scss" scoped>
.container {
  .nav-bar {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    gap: 10px;
    padding-bottom: 10px;
    .select {
      width: 200px;
      padding-right: 10px;
    }
  }

  .content-box {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    .card {
      width: 400px;
      .desc {
        .imgbox {
          margin: -4px -7px;
          display: flex;
          justify-content: center;
          background: var(--app-bg-color);
        }
        .graph-info {
          display: flex;
          gap: 10px;
          .graph-info-item {
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            align-items: center;
          }
        }
      }
    }
  }
}
</style>
