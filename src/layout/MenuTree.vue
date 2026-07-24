<template>
  <el-menu
    :default-active="activeMenu"
    :collapse="isCollapse"
    unique-opened
    router
    class="side-bar--menu"
    @select="handleMenuSelect"
  >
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
  </el-menu>
</template>
<script setup lang="ts">
import SvgIcon from '@/components/icon/SvgIcon.vue'
import { type RouteRecordRaw } from 'vue-router'
import * as ElementPlusIcons from '@element-plus/icons-vue'
import MenuItem from './MenuItem.vue'
defineOptions({
  name: 'MenuTree',
})

interface Props {
  activeMenu?: string
  isCollapse?: boolean
  menuData: RouteRecordRaw[]
}
const props = withDefaults(defineProps<Props>(), {
  activeMenu: '',
  isCollapse: false,
  menuData: () => [],
})

const handleMenuSelect = () => {}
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
<style lang="scss" scoped>
.side-bar--menu {
  height: calc(100vh - 60px);
  border-right: none;
  background: linear-gradient(135deg, rgb(26, 60, 91) 0%, rgb(38, 64, 89) 100%);
  overflow-x: hidden;
  overflow-y: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.side-bar--menu::-webkit-scrollbar {
  width: 0;
  height: 0;
}
</style>
