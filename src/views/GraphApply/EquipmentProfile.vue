<template>
  <div v-if="route.name === 'EquipmentProfile'" class="container">
    <div class="search">
      <div class="l-panel">
        <div
          v-for="sch in searchInfo"
          :key="sch.id"
          :class="{ 'l-panel__item': true, active: searchStr.includes(sch.name) }"
          @click="addSearch(sch.name)"
        >
          <span style="padding-right: 5px"> {{ sch.name }}</span>
        </div>
      </div>
      <div class="r-panel">
        <div class="r-panel__item" v-for="tag in selectedSearchInfo?.children" :key="tag.id">
          <span class="tag-one">{{ tag.name }}</span>
          <span
            :class="{ 'tag-other': true, active: searchMap.get(tagson.parent) === tagson.name }"
            v-for="tagson in tag.children"
            :key="tagson.id"
            @click="addSearchSon(tagson.name, tagson.parent)"
            >{{ tagson.name }}</span
          >
        </div>
      </div>
    </div>
    <div class="main">
      <div class="nav">
        <span>飞机类型:</span>
        <el-select placeholder="请选择" v-model="selectedAirplane" class="select">
          <el-option :value="item" :label="item" v-for="(item, idx) in airplaneList" :key="idx"> </el-option>
        </el-select>
      </div>
      <div class="content-box">
        <div class="card-box" v-for="p in airplanes" :key="p._id">
          <img :src="getImg(p.image)" alt="" style="width: 100%; height: 150px" />
          <div class="card-box__name">
            <div class="card-box__name_l">
              {{ p.name.substring(0, 10) }}
              <img :src="getFlagByCountry(p.manufacture || '')" alt="" srcset="" style="height: 20px; width: 20px" />
            </div>
            <div>
              <el-button type="primary" plain size="small" @click="detail(p._id, p.name)">查看画像</el-button>
            </div>
          </div>
          <el-tooltip effect="dark" :content="p.introduction" placement="bottom">
            <div class="card-box__desc">
              {{ p.introduction && p.introduction.length > 20 ? p.introduction.substring(0, 20) + '...' : '' }}
            </div>
          </el-tooltip>
        </div>
      </div>
      <div class="pagination-box">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="page_size"
          :page-sizes="[10, 20, 40, 80]"
          layout="total,sizes,prev, pager, next,jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        >
        </el-pagination>
      </div>
    </div>
  </div>
  <div v-else>
    <router-view></router-view>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import usFlag from '@/assets/img/profile/us.svg'
import zhFlag from '@/assets/img/profile/zh.svg'
import fgFlag from '@/assets/img/profile/fg.svg'
import ygFlag from '@/assets/img/profile/yg.svg'
import jpFlag from '@/assets/img/profile/jp.svg'
import dgFlag from '@/assets/img/profile/dg.svg'
import elsFlag from '@/assets/img/profile/els.svg'
import indiaFlag from '@/assets/img/profile/in.svg'
import trqFlag from '@/assets/img/profile/trq.svg'
import baxiFlag from '@/assets/img/profile/baxi.svg'
import hgFlag from '@/assets/img/profile/hg.svg'
import jndFlag from '@/assets/img/profile/jnd.svg'
import rsFlag from '@/assets/img/profile/rs.svg'
import adlFlag from '@/assets/img/profile/adl.svg'
import wukelanFlag from '@/assets/img/profile/wukelan.svg'
import nanfeiFlag from '@/assets/img/profile/nanfei.svg'
import xibanyaFlag from '@/assets/img/profile/xibanya.svg'
import ruidianFlag from '@/assets/img/profile/ruidian.svg'
import jiekeFlag from '@/assets/img/profile/jieke.svg'
import ylangFlag from '@/assets/img/profile/ylang.svg'
import saierweiyaFlag from '@/assets/img/profile/saierweiya.svg'
import yidaliFlag from '@/assets/img/profile/yidali.svg'
import baielsFlag from '@/assets/img/profile/baiels.svg'
import aodaliyaFlag from '@/assets/img/profile/aodaliya.svg'
import agentingFlag from '@/assets/img/profile/agenting.svg'
import helanFlag from '@/assets/img/profile/helan.svg'
import PakistanFlag from '@/assets/img/profile/Pakistan.svg'
import PolandFlag from '@/assets/img/profile/Poland.svg'
import RomaniaFlag from '@/assets/img/profile/Romania.svg'
import VenezuelaFlag from '@/assets/img/profile/Venezuela.svg'

import { useRoute, useRouter } from 'vue-router'
import type { EquipmentListItem } from '@/types/graph-apply'
import { useGraphApplyStore } from '@/store/modules/graph-apply'
import { getEquipmentPageList } from '@/api/graph-app'
import { getEquipmentCountryList } from '@/api/graph-apply'
const store = useGraphApplyStore()
const router = useRouter()
const route = useRoute()
const searchStr = ref(['空基装备'])
const searchInfo = ref([
  {
    id: '1',
    name: '天基装备',
    children: [
      {
        id: '1',
        name: '所属国家',
        children: [],
      },
      {
        id: '2',
        name: '装备类型',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备类型',
          },
          {
            id: '2',
            name: '卫星',
            parent: '装备类型',
          },
        ],
      },
      {
        id: '3',
        name: '装备用途',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备用途',
          },
          {
            id: '2',
            name: '战斗任务',
            parent: '装备用途',
          },
          {
            id: '3',
            name: '侦察任务',
            parent: '装备用途',
          },
          {
            id: '4',
            name: '运输任务',
            parent: '装备用途',
          },
          {
            id: '5',
            name: '防空任务',
            parent: '装备用途',
          },
          {
            id: '6',
            name: '电子战任务',
            parent: '装备用途',
          },
          {
            id: '7',
            name: '反潜任务',
            parent: '装备用途',
          },
        ],
      },
      {
        id: '4',
        name: '技术等级',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '技术等级',
          },
          {
            id: '2',
            name: '先进',
            parent: '技术等级',
          },
          {
            id: '3',
            name: '中等',
            parent: '技术等级',
          },
          {
            id: '4',
            name: '基础',
            parent: '技术等级',
          },
        ],
      },
      {
        id: '5',
        name: '装备年限',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备年限',
          },
          {
            id: '2',
            name: '2000年以前',
            parent: '装备年限',
          },
          {
            id: '3',
            name: '2000-2010年',
            parent: '装备年限',
          },
          {
            id: '4',
            name: '2010-2020年',
            parent: '装备年限',
          },
          {
            id: '5',
            name: '2020年以后',
            parent: '装备年限',
          },
        ],
      },
    ],
  },
  {
    id: '2',
    name: '空基装备',
    children: [
      {
        id: '1',
        name: '所属国家',
        children: [],
      },
      {
        id: '2',
        name: '装备类型',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备类型',
          },
          {
            id: '2',
            name: '飞行器',
            parent: '装备类型',
          },
        ],
      },
      {
        id: '3',
        name: '装备用途',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备用途',
          },
          {
            id: '2',
            name: '战斗任务',
            parent: '装备用途',
          },
          {
            id: '3',
            name: '侦察任务',
            parent: '装备用途',
          },
          {
            id: '4',
            name: '运输任务',
            parent: '装备用途',
          },
          {
            id: '5',
            name: '防空任务',
            parent: '装备用途',
          },
          {
            id: '6',
            name: '电子战任务',
            parent: '装备用途',
          },
          {
            id: '7',
            name: '反潜任务',
            parent: '装备用途',
          },
        ],
      },
      {
        id: '4',
        name: '技术等级',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '技术等级',
          },
          {
            id: '2',
            name: '先进',
            parent: '技术等级',
          },
          {
            id: '3',
            name: '中等',
            parent: '技术等级',
          },
          {
            id: '4',
            name: '基础',
            parent: '技术等级',
          },
        ],
      },
      {
        id: '5',
        name: '装备年限',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备年限',
          },
          {
            id: '2',
            name: '2000年以前',
            parent: '装备年限',
          },
          {
            id: '3',
            name: '2000-2010年',
            parent: '装备年限',
          },
          {
            id: '4',
            name: '2010-2020年',
            parent: '装备年限',
          },
          {
            id: '5',
            name: '2020年以后',
            parent: '装备年限',
          },
        ],
      },
    ],
  },
  {
    id: '3',
    name: '地基装备',
    children: [
      {
        id: '1',
        name: '所属国家',
        children: [],
      },
      {
        id: '2',
        name: '装备类型',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备类型',
          },
          {
            id: '2',
            name: '坦克',
            parent: '装备类型',
          },
          {
            id: '3',
            name: '装甲车',
            parent: '装备类型',
          },
          {
            id: '4',
            name: '发电站',
            parent: '装备类型',
          },
          {
            id: '5',
            name: '核电站',
            parent: '装备类型',
          },
          {
            id: '6',
            name: '发射塔',
            parent: '装备类型',
          },
          {
            id: '7',
            name: '火炮',
            parent: '装备类型',
          },
        ],
      },
      {
        id: '3',
        name: '装备用途',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备用途',
          },
          {
            id: '2',
            name: '战斗任务',
            parent: '装备用途',
          },
          {
            id: '3',
            name: '侦察任务',
            parent: '装备用途',
          },
          {
            id: '4',
            name: '运输任务',
            parent: '装备用途',
          },
          {
            id: '5',
            name: '防空任务',
            parent: '装备用途',
          },
          {
            id: '6',
            name: '电子战任务',
            parent: '装备用途',
          },
          {
            id: '7',
            name: '反潜任务',
            parent: '装备用途',
          },
        ],
      },
      {
        id: '4',
        name: '技术等级',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '技术等级',
          },
          {
            id: '2',
            name: '先进',
            parent: '技术等级',
          },
          {
            id: '3',
            name: '中等',
            parent: '技术等级',
          },
          {
            id: '4',
            name: '基础',
            parent: '技术等级',
          },
        ],
      },
      {
        id: '5',
        name: '装备年限',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备年限',
          },
          {
            id: '2',
            name: '2000年以前',
            parent: '装备年限',
          },
          {
            id: '3',
            name: '2000-2010年',
            parent: '装备年限',
          },
          {
            id: '4',
            name: '2010-2020年',
            parent: '装备年限',
          },
          {
            id: '5',
            name: '2020年以后',
            parent: '装备年限',
          },
        ],
      },
    ],
  },
  {
    id: '4',
    name: '海基装备',
    children: [
      {
        id: '1',
        name: '所属国家',
        children: [],
      },
      {
        id: '2',
        name: '装备类型',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备类型',
          },
          {
            id: '2',
            name: '航空母舰',
            parent: '装备类型',
          },
          {
            id: '3',
            name: '驱逐舰',
            parent: '装备类型',
          },
          {
            id: '4',
            name: '护卫舰',
            parent: '装备类型',
          },
          {
            id: '5',
            name: '核潜艇',
            parent: '装备类型',
          },
          {
            id: '6',
            name: '常规潜艇',
            parent: '装备类型',
          },
        ],
      },
      {
        id: '3',
        name: '装备用途',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备用途',
          },
          {
            id: '2',
            name: '战斗任务',
            parent: '装备用途',
          },
          {
            id: '3',
            name: '侦察任务',
            parent: '装备用途',
          },
          {
            id: '4',
            name: '运输任务',
            parent: '装备用途',
          },
          {
            id: '5',
            name: '防空任务',
            parent: '装备用途',
          },
          {
            id: '6',
            name: '电子战任务',
            parent: '装备用途',
          },
          {
            id: '7',
            name: '反潜任务',
            parent: '装备用途',
          },
        ],
      },
      {
        id: '4',
        name: '技术等级',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '技术等级',
          },
          {
            id: '2',
            name: '先进',
            parent: '技术等级',
          },
          {
            id: '3',
            name: '中等',
            parent: '技术等级',
          },
          {
            id: '4',
            name: '基础',
            parent: '技术等级',
          },
        ],
      },
      {
        id: '5',
        name: '装备年限',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备年限',
          },
          {
            id: '2',
            name: '2000年以前',
            parent: '装备年限',
          },
          {
            id: '3',
            name: '2000-2010年',
            parent: '装备年限',
          },
          {
            id: '4',
            name: '2010-2020年',
            parent: '装备年限',
          },
          {
            id: '5',
            name: '2020年以后',
            parent: '装备年限',
          },
        ],
      },
    ],
  },
  {
    id: '5',
    name: '网基装备',
    children: [
      {
        id: '1',
        name: '所属国家',
        children: [],
      },
      {
        id: '2',
        name: '装备类型',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备类型',
          },
          {
            id: '2',
            name: '雷达站',
            parent: '装备类型',
          },
          {
            id: '3',
            name: '信号塔',
            parent: '装备类型',
          },
        ],
      },
      {
        id: '3',
        name: '装备用途',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备用途',
          },
          {
            id: '2',
            name: '战斗任务',
            parent: '装备用途',
          },
          {
            id: '3',
            name: '侦察任务',
            parent: '装备用途',
          },
          {
            id: '4',
            name: '运输任务',
            parent: '装备用途',
          },
          {
            id: '5',
            name: '防空任务',
            parent: '装备用途',
          },
          {
            id: '6',
            name: '电子战任务',
            parent: '装备用途',
          },
          {
            id: '7',
            name: '反潜任务',
            parent: '装备用途',
          },
        ],
      },
      {
        id: '4',
        name: '技术等级',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '技术等级',
          },
          {
            id: '2',
            name: '先进',
            parent: '技术等级',
          },
          {
            id: '3',
            name: '中等',
            parent: '技术等级',
          },
          {
            id: '4',
            name: '基础',
            parent: '技术等级',
          },
        ],
      },
      {
        id: '5',
        name: '装备年限',
        children: [
          {
            id: '1',
            name: '全部',
            parent: '装备年限',
          },
          {
            id: '2',
            name: '2000年以前',
            parent: '装备年限',
          },
          {
            id: '3',
            name: '2000-2010年',
            parent: '装备年限',
          },
          {
            id: '4',
            name: '2010-2020年',
            parent: '装备年限',
          },
          {
            id: '5',
            name: '2020年以后',
            parent: '装备年限',
          },
        ],
      },
    ],
  },
])
const allCountryList = ref<string[]>()
const getAllCountry = async () => {
  const res = await getEquipmentCountryList()
  if (res.code === 200) {
    const all = [
      {
        id: '0',
        name: '全部',
        parent: '所属国家',
      },
    ]
    allCountryList.value = res.data
    searchInfo.value.forEach((s) => {
      s.children.forEach((c) => {
        if (c.name === '所属国家')
          c.children = all.concat(
            res.data.map((name) => ({
              id: name,
              name: name,
              parent: '所属国家',
            }))
          )
      })
    })
  }
}

const getFlagByCountry = (country: string) => {
  switch (country) {
    case 'China':
      return zhFlag
    case 'Taiwan':
      return zhFlag
    case 'United States':
      return usFlag
    case 'France':
      return fgFlag
    case 'Yugoslavia':
      return saierweiyaFlag
    case 'Russia':
      return elsFlag
    case 'Soviet Union':
      return elsFlag
    case 'Soviet Union / Russia':
      return elsFlag
    case 'Turkiye':
      return trqFlag
    case 'South Korea':
      return hgFlag
    case 'Japan':
      return jpFlag
    case 'United Kingdom':
      return ygFlag
    case 'Ukraine':
      return wukelanFlag
    case 'Germany':
      return dgFlag
    case 'India':
      return indiaFlag
    case 'Israel':
      return elsFlag
    case 'Canada':
      return jndFlag
    case 'Switzerland':
      return rsFlag
    case 'Iran':
      return ylangFlag
    case 'Sweden':
      return ruidianFlag
    case 'Czechoslovakia':
      return jiekeFlag
    case 'Serbia':
      return saierweiyaFlag
    case 'Austria':
      return adlFlag
    case 'Italy':
      return yidaliFlag
    case 'Spain':
      return xibanyaFlag
    case 'South Africa':
      return nanfeiFlag
    case 'Brazil':
      return baxiFlag
    case 'Belarus':
      return baielsFlag
    case 'Argentina':
      return agentingFlag
    case 'Australia':
      return aodaliyaFlag
    case 'Australia / United States':
      return aodaliyaFlag
    case 'Netherlands':
      return helanFlag
    case 'Pakistan':
      return PakistanFlag
    case 'Poland':
      return PolandFlag
    case 'Romania':
      return RomaniaFlag
    case 'Venezuela':
      return VenezuelaFlag
    default:
      return ''
  }
}
const selectedAirplane = ref('全部')
const airplaneList = ref([
  '全部',
  '战斗机',
  '战斗轰炸机',
  '舰载战斗机',
  '战略轰炸机',
  '武装直升机',
  '直升机',
  '轰炸机',
  '预警机',
  '电子战飞机',
  '运输机/加油机',
  '截击机',
  '水上飞机',
  '无人侦察机',
  '无人直升机',
  '攻击机/侦察机',
  '侦察/指挥机',
  '侦察机',
  '倾转旋翼机',
  '公务机/教练机',
  '加油机',
  '反潜/海上巡逻机',
  '通用飞机',
  '虚构武器',
  '侦察机/反潜机',
  '公务机',
  '公务机/运输机',
  '加油机/运输机',
  '反潜机',
  '客机/货机',
  '战斗攻击机',
  '指挥机',
  '攻击机/教练机',
  '教练机',
  '无人战斗机',
  '民用客机',
  '自杀式无人机',
  '训练直升机',
  '运输机',
  '运输直升机',
  '农业飞机',
  '特种作战飞机',
  '试验机',
  '水上轰炸机/反潜机',
  '客机/运输机',
  '攻击机',
  '攻击直升机',
])
type SearchInfo = (typeof searchInfo.value)[number]
const selectedSearchInfo = ref<SearchInfo>()
const addSearch = (search: string) => {
  searchStr.value = []
  searchStr.value.push(search)
  selectedSearchInfo.value = searchInfo.value.find((s) => s.name === search)
  resetSearch()
}

const searchMap = reactive(new Map<string, string>())

function resetSearch() {
  searchMap.set('所属国家', '全部')
  searchMap.set('装备类型', '全部')
  searchMap.set('装备用途', '全部')
  searchMap.set('技术等级', '全部')
  searchMap.set('装备年限', '全部')
}

const addSearchSon = (search: string, searchParent: string) => {
  if (searchMap.get(searchParent)) {
    searchMap.delete(searchParent)
  }
  searchMap.set(searchParent, search)
  loadEquipmentList(page.value, page_size.value)
}

const detail = (id: string, name: string) => {
  store.saveEquipment({ id, name })
  router.push({
    name: 'EquipmentProfileDetail',
  })
}
watch(selectedAirplane, () => {
  loadEquipmentList(page.value, page_size.value)
})
const page = ref(1)
const page_size = ref(10)
const total = ref(0)
const handleSizeChange = (pageSize: number) => {
  loadEquipmentList(page.value, pageSize)
}
const handleCurrentChange = (page: number) => {
  loadEquipmentList(page, page_size.value)
}

const airplanes = ref<EquipmentListItem['content']>([])
const getImg = (imgUrl: string) => {
  return import.meta.env.VITE_PICTURE_URL + imgUrl
}

async function loadEquipmentList(page: number, pageSize: number) {
  const technicalGrade = searchMap.get('技术等级') === '全部' ? '' : searchMap.get('技术等级')
  const useCase = searchMap.get('装备用途') === '全部' ? '' : searchMap.get('装备用途')
  const manufacture = searchMap.get('所属国家') === '全部' ? '' : searchMap.get('所属国家')
  const years = searchMap.get('装备年限') === '全部' ? '' : searchMap.get('装备年限')
  const equipmentType = searchMap.get('装备类型') === '全部' ? '' : searchMap.get('装备类型')
  const airplaneType = selectedAirplane.value === '全部' ? '' : selectedAirplane.value
  const res = await getEquipmentPageList(
    airplaneType,
    page,
    pageSize,
    equipmentType,
    technicalGrade,
    useCase,
    manufacture,
    years
  )
  console.log(res)
  if (res.code === 200) {
    airplanes.value = res.data.content
    total.value = res.data.totalElements
  }
}
onMounted(() => {
  selectedSearchInfo.value = searchInfo.value.find((s) => s.name === '空基装备')
  loadEquipmentList(page.value, page_size.value)
  getAllCountry()
  resetSearch()
})
</script>
<style lang="scss" scoped>
.container {
  height: calc(100vh - 90px);
  display: grid;
  grid-template-rows: auto 1fr;

  .search {
    display: grid;
    grid-template-columns: 100px 1fr;
    border: 2px solid gray;

    .l-panel {
      display: flex;
      flex-direction: column;
      align-items: end;
      border-right: 2px solid gray;

      .l-panel__item {
        height: 35px;
        line-height: 35px;
        width: 100%;
        text-align: right;
        border-bottom: 2px solid gray;
        cursor: pointer;
        background: var(--nav-bar-background);
        &:last-child {
          border-bottom: none;
        }
        &.active {
          color: var(--primary-color);
        }
      }
    }

    .r-panel {
      display: flex;
      flex-direction: column;
      gap: 5px;
      align-items: start;
      justify-content: space-around;
      padding-left: 5px;

      .r-panel__item {
        font-size: 13px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 15px;

        .tag-one {
          color: #bcbcbc;
        }

        .tag-other {
          cursor: pointer;
          &.active {
            color: var(--primary-color);
            border-bottom: 1px solid var(--primary-color);
          }
        }
      }
    }
  }

  .main {
    border-left: 2px solid gray;
    border-right: 2px solid gray;
    border-bottom: 2px solid gray;
    .nav {
      height: 35px;
      padding: 10px 30px;
      background: var(--nav-bar-background);
      display: flex;
      align-items: center;
      gap: 10px;
      .select {
        width: 150px;
      }
    }
    .content-box {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 10px;
      margin: 10px;
      .card-box {
        height: 210px;
        background: var(--nav-bar-background);

        .card-box__name {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 5px;
          .card-box__name_l {
            display: flex;
            gap: 2px;
            align-items: center;
            font-size: 16px;
          }
        }
        .card-box__desc {
          display: flex;
          font-size: 14px;
          padding: 0 5px;
        }
      }
    }
    .pagination-box {
      padding: 10px 15px;
    }
  }
}
</style>
