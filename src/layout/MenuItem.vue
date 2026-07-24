<template>
  <template v-for="item in menuData" :key="item.path">
    <el-sub-menu v-if="item.children && item.children.length > 0" :index="item.path">
      <template #title>
        <el-icon>
          <SvgIcon :icon="String(item.meta?.icon)" />
        </el-icon>
        <span>{{ item.meta?.title }}</span>
      </template>
      <MenuItem :menu-data="item.children"></MenuItem>
    </el-sub-menu>
    <el-menu-item v-else :index="item.path">
      <el-icon>
        <SvgIcon :icon="String(item.meta?.icon)" />
      </el-icon>
      <template #title>
        <span>{{ item.meta?.title }}</span>
      </template>
    </el-menu-item>
  </template>
</template>
<script setup lang="ts">
import SvgIcon from '@/components/icon/SvgIcon.vue'
import { type RouteRecordRaw } from 'vue-router'
import * as ElementPlusIcons from '@element-plus/icons-vue'
defineOptions({
  name: 'MenuItem',
})

interface Props {
  menuData: RouteRecordRaw[]
}
withDefaults(defineProps<Props>(), {
  menuData: () => [],
})

// 图标处理逻辑
const iconComponents = Object.entries(ElementPlusIcons).reduce(
  (acc, [name, component]) => {
    acc[name.toLowerCase()] = component
    return acc
  },
  {} as Record<string, unknown>
)
/**
 * 根据图标名称获取对应的图标组件
 *
 * @param iconName 图标名称，可选参数
 * @returns 返回对应的图标组件，如果没有传入图标名称或者传入的图标名称不存在，则默认返回 ElementPlus 的 Menu 图标组件
 */
const getIconComponent = (iconName?: string) => {
  if (!iconName) return ElementPlusIcons.Menu
  return iconComponents[iconName.toLowerCase()] || ElementPlusIcons.Menu
}
</script>
<style lang="scss" scoped></style>
