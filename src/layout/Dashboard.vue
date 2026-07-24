<template>
  <el-container class="atlas-app-layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '220px'" class="aside-wrapper" v-show="!layoutStore.isFullScreen">
      <div class="logo">
        <el-icon style="padding-right: 5px">
          <img height="20" width="20" src="/favicon.ico" />
        </el-icon>
        <span v-show="!isCollapse" style="color: #fff"> 知识图谱 </span>
      </div>
      <MenuTree :menu-data="menus" :active-menu="activeMenu" :is-collapse="isCollapse" />
    </el-aside>
    <el-container>
      <!-- 头部 -->
      <el-header class="header-wrapper" v-show="!layoutStore.isFullScreen">
        <div class="header-left">
          <el-icon class="collapse-icon" @click="toggleCollapse" color="#fff">
            <component :is="isCollapse ? 'Expand' : 'Fold'" />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item
              v-for="item in breadcrumbList"
              :key="item.path"
              :to="item.meta?.isLink !== false ? item.path : ''"
            >
              {{ item.meta?.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
      </el-header>

      <!-- 主内容区 -->
      <el-scrollbar class="scroller-bar" v-if="!layoutStore.isFullScreen">
        <el-main class="main-wrapper">
          <router-view v-slot="{ Component }">
            <component :is="Component" />
          </router-view>
        </el-main>
      </el-scrollbar>
      <el-main class="main-wrapper-nopadding" v-else>
        <router-view v-slot="{ Component }">
          <component :is="Component" />
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter, type RouteRecordRaw } from 'vue-router'
import MenuTree from './MenuTree.vue'
import { useLayoutStore } from '@/store/modules/layout'
const layoutStore = useLayoutStore()
// 获取路由实例
const route = useRoute()
const router = useRouter()

// 侧边栏折叠状态
const isCollapse = ref(false)
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

// 修改菜单生成逻辑（确保路径正确性）
const generateMenus = (routes: RouteRecordRaw[], parentPath: string = ''): RouteRecordRaw[] => {
  return routes.map((route) => {
    const absolutePath = parentPath ? `${parentPath}/${route.path}` : `/${route.path}`
    if (route.children) {
      route.children = generateMenus(route.children, absolutePath)
    }
    return {
      ...route,
      path: absolutePath,
    }
  })
}

// 获取路由配置（需根据实际路由配置调整）
const routes = ref<RouteRecordRaw[]>([...router.options.routes])
const menus = ref<RouteRecordRaw[]>([])
const filterRoutes = (routers: RouteRecordRaw[]): RouteRecordRaw[] => {
  return routers.reduce((filtered: RouteRecordRaw[], route: RouteRecordRaw) => {
    if (route.meta?.showInMenu === false) {
      return filtered
    }
    const filteredChildren = route.children ? filterRoutes(route.children) : []
    const newRoute = {
      ...route,
      children: filteredChildren.length ? filteredChildren : undefined,
    }
    filtered.push(newRoute as RouteRecordRaw)
    return filtered
  }, [])
}
// 更新菜单处理逻辑
if (routes.value.length > 0) {
  const _routes = routes.value.find((s) => s.name === 'home')?.children
  if (_routes) {
    const filteredRoutes = filterRoutes(_routes)
    const _menus = generateMenus(filteredRoutes as RouteRecordRaw[])
    menus.value = _menus
  }
}

// 当前激活菜单
const activeMenu = computed(() => {
  return route.path
})

// 面包屑导航
const breadcrumbList = computed(() => {
  return route.matched.filter((item) => item.meta?.title)
})

onMounted(() => {})

onUnmounted(() => {})
</script>

<style lang="scss" scoped>
.atlas-app-layout-container {
  .aside-wrapper {
    transition: width 0.3s;
    overflow: hidden;
    .logo {
      height: 60px;
      line-height: 60px;
      text-align: center;
      font-size: 18px;
      font-weight: bold;
      display: flex;
      align-items: center;
      justify-content: start;
      padding-left: 20px;
      background: var(--menu-bg-color);
    }
  }

  .header-wrapper {
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: relative;
    background: linear-gradient(135deg, #27415b 0%, #27415b 100%);

    .header-left {
      display: flex;
      align-items: center;

      .collapse-icon {
        margin-right: 20px;
        font-size: 20px;
        cursor: pointer;
      }
    }

    .header-right {
      display: flex;
      gap: 5px;
      .tips {
        display: flex;
        align-items: center;
      }
      .user-info {
        display: flex;
        align-items: center;

        cursor: pointer;

        .username {
          margin-left: 8px;
        }
      }
    }
  }

  .scroller-bar {
    height: calc(100vh - 60px);
  }

  .main-wrapper {
    padding: 10px;
    width: 100%;
    overflow-x: hidden;
  }
  .main-wrapper-nopadding {
    width: 100%;
    padding: 0;
    overflow: hidden;
  }
}
</style>
