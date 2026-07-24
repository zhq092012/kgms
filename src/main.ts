import { createApp } from 'vue'
import App from './App.vue'
import store from './store'
import router from './router'
import './style.css'

import * as ElementPlusIcons from '@element-plus/icons-vue'
import '@/styles/dark/index.scss'
import { renderWithQiankun, qiankunWindow } from 'vite-plugin-qiankun/dist/helper'
import SvgIcon from './components/icon/SvgIcon.vue'
// 引入 iconfont symbol 文件
import './assets/iconfont/iconfont.js'
// 引入 cesium 样式
import 'cesium/Build/Cesium/Widgets/widgets.css'
window.CESIUM_BASE_URL = '/cesium/'
let instance: ReturnType<typeof createApp> | null = null
interface RenderProps {
  container?: HTMLElement
}
function render(props: RenderProps) {
  const { container } = props
  instance = createApp(App)
  instance.use(store)
  // instance.use(ElementPlus, { namespace: 'atlas-app' })
  instance.use(router)

  // 注册所有图标组件
  for (const [key, component] of Object.entries(ElementPlusIcons)) {
    instance.component(key, component)
  }
  instance.component('SvgIcon', SvgIcon)

  instance.mount(container?.querySelector('#atlas-app') || '#atlas-app')
}
renderWithQiankun({
  mount(props) {
    render(props)
  },
  bootstrap() {
    console.log('子应用启动--bootstrap')
  },
  unmount(props: any) {
    console.log(`子应用卸载--unmount:${props}`)
  },
  update(props: any) {
    console.log(`子应用更新--update:${props}`)
  },
})
// 独立运行
if (!qiankunWindow.__POWERED_BY_QIANKUN__) {
  render({})
}
