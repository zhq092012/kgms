import { defineStore } from 'pinia'
interface State {
  document: string
}
export const useUnStructDataStore = defineStore('unstructdata-manage', {
  state: (): State => {
    return {
      document: '',
    }
  },
  actions: {
    async setDocument(document: string) {
      this.document = document
    },
  },
})
