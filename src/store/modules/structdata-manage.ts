import type { AriPlane, Artillery, Bomb, Misile, PersonMan, PlanData, Vessel } from 'datamanage'
import { defineStore } from 'pinia'
/**
 * airPlane:飞机
 * vessel：舰船
 * artillery:火炮
 * bomb:爆炸物
 * misile:导弹
 */
interface State {
  airPlane: AriPlane | null
  vessel: Vessel | null
  artillery: Artillery | null
  bomb: Bomb | null
  misile: Misile | null
  person: PersonMan | null
  plan: PlanData | null
}
export const useStructDataStore = defineStore('structdata-manage', {
  state: (): State => {
    return {
      airPlane: null,
      vessel: null,
      artillery: null,
      bomb: null,
      misile: null,
      person: null,
      plan: null,
    }
  },
  actions: {
    async saveAirPlane(airPlane: AriPlane) {
      this.airPlane = airPlane
    },
    async clearAirPlane() {
      this.airPlane = null
    },
    async saveVessel(vessel: Vessel) {
      this.vessel = vessel
    },
    async clearVessel() {
      this.vessel = null
    },
    async saveArtillery(artillery: Artillery) {
      this.artillery = artillery
    },
    async clearArtillery() {
      this.artillery = null
    },
    async saveBomb(bomb: Bomb) {
      this.bomb = bomb
    },
    async clearBomb() {
      this.bomb = null
    },
    async saveMisile(misile: Misile) {
      this.misile = misile
    },
    async clearMisile() {
      this.misile = null
    },
    async savePerson(person: PersonMan) {
      this.person = person
    },
    async clearPerson() {
      this.person = null
    },
    async savePlan(plan: PlanData) {
      this.plan = plan
    },
    async clearPlan() {
      this.plan = null
    },
  },
  persist: {
    pick: ['person'],
  },
})
