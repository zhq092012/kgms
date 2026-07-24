
import { createSnapshotToken, getSnapshotList, } from "@/api/snap-shot"
import type { Isnapshot } from "@/types/snap-shot"
import { defineStore } from "pinia"

interface State {
  snaphotList: Isnapshot[] | null
}
export const useSnapHotStore = defineStore('snap-manage', {
  state: (): State => {
    return {
      snaphotList: []
    }
  },
  getters: {},
  actions: {
    // 获取快照列表
    async getSnapshotList(data: { name: string, project_id: number }) {
      const _snapHotList = await getSnapshotList(data)
      if (_snapHotList) {
        this.snaphotList = _snapHotList.data
      }
    },
    // 获取快照分享token
    async shareSnapsHot(snapshot_id: number) {
      const _shareSnapsHot = await createSnapshotToken({ snapshot_id: snapshot_id, timedelta: 0 })
      if (_shareSnapsHot) {
        console.log(_shareSnapsHot);
      }
    },

  },
  persist: {
    storage: localStorage,
    pick: ['snaphotList']
  }
})
