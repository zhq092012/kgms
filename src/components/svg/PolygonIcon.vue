<!-- PolygonIcon.vue -->
<template>
  <svg class="polygon-icon" :viewBox="viewBox" preserveAspectRatio="xMidYMid meet">
    <!-- 多边形 -->
    <polygon
      :points="pointsStr"
      fill="var(--poly-fill, rgba(70,130,180,.3))"
      stroke="var(--poly-stroke, #4682b4)"
      stroke-width="2"
    />

    <!-- 顶点图标 -->
    <image
      v-for="(p, i) in points"
      :key="i"
      :href="iconSrc"
      :x="p.x - iconSize / 2"
      :y="p.y - iconSize / 2"
      :width="iconSize"
      :height="iconSize"
    />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface Point {
  x: number
  y: number
}

interface Props {
  /** 顶点坐标 */
  points: Point[]
  /** 顶点图标地址 */
  iconSrc: string
  /** 图标尺寸（px） */
  iconSize?: number
  /** 四周留白（px） */
  padding?: number
}

const props = withDefaults(defineProps<Props>(), {
  iconSize: 16,
  padding: 8,
})

/* 计算 viewBox */
const viewBox = computed(() => {
  const xs = props.points.map((p) => p.x)
  const ys = props.points.map((p) => p.y)
  const minX = Math.min(...xs) - props.padding
  const minY = Math.min(...ys) - props.padding
  const maxX = Math.max(...xs) + props.padding
  const maxY = Math.max(...ys) + props.padding
  return `${minX} ${minY} ${maxX - minX} ${maxY - minY}`
})

/* 生成 polygon 的 points 字符串 */
const pointsStr = computed(() => props.points.map((p) => `${p.x},${p.y}`).join(' '))
</script>

<style scoped lang="scss">
.polygon-icon {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
