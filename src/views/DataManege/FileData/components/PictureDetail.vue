<template>
  <div class="pic-container">
    <div class="nav-bar">
      <el-select class="select" v-model="selectPicType" placeholder="" @change="handleTypeChange">
        <el-option v-for="item in picTypes" :key="item" :label="item" :value="item"> </el-option>
      </el-select>
    </div>

    <div class="card-page-box">
      <el-card v-for="pic in pictures" :key="pic.cid" body-style="height:150px;width:150px">
        <img v-if="pic.path" :src="serverUrl + pic.path" alt="加载失败" srcset="" @error="imgLoadError" />
      </el-card>
    </div>
    <div class="pagination-box" v-if="total > 0">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="page_size"
        :page-sizes="[24, 48, 72]"
        layout="total,sizes,prev, pager, next,jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      >
      </el-pagination>
    </div>
  </div>
</template>
<script setup lang="ts">
import { getAllPicturesById, getAllPicturesByType, getPicTypes } from '@/api/data-manage/datamanage'
import type { PicDetail } from '@/types/data-manage/datamanage'
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import Picture from '@/assets/img/crawl.png'

const route = useRoute()
const selectPicType = ref('全部')
const picTypes = ref<string[]>([])
const pictures = ref<PicDetail[]>([])
const page = ref(1)
const page_size = ref(24)
const total = ref(0)
const picType = ref<number>(0)
const serverUrl = computed(() => {
  return import.meta.env.VITE_SERVER_URL + '/images/'
})
const handleSizeChange = async (val: number) => {
  page_size.value = val
  loadData()
}
const handleTypeChange = async () => {
  const res = await getAllPicturesByType(page.value, page_size.value, picType.value, selectPicType.value)
  if (res.result) {
    pictures.value = res.data
    total.value = res.count
  }
}
const handleCurrentChange = async (val: number) => {
  page.value = val
  loadData()
}
const imgLoadError = (e: Event) => {
  ;(e.target as any).src = Picture
}
const loadData = async () => {
  const types = await getPicTypes(picType.value)
  picTypes.value = ['全部', ...types]
  const pics = await getAllPicturesById(page.value, page_size.value, picType.value)
  if (pics.result) {
    pictures.value = pics.data
    total.value = pics.count
  }
}
onMounted(() => {
  picType.value = Number(route.params.type)
  loadData()
})
</script>
<style lang="scss" scoped>
.pic-container {
  .nav-bar {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    gap: 10px;
    .select {
      max-width: 200px;
    }
  }
  .card-page-box {
    display: flex;
    gap: 10px;
    padding: 10px 0;
    flex-wrap: wrap;
    img {
      width: 150px;
      height: 150px;
    }
  }
  .pagination-box {
    padding: 10px;
    display: flex;
    justify-content: flex-start;
  }
}
</style>
