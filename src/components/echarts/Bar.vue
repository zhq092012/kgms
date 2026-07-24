<template>
  <div class="chartDom" ref="chartRef"></div>
</template>
<script setup lang="ts">
import * as echarts from 'echarts'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
type EchartsOption = echarts.EChartsOption
interface Props {
  option: EchartsOption | undefined
}
const props = defineProps<Props>()
const chartRef = ref<HTMLDivElement>()
const barchart = ref<echarts.ECharts>()
onMounted(() => {
  initBarChart()
})
watch(
  () => props.option,
  () => {
    initBarChart()
  },
  { deep: true }
)

const initBarChart = () => {
  barchart.value && barchart.value.dispose()
  barchart.value = echarts.init(chartRef.value)
  props.option && barchart.value.setOption(props.option)
}

onBeforeUnmount(() => {
  barchart.value && barchart.value.dispose()
})
</script>
<style lang="scss" scoped>
.chartDom {
  width: 100%;
  height: 100%;
}
</style>
