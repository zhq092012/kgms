<template>
  <div class="container">
    <div class="row1">
      <div class="col1">
        <div class="block_title">核心图谱</div>
        <div class="grid1">
          <div class="grid1-left-top">
            <div class="grid1-left-top_flext-l">
              <span>核心六元组量</span>
              <span>{{ coreKgCount.coreKgNum }}</span>
            </div>
            <div class="grid1-left-top_flext-r">
              <span>今日新增</span>
              <span>+{{ coreKgCount.todayCoreKgNum }}</span>
            </div>
          </div>
          <div class="grid1-right-top">
            <span>核心图谱质量评分</span>
            <span>98%</span>
          </div>
          <div class="grid1-left-bottom">
            <div class="entity-relations-title">实体/关系数量统计(top10)</div>
            <div class="entity-relations-header">
              <span>主要子类</span>
              <span>实体量</span>
              <span>关系量</span>
            </div>
            <el-scrollbar height="160px">
              <div class="entity-relations-list" v-for="item in coreKgCount.entityTypeResps">
                <span>{{ item.entityType }}</span>
                <div class="entity-count">
                  <span>{{ item.entityNum }}</span>
                </div>
                <div class="entity-count">
                  <span>{{ item.relationNum }}</span>
                </div>
              </div>
            </el-scrollbar>
          </div>
          <div class="grid1-right-bottom">
            <div class="grid1-right-bottom_item">
              <div class="grid-left">
                <span>图谱连通性</span>
                <span>96.23%</span>
              </div>
              <div class="grid-right">
                <span>更新时间</span>
                <span>2025-08-26</span>
              </div>
            </div>

            <div class="grid1-right-bottom_item">
              <div class="grid-left">
                <span>平均最短路径长度(APL)</span>
                <span>3</span>
              </div>
              <div class="grid-right">
                <span>更新时间</span>
                <span>2025-08-26</span>
              </div>
            </div>
            <div class="grid1-right-bottom_item">
              <div class="grid-left">
                <span>同义冗余度</span>
                <span>2.58%</span>
              </div>
              <div class="grid-right">
                <span>更新时间</span>
                <span>2025-08-26</span>
              </div>
            </div>
            <div class="grid1-right-bottom_item">
              <div class="grid-left">
                <span>嵌入质量</span>
                <span>84.23%</span>
              </div>
              <div class="grid-right">
                <span>更新时间</span>
                <span>2025-08-26</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col2">
        <div class="col2_row1">
          <div class="block_title">核心图谱节点关系分析</div>
          <div class="col2_row1_grid">
            <div class="col2_row1_grid_col1">
              <div class="col2_row1_grid_col1_top_grid">
                <div>
                  <span>关键节点数量</span>
                  <span>{{ coreKgNodeAnalysis?.keyNodeNum }}</span>
                </div>
                <div>
                  <span>今日新增</span>
                  <span>+{{ coreKgNodeAnalysis?.todayKeyNodeNum }}</span>
                </div>
              </div>

              <div class="col2_row1_grid_col1_grid">
                <div>
                  <span>{{ coreKgNodeAnalysis?.hubNodeNum }}</span>
                  <span>枢纽节点</span>
                </div>
                <div>
                  <span>{{ coreKgNodeAnalysis?.bridgeNodeNum }}</span>
                  <span>桥接节点</span>
                </div>
                <div>
                  <span>{{ coreKgNodeAnalysis?.influenceNodeNum }}</span>
                  <span>影响力节点</span>
                </div>
                <div>
                  <span>{{ coreKgNodeAnalysis?.vulnerabilityNodeNum }}</span>
                  <span>脆弱性节点</span>
                </div>
              </div>
            </div>
            <div class="col2_row1_grid_col2-charts">
              <div class="block_title">主流关系统计</div>
              <!-- 图表位置 -->
              <div class="charts1" id="charts1" style="height: 100%"></div>
            </div>
          </div>
        </div>
        <div class="col2_row2">
          <div class="col2_row2_flex">
            <div class="col2_row2_flex_left">
              <div class="block_title">候选图谱量</div>
              <div class="block_content">
                <span>{{ candidateKgCount.candidateKgNum }}</span>
                <el-space :size="2" spacer="/">
                  <el-text type="warning" style="font-size: 14px">未融合 {{ candidateKgCount.unmergedNum }}</el-text>
                  <el-text type="success" style="font-size: 14px">已融合 {{ candidateKgCount.mergedNum }}</el-text>
                </el-space>
              </div>
            </div>
            <div class="col2_row2_flex_right">
              <span>今日新增</span>
              <span>+{{ candidateKgCount.todayCandidateKgNum }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="col3">
        <div class="block_title">核心图谱更新记录</div>
        <div class="time-line">
          <el-timeline>
            <el-timeline-item v-for="(record, index) in coreKgMergeRecord" :key="index" type="primary">
              <div class="timeline-content">
                <el-tooltip effect="dark" :content="record.record" placement="top">
                  <span style="font-size: 12px">{{ record.record && record.record.substring(0, 25) }}</span>
                </el-tooltip>

                <span>{{ record.createTime }}</span>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>
    </div>
    <div class="row2">
      <div class="row2_col1">
        <div class="row2_col1_row1">
          <div class="block_title">核心本体</div>
          <div class="row2_col1_row1_grid">
            <div class="row2_col1_row1_grid_col1">
              <div class="top-grid">
                <div class="top-grid-item">
                  <div class="top-grid-item_left">
                    <span>类别总量</span>
                    <span>{{ ontologyTypeCount }}</span>
                  </div>
                  <div class="top-grid-item_right">
                    <span>今日新增</span>
                    <span>+{{ todayOntologyTypeCount }}</span>
                  </div>
                </div>
                <el-scrollbar class="scrollbar">
                  <div v-for="item in ontologyTypeList" class="scroll-item">
                    <span>{{ item.level }}</span>
                    <span>{{ item.num }}</span>
                  </div>
                </el-scrollbar>
              </div>
              <div class="row2_col1_row1_grid_col1_top_grid">
                <div class="grid1-left-top_flext-l">
                  <span>关系数量</span>
                  <span>{{ ontologyRelationCount }}</span>
                </div>
                <div class="grid1-left-top_flext-r">
                  <span>今日新增</span>
                  <span>+{{ todayOntologyRelationCount }}</span>
                </div>
              </div>
            </div>
            <div class="row2_col1_row1_grid_col2">
              <div class="flex-top">
                <span>核心本体质量评分</span>
                <span>98%</span>
              </div>
              <div class="grid-center">
                <div>
                  <span>层级完整性(HC)</span>
                  <span>0.926</span>
                </div>
                <div>
                  <span>更新时间</span>
                  <span>2025-08-26</span>
                </div>
              </div>
              <div class="grid-center">
                <div>
                  <span>平均最短路径长度(APL)</span>
                  <span>3</span>
                </div>
                <div>
                  <span>更新时间</span>
                  <span>2025-08-26</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="row2_col1_row2">
          <div class="row2_col1_row2_grid">
            <div class="row2_col1_row2_grid_col1">
              <div>候选本体量</div>
              <div>
                <span>{{ candidateOntoCount.candidateOntoNum }}</span>
                <el-space :size="2" spacer="/">
                  <el-text type="warning" style="font-size: 14px">未融合 {{ candidateOntoCount.unmergedNum }}</el-text>
                  <el-text type="success" style="font-size: 14px">已融合 {{ candidateOntoCount.mergedNum }}</el-text>
                </el-space>
              </div>
            </div>
            <div class="row2_col1_row2_grid_col2">
              <span>今日新增</span>
              <span>+{{ candidateOntoCount.todayCandidateOntoNum }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="row2_col3" v-loading="dataManageLoading" element-loading-text="数据加载中...">
        <div class="block_title">数据管理</div>
        <div class="row2_col3_grid">
          <div class="row2_col3_grid_left">
            <div class="grid_row">
              <div class="grid_row_left">
                <span>MySql</span>
                <span>{{ totalMysqlCount }}</span>
              </div>
              <div class="grid_row_right">
                <span>今日新增</span>
                <span>+{{ dayMysqlCount }}</span>
              </div>
            </div>
            <div class="grid_row">
              <div class="grid_row_left">
                <span>上传文件总量</span>
                <span>{{ totalUploadFileCount }}</span>
              </div>
              <div class="grid_row_right">
                <span>今日新增</span>
                <span>+{{ dayUploadFileCount }}</span>
              </div>
            </div>
            <div class="grid-chartcontainer">
              <!-- 图表位置 -->
              <div class="charts2" id="charts2" style="height: 100%; width: 100%"></div>
            </div>
          </div>
          <div class="row2_col3_grid_right">
            <div class="grid_row">
              <div class="grid_row_left">
                <span>ElasticSearch</span>
                <span>0</span>
              </div>
              <div class="grid_row_right">
                <span>今日新增</span>
                <span>+0</span>
              </div>
            </div>
            <div class="grid-chartcontainer3">
              <div class="block_title">数据结构类型统计</div>
              <!-- 图表位置 -->
              <div class="charts3" id="charts3" style="height: 100%; width: 100%"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="row2_col2">
        <div class="block_title">核心本体更新记录</div>
        <div class="time-line">
          <el-timeline>
            <el-timeline-item v-for="(activity, index) in coreOntologyUpdates" :key="index" type="primary">
              <div class="timeline-content">
                <el-tooltip effect="dark" :content="activity.record" placement="top">
                  <span style="font-size: 12px">{{ activity.record && activity.record.substring(0, 25) }}</span>
                </el-tooltip>
                <span>{{ activity.createTime }}</span>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>
    </div>
    <div class="row3">
      <div class="row3_title">
        <div class="row3_title_left">常用主题图谱</div>
      </div>
      <div class="row3_content">
        <!-- 图谱卡片 -->
        <div
          v-for="graph in themeGraphList"
          class="graph-card"
          @click="showThemeDetail(graph.theme_name, '', graph.theme_versions[0].version)"
        >
          <div class="card-img">
            <img :src="graph.theme_versions[0].base64_data" alt="" srcset="" style="object-fit: fill" />
          </div>
          <div class="card-content">
            <div>
              <span>{{ graph.theme_name }}</span>
            </div>
            <div>
              <span>点类型: {{ graph.theme_versions[0].node_count }}</span>
              <span>边类型: {{ graph.theme_versions[0].relation_count }}</span>
            </div>
            <div>
              <span>{{ dayjs(graph.theme_versions[0].created_at).format('YYYY-MM-DD HH:mm:ss') }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="row4">
      <div class="block_title">图谱应用</div>
      <div class="row4-content">
        <div class="row4-item" v-for="item in apps" @click="toApp(item.content)">
          <div class="row4-item-top">
            <span>
              <img v-if="item.img" :src="item.img" alt="" style="height: 30px; width: 30px" />
              <el-icon v-else :size="30">
                <SvgIcon :icon="String(item.icon)" />
              </el-icon>
            </span>
          </div>
          <div class="row4-item-center">
            <span>{{ item.content }}</span>
          </div>
          <div class="row4-item-bottom">
            <span>{{ item.description }}</span>
          </div>
        </div>
        <!-- <div class="row4-item-plus">
          <div class="row4-item-top">
            <span>
              <img src="@/assets/icons/plus.png" alt="" style="height: 30px; width: 30px" />
            </span>
          </div>
          <div class="row4-item-center">
            <span>创建新应用</span>
          </div>
        </div> -->
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import dlxjfx from '@/assets/icons/dlxjfx.png'
import feiji from '@/assets/icons/feiji.png'
import mbsb from '@/assets/icons/mbsb.png'
import tpwd from '@/assets/icons/tpwd.png'
import * as echarts from 'echarts'
import { nextTick, onMounted, ref } from 'vue'
import { getThemeGraphList } from '@/api/graph-apply'
import type { ThemeGraph_1 } from '@/types/graph-apply'
import { useRouter } from 'vue-router'
import {
  getCandidateKgCount,
  getCandidateOntoCount,
  getCoreKgCount,
  getCoreKgMergeRecord,
  getCoreKgNodeAna,
  getCoreOntoLayerCount,
  getCoreOntoMergeRecord,
  getDataManageCount,
  getRelationCount,
} from '@/api/dashboard'
import SvgIcon from '@/components/icon/SvgIcon.vue'
import { dayjs, ElMessage } from 'element-plus'
const router = useRouter()
const apps = [
  {
    img: dlxjfx,
    content: '动量数据分析',
    description: '海量数据分析得到静态、动态、预测、意图',
  },
  {
    img: feiji,
    content: '装备画像',
    description: '战斗机、卫星等武器装备的画像',
  },
  {
    img: mbsb,
    content: '目标识别分析',
    description: '针对目标区域进行遥感信息搜索并识别',
  },
  {
    img: tpwd,
    content: '主题图谱问答',
    description: '基于主题图谱的大模型问答功能',
  },
  {
    img: '',
    icon: 'icon-yunweizhishichouqu',
    content: '图谱数据抽取',
    description: '基于dify自定义流程进行图谱抽取',
  },
  {
    img: '',
    icon: 'icon-swagger',
    content: '主题图谱接口',
    description: '基于swagger解析并开放主题图谱接口文档',
  },
  {
    img: '',
    icon: 'icon-llmkgprocess',
    content: 'dify流程图解析',
    description: '基于yum文件对自定义的dify流程进行解析并展示',
  },
]

onMounted(() => {
  // 加载主题图谱列表
  loadThemeGraphList()
  // 核心本体更新记录
  loadCoreOntologyUpdates()
  // 核心本体类别统计
  loadCoreOntoLayerCount()
  // 核心知识图谱节点统计
  loadCoreKgNodeAnalysis()
  // 核心知识图谱合并记录
  loadCoreKgMergeRecord()
  // 核心图谱六元组数量统计
  loadCoreKgCount()
  // 候选本体数量统计
  loadCandidateOntoCount()
  // 候选图谱数量统计
  loadCandidateKgCount()
  nextTick(() => {
    // 初始化图表
    initCharts1()
    initCharts2()
  })
})
const themeGraphList = ref<ThemeGraph_1[]>([])
const themeGraphTotal = ref(0)
async function loadThemeGraphList() {
  const res = await getThemeGraphList()
  themeGraphList.value = res.data.list
  themeGraphTotal.value = res.data.total
}

// 显示主题图谱详情
const showThemeDetail = (themeName: string, tag: string, currentVersion: string) => {
  const versions = themeGraphList.value.find((s) => s.theme_name === themeName)?.theme_versions.map((s) => s.version)
  router.push({
    name: 'ThemeGraphDetail',
    params: {
      name: JSON.stringify([themeName, tag, versions, currentVersion]),
    },
  })
}
const toApp = (app: string) => {
  switch (app) {
    case '动量数据分析':
      ElMessage.warning('暂未开放')
      break

    case '装备画像':
      router.push({
        name: 'EquipmentProfile',
      })
      break

    case '目标识别分析':
      router.push({
        name: 'GraphMap',
      })
      break
    case '主题图谱问答':
      router.push({
        name: 'ThemeGraphQuestionIframe',
      })
      break
    case '图谱数据抽取':
      router.push({
        name: 'GraphDifyExtract',
      })
      break
    case '主题图谱接口':
      router.push({
        name: 'ThemeKgOpenApi',
      })
      break
    case 'dify流程图解析':
      router.push({
        name: 'LLMModelWorkFlow',
      })
      break

    default:
      break
  }
}
async function initCharts1() {
  // 获取主流关系统计数据
  const res = await getRelationCount()
  const relationKeys = res.map((item: any) => item.relation)
  const relationValues = res.map((item: any) => item.num)
  const charts1 = echarts.init(document.getElementById('charts1') as HTMLDivElement)
  const option = {
    grid: {
      left: 20, // 默认 10%；数值或百分比都行，按需增大
      bottom: '20%',
      containLabel: true, // 避免再被截断
    },
    textStyle: {
      color: '#eee',
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    legend: {
      textStyle: {
        color: '#eee', // 图例文字颜色
      },
    },
    xAxis: {
      type: 'value',
      boundaryGap: [0, 0.01],
    },
    yAxis: {
      type: 'category',
      data: relationKeys,
    },
    series: [
      {
        name: '关系数量',
        type: 'bar',
        data: relationValues,
      },
    ],
  }
  option && charts1.setOption(option)
}
const dataManageLoading = ref(false)
const totalMysqlCount = ref(0)
const dayMysqlCount = ref(0)
const totalUploadFileCount = ref(0)
const dayUploadFileCount = ref(0)
const multiModalList = ref<{ name: string; value: number }[]>([])
const hasExtracted = ref<number[]>([])
const notExtracted = ref<number[]>([])
async function initCharts2() {
  dataManageLoading.value = true
  const res = await getDataManageCount()
  if (res) {
    dataManageLoading.value = false
    totalMysqlCount.value = res.mysqlNum
    dayMysqlCount.value = res.todayMySqNum
    totalUploadFileCount.value = res.uploadFileNum
    dayUploadFileCount.value = res.todayUploadFileNum
    multiModalList.value = res.multiModalList.map((item: { desc: string; percent: number }) => ({
      name: item.desc,
      value: item.percent,
    }))
    hasExtracted.value = res.structureCountList.map(
      (item: { name: string; count: number; extract: number; unExtract: number }) => item.extract
    )
    notExtracted.value = res.structureCountList.map(
      (item: { name: string; count: number; extract: number; unExtract: number }) => item.unExtract
    )
  }
  const charts2 = echarts.init(document.getElementById('charts2') as HTMLDivElement)
  const option = {
    title: {
      text: '多模态数据分布',
      textStyle: {
        color: '#eee',
        fontSize: 12,
      },
    },
    textStyle: {
      color: '#eee',
    },
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical', // 纵向排列
      right: 10, // 距离右侧 10px
      top: 'center', // 垂直居中
      textStyle: {
        color: '#eee', // 图例文字颜色
      },
    },
    series: [
      {
        name: '数据分布',
        center: ['35%', '50%'],
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center',
        },

        labelLine: {
          show: false,
        },
        data: multiModalList.value,
      },
    ],
  }
  option && charts2.setOption(option)

  initCharts3()
}

function initCharts3() {
  const charts3 = echarts.init(document.getElementById('charts3') as HTMLDivElement)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    textStyle: {
      color: '#eee',
    },
    legend: {
      data: ['已抽取', '未抽取'],
      textStyle: {
        color: '#eee', // 图例文字颜色
      },
    },
    xAxis: {
      type: 'category',
      data: ['结构化', '非结构化', '半结构化'],
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '未抽取',
        type: 'bar',
        stack: 'total', // 关键：同一堆叠名
        data: notExtracted.value,
        itemStyle: { color: '#5470c6' },
      },
      {
        name: '已抽取',
        type: 'bar',
        stack: 'total', // 同上
        data: hasExtracted.value,
        itemStyle: { color: '#91cc75' },
      },
    ],
  }
  option && charts3.setOption(option)
}
const coreOntologyUpdates = ref<
  {
    record: string
    createTime: string
  }[]
>([])
async function loadCoreOntologyUpdates() {
  const res = await getCoreOntoMergeRecord()
  if (res) {
    coreOntologyUpdates.value = res.splice(0, 5) // 只取前5条记录
  }
}
const ontologyTypeCount = ref(0)
const todayOntologyTypeCount = ref(0)
const ontologyTypeList = ref<{ level: string; num: number }[]>([])
const ontologyRelationCount = ref(0)
const todayOntologyRelationCount = ref(0)
async function loadCoreOntoLayerCount() {
  const res = await getCoreOntoLayerCount()
  if (res) {
    ontologyTypeCount.value = res.coreOntoNum
    todayOntologyTypeCount.value = res.todayCoreOntoNum
    ontologyRelationCount.value = res.relationNum
    todayOntologyRelationCount.value = res.todayRelationNum
    ontologyTypeList.value = res.typeLayers.map((item: { level: string; num: number }) => ({
      level:
        item.level === '1'
          ? '一级类'
          : item.level === '2'
            ? '二级类'
            : item.level === '3'
              ? '三级类'
              : item.level === '4'
                ? '四级类'
                : item.level === '5'
                  ? '五级类'
                  : '',
      num: item.num,
    }))
  }
}
const coreKgNodeAnalysis = ref<{
  keyNodeNum: number
  todayKeyNodeNum: number
  hubNodeNum: number
  bridgeNodeNum: number
  influenceNodeNum: number
  vulnerabilityNodeNum: number
}>()
async function loadCoreKgNodeAnalysis() {
  const res = await getCoreKgNodeAna()
  if (res) {
    coreKgNodeAnalysis.value = res
  }
}

const coreKgMergeRecord = ref<
  {
    record: string
    createTime: string
  }[]
>([])
async function loadCoreKgMergeRecord() {
  const res = await getCoreKgMergeRecord()
  if (res) {
    coreKgMergeRecord.value = res.splice(0, 5) // 只取前5条记录
  }
}

const coreKgCount = ref<{
  coreKgNum: number
  todayCoreKgNum: number
  entityTypeResps: {
    entityType: string
    entityNum: number
    relationNum: number
  }[]
}>({
  coreKgNum: 0,
  todayCoreKgNum: 0,
  entityTypeResps: [],
})
async function loadCoreKgCount() {
  const res = await getCoreKgCount()
  if (res) {
    coreKgCount.value = res
  }
}

const candidateOntoCount = ref<{
  candidateOntoNum: number
  todayCandidateOntoNum: number
  unmergedNum: number
  mergedNum: number
}>({
  candidateOntoNum: 0,
  todayCandidateOntoNum: 0,
  unmergedNum: 0,
  mergedNum: 0,
})
async function loadCandidateOntoCount() {
  const res = await getCandidateOntoCount()
  if (res) {
    candidateOntoCount.value = res
  }
}

const candidateKgCount = ref<{
  candidateKgNum: number
  todayCandidateKgNum: number
  unmergedNum: number
  mergedNum: number
}>({
  candidateKgNum: 0,
  todayCandidateKgNum: 0,
  unmergedNum: 0,
  mergedNum: 0,
})
async function loadCandidateKgCount() {
  const res = await getCandidateKgCount()
  if (res) {
    candidateKgCount.value = res
  }
}
</script>
<style lang="scss" scoped>
.container {
  .block_title {
    display: flex;
    justify-content: flex-start;
    padding: 5px;
    font-size: 14px;
  }
  .row1 {
    display: grid;
    grid-template-columns: 2fr 2fr 1fr;
    gap: 10px;
    .col1 {
      padding: 5px;
      background-color: var(--menu-bg-color);
      .grid1 {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        grid-template-rows: 80px 240px;
        gap: 5px;
        .grid1-left-top {
          background-color: var(--nav-bar-background);
          display: grid;
          grid-template-columns: 2fr 1fr;
          .grid1-left-top_flext-l {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: flex-start;
            padding-left: 10px;
            span {
              &:first-child {
                font-size: 14px;
                color: var(--text-secondary-color);
              }
              &:last-child {
                font-size: 24px;
                font-weight: bold;
              }
            }
          }
          .grid1-left-top_flext-r {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: flex-end;
            padding-right: 10px;
            span {
              font-size: 12px;
              &:last-child {
                color: var(--primary-color);
              }
            }
          }
        }
        .grid1-right-top {
          background-color: var(--tips-background);
          display: flex;
          justify-content: space-between;
          padding: 0 15px;
          align-items: center;
          span {
            &:first-child {
              font-size: 14px;
              color: var(--text-secondary-color);
            }
            &:last-child {
              font-size: 24px;
              font-weight: bold;
            }
          }
        }
        .grid1-left-bottom {
          background-color: var(--nav-bar-background);
          .entity-relations-title {
            font-size: 14px;
            padding: 10px;
            text-align: left;
          }
          .entity-relations-header {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            background-color: var(--menu-bg-color);
            margin: 0 5px;
            padding: 5px;
            font-size: 12px;
          }
          .entity-relations-list {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            padding: 5px;
            background-color: var(--menu-bg-color);
            margin: 5px;
            font-size: 12px;
            justify-items: center;
            .entity-count {
              display: flex;
              justify-content: flex-start;
              align-items: center;
              //span {
              //  &:last-child {
              //    color: var(--primary-color);
              //  }
              //}
            }
          }
        }
        .grid1-right-bottom {
          background-color: var(--menu-bg-color);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 5px;
          .grid1-right-bottom_item {
            display: grid;
            grid-template-columns: 1fr 1fr;
            background-color: var(--nav-bar-background);
            padding: 5px;
            margin: 2px;
            .grid-left {
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: flex-start;
              padding-left: 10px;
              span {
                &:first-child {
                  font-size: 12px;
                  color: var(--text-secondary-color);
                }
                &:last-child {
                  font-size: 14px;
                  font-weight: bold;
                }
              }
            }
            .grid-right {
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: flex-end;
              padding-right: 10px;
              span {
                &:first-child {
                  font-size: 12px;
                  color: var(--text-secondary-color);
                }
                &:last-child {
                  font-size: 12px;
                  color: var(--text-secondary-color);
                }
              }
            }
          }
        }
      }
    }
    .col2 {
      display: flex;
      flex-direction: column;
      .col2_row1 {
        flex: 1 1 auto;
        padding: 5px;
        background-color: var(--menu-bg-color);
        .col2_row1_grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 5px;
          .col2_row1_grid_col1 {
            background-color: var(--nav-bar-background);
            height: 240px;
            .col2_row1_grid_col1_top_grid {
              height: 65px;
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              padding: 5px 5px 0 5px;
              div {
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                background-color: var(--menu-bg-color);
                span {
                  &:first-child {
                    font-size: 12px;
                    color: var(--text-secondary-color);
                  }
                  &:last-child {
                    font-size: 18px;
                    font-weight: bold;
                  }
                }
              }
            }
            .col2_row1_grid_col1_grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              grid-template-rows: repeat(2, 1fr);
              gap: 5px;
              padding: 5px;
              height: 160px;
              div {
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                background-color: var(--menu-bg-color);
                border-radius: 5px;
                span {
                  &:first-child {
                    font-size: 18px;
                    font-weight: bold;
                  }
                  &:last-child {
                    font-size: 12px;
                    color: var(--text-secondary-color);
                  }
                }
              }
            }
          }
          .col2_row1_grid_col2-charts {
            background-color: var(--nav-bar-background);
            height: 240px;
          }
        }
      }
      .col2_row2 {
        flex: 1 1 auto; 
        display: flex;
        align-items: center;
        margin-top: 10px;
        background-color: var(--menu-bg-color);

        .col2_row2_flex {
          display: grid;
          grid-template-columns: 1fr 1fr;
          .col2_row2_flex_left {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            justify-content: center;
            padding: 10px;
            .block_content {
              display: flex;
              gap: 10px;
              span {
                &:nth-child(1) {
                  font-size: 18px;
                  font-weight: bold;
                  padding-left: 5px;
                }
              }
            }
          }
          .col2_row2_flex_right {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            span {
              &:first-child {
                font-size: 12px;
                color: var(--text-secondary-color);
              }
              &:last-child {
                font-size: 18px;
                font-weight: bold;
                color: var(--primary-color);
              }
            }
          }
        }
      }
    }
    .col3 {
      padding: 5px;
      background-color: var(--menu-bg-color);
      .time-line {
        padding-top: 10px;
        :deep(.atlas-app-timeline-item) {
          padding-bottom: 0;
        }
        .timeline-content {
          background-color: var(--nav-bar-background);
          display: flex;
          flex-direction: column;
          padding: 5px;
          width: 90%;
          box-shadow: 2px 2px 5px rgba(47, 61, 182, 0.1);
          span {
            &:first-child {
              text-align: left;
              padding-bottom: 5px;
              color: var(--text-secondary-color);
            }
            &:last-child {
              font-size: 12px;
              text-align: left;
              color: var(--text-secondary-color);
            }
          }
        }
        :deep(.atlas-app-timeline) {
          padding-left: 10px;
        }
        :deep(.atlas-app-timeline-item__content) {
          display: flex;
          align-items: center;
          justify-content: flex-start;
        }
        :deep(.atlas-app-timeline-item__timestamp) {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          font-size: 12px;
          color: var(--text-secondary-color);
        }
      }
    }
  }
  .row2 {
    margin-top: 10px;
    display: grid;
    grid-template-columns: 2fr 2fr 1fr;
    gap: 10px;
    .row2_col1 {
      .row2_col1_row1 {
        padding: 5px;
        background-color: var(--menu-bg-color);

        .row2_col1_row1_grid {
          display: grid;
          grid-template-columns: 1fr 1fr;

          gap: 5px;
          .row2_col1_row1_grid_col1 {
            background-color: var(--nav-bar-background);
            padding: 5px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            .top-grid {
              display: flex;
              flex-direction: column;
              gap: 5px;
              .top-grid-item {
                display: grid;
                grid-template-columns: 1fr 1fr;
                padding: 5px;
                background-color: var(--nav-bar-background);
                border-radius: 5px;
                .top-grid-item_left {
                  display: flex;
                  flex-direction: column;
                  justify-content: center;
                  align-items: flex-start;
                  span {
                    &:first-child {
                      font-size: 12px;
                      color: var(--text-secondary-color);
                    }
                    &:last-child {
                      font-size: 18px;
                      font-weight: bold;
                    }
                  }
                }
                .top-grid-item_right {
                  display: flex;
                  flex-direction: column;
                  justify-content: center;
                  align-items: flex-end;
                  span {
                    &:first-child {
                      font-size: 12px;
                      color: var(--text-secondary-color);
                    }
                    &:last-child {
                      font-size: 12px;
                      color: var(--primary-color);
                    }
                  }
                }
              }
              .scrollbar {
                height: 140px;
                display: flex;
                flex-direction: column;
                gap: 5px;
                .scroll-item {
                  margin-top: 5px;
                  display: flex;
                  justify-content: space-between;
                  padding: 5px 10px 5px 5px;
                  background-color: var(--menu-bg-color);
                  span {
                    &:first-child {
                      font-size: 14px;
                      color: var(--text-secondary-color);
                    }
                    &:last-child {
                      font-size: 14px;
                      font-weight: bold;
                    }
                  }
                }
              }
            }
            .row2_col1_row1_grid_col1_top_grid {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 5px;
              background-color: var(--nav-bar-background);
              .grid1-left-top_flext-l {
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: flex-start;
                span {
                  &:first-child {
                    font-size: 12px;
                    color: var(--text-secondary-color);
                  }
                  &:last-child {
                    font-size: 18px;
                    font-weight: bold;
                  }
                }
              }
              .grid1-left-top_flext-r {
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: flex-end;
                span {
                  &:first-child {
                    font-size: 12px;
                    color: var(--text-secondary-color);
                  }
                  &:last-child {
                    font-size: 12px;
                    color: var(--primary-color);
                  }
                }
              }
            }
          }
          .row2_col1_row1_grid_col2 {
            .flex-top {
              background-color: var(--tips-background);
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 5px;
              height: 60px;
              span {
                &:first-child {
                  font-size: 14px;
                  color: var(--text-secondary-color);
                }
                &:last-child {
                  font-size: 18px;
                  font-weight: bold;
                }
              }
            }
            .grid-center {
              display: flex;
              justify-content: space-between;
              background-color: var(--nav-bar-background);
              height: 85px;
              padding: 5px;
              margin-top: 5px;
              div {
                &:first-child {
                  display: flex;
                  flex-direction: column;
                  justify-content: center;
                  align-items: flex-start;
                  span {
                    &:first-child {
                      font-size: 12px;
                      color: var(--text-secondary-color);
                    }
                    &:last-child {
                      font-size: 14px;
                      font-weight: bold;
                    }
                  }
                }
                &:last-child {
                  display: flex;
                  flex-direction: column;
                  justify-content: center;
                  align-items: flex-end;
                  span {
                    &:first-child {
                      font-size: 12px;
                      color: var(--text-secondary-color);
                    }
                    &:last-child {
                      font-size: 12px;
                      color: var(--text-secondary-color);
                    }
                  }
                }
              }
            }
          }
        }
      }
      .row2_col1_row2 {
        margin-top: 10px;
        padding: 5px;
        background-color: var(--menu-bg-color);
        .row2_col1_row2_grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 5px;
          .row2_col1_row2_grid_col1 {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: flex-start;
            padding: 10px;
            div {
              &:first-child {
                font-size: 14px;
                color: var(--text-secondary-color);
              }
              &:last-child {
                display: flex;
                gap: 10px;
                span {
                  &:first-child {
                    font-size: 18px;
                    font-weight: bold;
                  }
                }
              }
            }
          }
          .row2_col1_row2_grid_col2 {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            padding: 10px;
            span {
              &:first-child {
                font-size: 14px;
                color: var(--text-secondary-color);
              }
              &:last-child {
                font-size: 18px;
                font-weight: bold;
                color: var(--primary-color);
              }
            }
          }
        }
      }
    }
    .row2_col2 {
      padding: 5px;
      background-color: var(--menu-bg-color);
      .time-line {
        padding-top: 10px;
        :deep(.atlas-app-timeline-item) {
          padding-bottom: 0;
        }
        .timeline-content {
          background-color: var(--nav-bar-background);
          display: flex;
          flex-direction: column;
          padding: 5px;
          width: 90%;
          box-shadow: 2px 2px 5px rgba(47, 61, 182, 0.1);
          span {
            &:first-child {
              text-align: left;
              padding-bottom: 5px;
              color: var(--text-secondary-color);
            }
            &:last-child {
              font-size: 12px;
              text-align: left;
              color: var(--text-secondary-color);
            }
          }
        }
        :deep(.atlas-app-timeline) {
          padding-left: 10px;
        }
        :deep(.atlas-app-timeline-item__content) {
          display: flex;
          align-items: center;
          justify-content: flex-start;
        }
        :deep(.atlas-app-timeline-item__timestamp) {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          font-size: 12px;
          color: var(--text-secondary-color);
        }
      }
    }
    .row2_col3 {
      padding: 5px;
      background-color: var(--menu-bg-color);
      .row2_col3_grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        .row2_col3_grid_left {
          display: flex;
          flex-direction: column;
          gap: 10px;
          .grid_row {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            background-color: var(--nav-bar-background);

            .grid_row_left {
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: flex-start;
              padding: 10px;
              span {
                &:first-child {
                  font-size: 12px;
                  color: var(--text-secondary-color);
                }
                &:last-child {
                  font-size: 18px;
                  font-weight: bold;
                }
              }
            }
            .grid_row_right {
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: flex-end;
              padding: 10px;
              span {
                &:first-child {
                  font-size: 12px;
                  color: var(--text-secondary-color);
                }
                &:last-child {
                  font-size: 12px;
                  color: var(--primary-color);
                }
              }
            }
          }
          .grid-chartcontainer {
            height: 200px;
            width: 100%;
            padding-top: 10px;
            background-color: var(--nav-bar-background);
          }
        }
        .row2_col3_grid_right {
          display: flex;
          flex-direction: column;
          gap: 10px;
          .grid_row {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            background-color: var(--nav-bar-background);

            .grid_row_left {
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: flex-start;
              padding: 10px;
              span {
                &:first-child {
                  font-size: 12px;
                  color: var(--text-secondary-color);
                }
                &:last-child {
                  font-size: 18px;
                  font-weight: bold;
                }
              }
            }
            .grid_row_right {
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: flex-end;
              padding: 10px;
              span {
                &:first-child {
                  font-size: 12px;
                  color: var(--text-secondary-color);
                }
                &:last-child {
                  font-size: 12px;
                  color: var(--primary-color);
                }
              }
            }
          }
          .grid-chartcontainer3 {
            height: 275px;
            width: 95%;
            padding-top: 10px;
            padding-left: 5%;
            background-color: var(--nav-bar-background);
          }
        }
      }
    }
  }
  .row3 {
    margin-top: 10px;
    padding: 5px;
    background-color: var(--menu-bg-color);
    .row3_title {
      display: flex;
      justify-content: space-between;
      padding: 5px;
      .row3_title_left,
      .row3_title_right {
        font-size: 14px;
        cursor: pointer;
      }
    }
    .row3_content {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 10px;
      padding: 5px;
      .graph-card {
        background-color: var(--nav-bar-background);
        border-radius: 5px;
        cursor: pointer;
        .card-img {
          width: 100%;
          height: 150px;
          background: var(--app-bg-color);
          img {
            width: 100%;
            height: 100%;
            border-top-left-radius: 5px;
            border-top-right-radius: 5px;
          }
        }
        .card-content {
          height: 80px;
          padding: 5px;
          div {
            display: flex;
            gap: 10px;
            padding-top: 5px;
            &:first-child {
              justify-content: flex-start;
              align-items: center;
              font-size: 16px;
            }
            &:nth-child(2) {
              justify-content: flex-start;
              align-items: center;
              font-size: 12px;
              span {
                color: var(--text-secondary-color);

                &:first-child {
                  margin-right: 5px;
                }
              }
            }
            &:last-child {
              justify-content: flex-start;
              align-items: center;
              font-size: 12px;
              color: var(--text-secondary-color);
            }
          }
        }
      }
    }
  }
  .row4 {
    margin-top: 10px;
    padding: 5px;
    background-color: var(--menu-bg-color);
    .row4-content {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 10px;
      .row4-item {
        height: 100px;
        padding: 20px;
        cursor: pointer;
        background-color: var(--nav-bar-background);
        .row4-item-top {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 30px;
          width: 30px;
          span {
            font-size: 24px;
            color: var(--primary-color);
          }
        }
        .row4-item-center {
          padding-top: 10px;
          display: flex;
          justify-content: flex-start;
          align-items: center;
          height: 25px;
          font-size: 14px;
        }
        .row4-item-bottom {
          text-align: left;
          display: flex;
          justify-content: flex-start;
          align-items: center;
          height: 25px;
          font-size: 12px;
          padding-top: 10px;
          color: gainsboro;
        }
      }
      .row4-item-plus {
        height: 80px;
        min-width: 200px;
        padding: 20px;
        background-color: var(--nav-bar-background);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        .row4-item-top {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 30px;
          width: 30px;
          span {
            font-size: 24px;
            color: var(--primary-color);
          }
        }
        .row4-item-center {
          padding-top: 10px;
          font-size: 14px;
        }
      }
    }
  }
}
</style>
