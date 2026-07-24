import { defineStore } from 'pinia'
interface State {
  isFullScreen: boolean
}
export const useLayoutStore = defineStore('layout-store', {
  state: (): State => {
    return {
      isFullScreen: false,
    }
  },
  actions: {
    changeFullScreen(isFullScreen: boolean) {
      this.isFullScreen = isFullScreen
    },
  },
})
