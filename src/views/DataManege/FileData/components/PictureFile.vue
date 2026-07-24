<template>
  <template v-if="route.name === 'PictureFile'">
    <div class="container">
      <div class="piclist" v-for="pic in pictures" :key="pic.cid">
        <el-card body-style="cursor:pointer" @click="detail(pic.cid)">
          <div slot="header">
            <img :src="Picture" alt="" srcset="" />
          </div>
          <div class="card-content">
            <el-text>{{ pic.name }}</el-text>
            <el-text>图片数量:{{ pic.imagecount && pic.imagecount > 0 ? `${pic.imagecount}张` : `暂无图片` }}</el-text>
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
import { getAllPicture } from '@/api/data-manage/datamanage'
import type { PictureData } from '@/types/data-manage/datamanage'
import { onMounted, ref } from 'vue'
import Picture from '@/assets/img/crawl.png'
import { useRoute, useRouter } from 'vue-router'
const router = useRouter()
const route = useRoute()
const pictures = ref<PictureData[]>([])
const loadData = async () => {
  const res = await getAllPicture()
  if (res && res.length > 0) {
    pictures.value = res
  }
}
const detail = (type: number) => {
  router.push({ name: 'PictureDetail', params: { type: type } })
}
onMounted(() => {
  loadData()
})
</script>
<style lang="scss" scoped>
.container {
  display: flex;
  gap: 10px;
  .piclist {
    img {
      height: 200px;
      width: 200px;
    }
    .card-content {
      display: flex;
      flex-direction: column;
    }
  }
}
</style>
