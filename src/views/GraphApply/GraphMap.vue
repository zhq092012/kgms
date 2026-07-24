<template>
  <div class="nav-bar">
    <div class="nav-bar_left">
      <el-tooltip effect="dark" content="态势分析" placement="top">
        <el-icon
          size="20px"
          class="toolbar-icon"
          @click="((showDataPanel = false), (showDataFilter = false), (showTaishiPanel = !showTaishiPanel))"
        >
          <SvgIcon icon="icon-earth" />
        </el-icon>
      </el-tooltip>
      <el-tooltip effect="dark" content="数据筛选" placement="top">
        <el-icon
          size="20px"
          class="toolbar-icon"
          @click="((showTaishiPanel = false), (showDataPanel = false), (showDataFilter = !showDataFilter))"
        >
          <SvgIcon icon="icon-jurassic_data" />
        </el-icon>
      </el-tooltip>

      <el-tooltip effect="dark" content="图层筛选" placement="top">
        <el-icon
          size="20px"
          class="toolbar-icon"
          @click="((showTaishiPanel = false), (showDataFilter = false), (showDataPanel = !showDataPanel))"
        >
          <SvgIcon icon="icon-layer" />
        </el-icon>
      </el-tooltip>

      <el-popover placement="bottom" title="单位筛选" :width="200" trigger="click" content="">
        <template #reference>
          <el-icon size="20px" class="toolbar-icon">
            <SvgIcon icon="icon-filter" />
          </el-icon>
        </template>
        <div class="search-box">
          <el-input v-model="searchString" placeholder="请输入" @change="handleSearch"></el-input>
        </div>
      </el-popover>
    </div>

    <el-space :size="20" class="nav-bar_right">
      <div v-if="selectedView">
        <span>当前视角：</span>
        <span>{{ selectedView }}</span>
      </div>
      <div class="upload-path" @click="((showUploadPanel = !showUploadPanel), (showDetailFlag = false))">
        <el-icon size="20px">
          <SvgIcon icon="icon-upload" />
        </el-icon>
        <span>上传轨迹</span>
      </div>
    </el-space>
  </div>
  <div class="earthBox">
    <div id="credit" class="credit"></div>
    <div ref="cesiumContainer" class="cesium-container">
      <div v-if="selectedView === '轨迹视角' || selectedView === '卫星视角'">
        <div class="timeline-container">
          <el-slider
            v-model="sliderValue"
            :min="0"
            :max="100"
            :step="1"
            :format-tooltip="formatTimeTooltip"
            @change="handleSliderChange"
            @input="handleSliderInput"
          ></el-slider>
          <div class="time-labels">
            <span class="time-start">{{ formatTime(start) }}</span>
            <span class="time-now">{{ currentTimeDisplay }}</span>
            <span class="time-end">{{ formatTime(stop) }}</span>
          </div>
        </div>
        <div class="toolbar">
          <el-button @click="togglePlay">{{ isPlaying ? '暂停' : '播放' }}</el-button>
          <el-slider
            v-model="playbackRate"
            :min="0.1"
            :max="100"
            :step="0.1"
            style="width: 150px; margin: 0 10px"
          ></el-slider>
          <span style="margin: 0 10px">{{ playbackRate.toFixed(1) }}x</span>
        </div>
      </div>

      <div class="view-bar">
        <el-tooltip effect="dark" content="重置地球" placement="left">
          <el-icon size="20px" class="toolbar-icon" @click="resetEarth">
            <SvgIcon icon="icon-reset" />
          </el-icon>
        </el-tooltip>
        <el-tooltip effect="dark" content="恢复视角" placement="left">
          <el-icon size="20px" class="toolbar-icon" @click="resetView">
            <SvgIcon icon="icon-earth" />
          </el-icon>
        </el-tooltip>
        <el-tooltip effect="dark" content="节点视角" placement="left">
          <el-icon size="20px" class="toolbar-icon" @click="showPointView">
            <SvgIcon icon="icon-jiedian" />
          </el-icon>
        </el-tooltip>
        <el-tooltip effect="dark" content="通道视角" placement="left">
          <el-icon size="20px" class="toolbar-icon" @click="showChannelView">
            <SvgIcon icon="icon-tongdao" />
          </el-icon>
        </el-tooltip>
        <el-tooltip effect="dark" content="范围视角" placement="left">
          <el-icon size="20px" class="toolbar-icon" @click="showScopeView">
            <SvgIcon icon="icon-fanwei" />
          </el-icon>
        </el-tooltip>
        <el-tooltip effect="dark" content="轨迹视角" placement="left">
          <el-icon size="20px" class="toolbar-icon" @click="showPathView">
            <SvgIcon icon="icon-guiji" />
          </el-icon>
        </el-tooltip>
        <el-tooltip effect="dark" content="卫星视角" placement="left">
          <el-icon size="20px" class="toolbar-icon" @click="showSatellite">
            <SvgIcon icon="icon-weixing" />
          </el-icon>
        </el-tooltip>
        <!-- <el-tooltip effect="dark" content="进攻态势" placement="left">
          <el-icon size="20px" class="toolbar-icon" @click="loadAttackArrow">
            <SvgIcon icon="icon-weixing" />
          </el-icon>
        </el-tooltip> -->
      </div>
      <div class="detail-box" v-if="showDetailFlag">
        <div class="detail-box__title">
          <span>单位详情</span>
          <el-icon @click="showDetailFlag = false">
            <CircleClose />
          </el-icon>
        </div>
        <el-scrollbar class="el-scrollbar__unit">
          <el-collapse
            v-model="activeCollapse"
            @change="handleCollapseChange"
            expand-icon-position="left"
            style="margin-right: 15px"
          >
            <el-collapse-item name="单位详情" icon="CaretRight">
              <template #title>
                <div style="display: flex; align-items: center; justify-content: space-between">
                  <div>{{ selectedUnit?.name }}</div>
                  <div>
                    <el-tag type="success" effect="light" round>{{ selectedUnit?.status }}</el-tag>
                  </div>
                </div>
              </template>
              <div class="model-box">
                <div class="model-view-box">
                  <ModelView
                    :model-url="selectedUnit?.modelUrl ?? ''"
                    :scale="selectedUnit?.classify === '坦克' ? 1.0 : 0.2"
                    :canvas-height="220"
                    :canvas-width="240"
                    @show-model-detail="showModelDetail"
                  />
                </div>

                <div class="model-describe">
                  <span style="font-size: 16px; font-weight: bold">
                    {{ selectedUnit?.name }}
                  </span>
                  <div>
                    <span style="padding-right: 10px">上次更新:</span>
                    <span>{{ `两分钟前` }}</span>
                  </div>
                  <div>
                    <el-space :size="20">
                      <div>
                        <span>经度：</span>
                        <span>{{ 114.34 }}</span>
                      </div>
                      <div>
                        <span>纬度：</span>
                        <span>{{ 36.34 }}</span>
                      </div>
                    </el-space>
                  </div>
                  <div>
                    <el-space :size="20">
                      <div>
                        <span>海拔：</span>
                        <span>{{ `2802英尺` }}</span>
                      </div>
                      <div>
                        <span>坡度：</span>
                        <span>{{ `0%` }}</span>
                      </div>
                    </el-space>
                  </div>

                  <div>
                    <span>定位精度：</span>
                    <span>{{ `0.3mrad` }}</span>
                  </div>
                  <div>
                    <span>链接雷达：</span>
                    <span>{{ `92N6E` }}</span>
                  </div>

                  <div>
                    <span>当地时间：</span> <span>{{ `19:25:58(黄昏)` }}</span>
                  </div>
                  <div>
                    <span>天气：</span> <span>{{ `无遮挡天气-无雨-15°C-风/海0` }}</span>
                  </div>
                </div>
              </div>
              <div>
                {{ selectedUnit?.describe }}
              </div>
            </el-collapse-item>
            <el-collapse-item name="轨迹分析" icon="CaretRight">
              <template #title> 轨迹分析 </template>
              <div style="display: flex; justify-content: space-between; align-items: center">
                <div>阿姆利则空军基地</div>
                <div>阿杰那拉上空</div>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center">
                <div style="display: flex; flex-direction: column; align-items: start">
                  <span>起飞</span><span>14:15</span>
                </div>
                <div>
                  <img :src="hongzhaji" style="height: 40px" />
                </div>
                <div style="display: flex; flex-direction: column; align-items: start">
                  <span>当前</span><span>15:35</span>
                </div>
              </div>
            </el-collapse-item>
            <el-collapse-item name="轨迹预测" icon="CaretRight">
              <template #title> 轨迹预测 </template>
            </el-collapse-item>
          </el-collapse>
        </el-scrollbar>
      </div>
      <div class="taishi-box" v-if="showTaishiPanel">
        <div class="detail-box__title">
          <span>态势分析</span>
        </div>
        <el-scrollbar class="el-scrollbar__data">
          <el-collapse v-model="activeCollapseTaishi" expand-icon-position="left" style="margin-right: 15px">
            <el-collapse-item name="总体制空权态势" title="总体制空权态势">
              <div>
                <el-rate
                  :max="12"
                  v-model="ourRate"
                  disabled
                  :void-icon="Flag"
                  disabled-void-color="#F56C6C"
                  :colors="['#F56C6C', '#FF9900', '#409eff']"
                />
                <div class="taishi-rate">
                  <span>我方部队</span>
                  <span>优势区域占比75%</span>
                  <span>敌方部队</span>
                </div>
              </div>
            </el-collapse-item>
            <el-collapse-item name="总体制海权态势" title="总体制海权态势">
              <div>
                <el-rate
                  :max="12"
                  v-model="ourRate"
                  disabled
                  :void-icon="Flag"
                  disabled-void-color="#F56C6C"
                  :colors="['#F56C6C', '#FF9900', '#409eff']"
                />
                <div class="taishi-rate">
                  <span>我方部队</span>
                  <span>优势区域占比75%</span>
                  <span>敌方部队</span>
                </div>
              </div>
            </el-collapse-item>
            <el-collapse-item name="关键地形控制" title="关键地形控制">
              <div class="tarin-box">
                <div class="train-box__item">
                  <span class="value">86</span>
                  <span class="title">我方控制</span>
                </div>
                <div class="train-box__item">
                  <span class="value">65</span>
                  <span class="title">争夺中</span>
                </div>
                <div class="train-box__item">
                  <span class="value">32</span>
                  <span class="title">敌方控制</span>
                </div>
              </div>
            </el-collapse-item>
            <el-collapse-item name="关键资源状态" title="关键资源状态">
              <div class="grid-source">
                <div class="grid-source__left">
                  <div>装甲车可用率</div>
                  <div>86%</div>
                </div>
                <div class="grid-source__right">
                  <div class="grid-source__right_top">
                    <img :src="zhuangjiache" alt="" srcset="" style="height: 20px; width: 20px" />
                  </div>
                  <div class="grid-source__right_bottom">
                    <div>
                      <div>主要不可用原因</div>
                      <div class="reason-box">
                        <span>1战损 </span>
                        <span>1故障 </span>
                        <span>1维护</span>
                      </div>
                    </div>
                    <div>
                      <div>平均修复时间</div>
                      <div>02:04:56</div>
                    </div>
                  </div>
                </div>
              </div>
            </el-collapse-item>
            <el-collapse-item name="指控通信状态" title="指控通信状态">
              <div class="message-top">
                <span>通信状态健康度</span>
                <span>正常</span>
              </div>
              <div class="message-bottom__grid">
                <div class="core-use">
                  <span>核心节点可用率</span>
                  <span>90%</span>
                </div>
                <div class="message-bottom_speed__grid">
                  <div class="ava-speed">
                    <span>平均传输速率</span>
                    <span>100M/s</span>
                  </div>
                  <div class="ava-speed">
                    <span>平均延迟时间</span>
                    <span>150ms</span>
                  </div>
                </div>
              </div>
            </el-collapse-item>
            <el-collapse-item name="认知舆情态势" title="认知舆情态势">
              <div style="display: flex; gap: 4px">
                <el-tag style="cursor: pointer" :type="active === '1' ? 'primary' : 'info'" @click="active = '1'"
                  >对我有利</el-tag
                >
                <el-tag style="cursor: pointer" :type="active === '2' ? 'primary' : 'info'" @click="active = '2'"
                  >对我有害</el-tag
                >
                <el-tag style="cursor: pointer" :type="active === '3' ? 'primary' : 'info'" @click="active = '3'"
                  >对敌有利</el-tag
                >
                <el-tag style="cursor: pointer" :type="active === '4' ? 'primary' : 'info'" @click="active = '4'"
                  >对敌有害</el-tag
                >
              </div>
              <div class="news-box" v-for="item in news" :key="item.id">
                <div class="top">
                  <div class="img-box">
                    <img
                      :src="item.img"
                      alt=""
                      style="height: 100%; width: 100%; border-radius: 5px; object-fit: cover"
                    />
                  </div>
                  <div class="info-box">
                    <div class="content-box">
                      {{ item.content }}
                    </div>
                    <div class="time-box">
                      <span>来源：{{ item.from }}</span>
                      <span>时间：{{ item.time }}</span>
                    </div>
                  </div>
                </div>
                <div class="bottom">
                  <div class="tag-box">
                    <el-tag size="small" :type="tag.type === 'good' ? 'success' : 'danger'" v-for="tag in item.tags">{{
                      tag.name
                    }}</el-tag>
                  </div>
                </div>
              </div>
            </el-collapse-item>
          </el-collapse>
        </el-scrollbar>
      </div>
      <div class="datafilter-box" v-if="showDataFilter">
        <div class="detail-box__title">
          <span>数据筛选</span>
        </div>
        <el-scrollbar class="el-scrollbar__data">
          <el-collapse
            v-model="activeCollapseDataFilter"
            @change="handleCollapseDataFilterChange"
            expand-icon-position="left"
            style="margin-right: 15px"
          >
            <el-collapse-item :name="filter.name" v-for="filter in dataFilters">
              <template #title>
                <div style="display: flex; align-items: center; justify-content: space-between">
                  <div>{{ filter.name }}</div>
                </div>
              </template>
              <div
                v-for="child in filter.children"
                style="display: flex; align-items: center; padding-left: 20px; justify-content: space-between"
              >
                <el-space :size="5">
                  <el-icon size="16px" color="#FFF">
                    <View />
                  </el-icon>

                  <span :class="getPointClass(child.color, child.shape)"> {{ child.name }} ({{ child.count }}) </span>
                </el-space>

                <el-switch size="small" v-model="child.show"></el-switch>
              </div>
            </el-collapse-item>
          </el-collapse>
        </el-scrollbar>
      </div>
      <div class="data-box" v-if="showDataPanel">
        <div class="detail-box__title">
          <span>数据图层</span>
        </div>
        <el-scrollbar class="el-scrollbar__data">
          <el-collapse
            v-model="activeCollapseDataLayer"
            @change="handleCollapseDataLayerChange"
            expand-icon-position="left"
            style="margin-right: 15px"
          >
            <el-collapse-item :name="layer.name" v-for="layer in dataLayers">
              <template #title>
                <div style="display: flex; align-items: center; justify-content: space-between">
                  <div>{{ layer.name }}</div>
                </div>
              </template>
              <div
                v-for="child in layer.children"
                style="display: flex; align-items: center; padding-left: 20px; justify-content: space-between"
              >
                <el-space :size="5">
                  <el-icon size="16px" color="#FFF">
                    <View />
                  </el-icon>
                  <img :src="child.img" alt="" style="height: 20px; width: 20px" />
                  <span> {{ child.name }} ({{ child.count }}) </span>
                </el-space>

                <el-switch size="small" v-model="child.show"></el-switch>
              </div>
            </el-collapse-item>
          </el-collapse>
        </el-scrollbar>
      </div>
      <div class="upload-box" v-if="showUploadPanel">
        <el-upload class="upload-demo" drag multiple :auto-upload="false" v-model:file-list="fileList">
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">拖拽文件到此处或点击上传</div>

          <template #tip>
            <div class="el-upload__tip">支持.xls/.csv/.xlsx 格式 不超过50MB</div>
          </template>
        </el-upload>
      </div>
    </div>
    <div class="model-detail" v-if="showModelDetailFlag">
      <div class="detail-box__title">
        <span> 战机详情 </span>
        <el-icon size="20px" class="close-icon" @click="showModelDetailFlag = false">
          <CircleClose />
        </el-icon>
      </div>
      <div class="detail-box__content">
        <ModelViewBox :model-url="planeModelUrl" :scale="0.2" :canvas-width="800" :canvas-height="600" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, nextTick, watch, onBeforeUnmount } from 'vue'
import * as Cesium from 'cesium'
import { listenCameraLocaion } from '@/utils/cesium/cameraTools'
import SvgIcon from '@/components/icon/SvgIcon.vue'
import tanke from '@/assets/cesium/icons/tanke2.png'
import { type CollapseModelValue, type UploadUserFile } from 'element-plus'
import ModelView from '@/components/cesium/ModelView.vue'
import { UploadFilled, Flag } from '@element-plus/icons-vue'
import tankImg from '@/assets/cesium/icons/tanke.png'
import zhandouji from '@/assets/cesium/icons/zhandouji1.png'
import zhandoujiImg from '@/assets/cesium/icons/zhandouji1.png'
import weixing from '@/assets/cesium/icons/weixing2.png'
import biandianzhan from '@/assets/cesium/icons/biandianzhan.png'
import zhuangjiache from '@/assets/cesium/icons/zhuangjiache6.png'
import zhishengji from '@/assets/cesium/icons/zhishengji.png'
import yunshuji from '@/assets/cesium/icons/yunshuji.png'
import yujingji from '@/assets/cesium/icons/yujingji5.png'
import yiliaozhishengji from '@/assets/cesium/icons/yiliaozhishengji.png'
import dianzizhenchaji from '@/assets/cesium/icons/dianzizhenchaji.png'
import wurenji from '@/assets/cesium/icons/wurenji.png'
import hongzhaji from '@/assets/cesium/icons/hongzhaji.png'
import leidazhan from '@/assets/cesium/icons/leidazhan99.png'
import weizhi from '@/assets/cesium/icons/weizhi5.png'
import hangkongmujian from '@/assets/cesium/icons/hangkongmujian.png'
import quzhujian from '@/assets/cesium/icons/quzhujian.png'
import newsImg from '@/assets/img/news.png'
import satelliteIcon from '@/assets/cesium/icons/satellite.png'
import { getCentroid } from '@/utils/cesium/functionTool'
import ModelViewBox from './ModelView.vue'
const MATERIAL_URL = import.meta.env.VITE_MATERIAL_URL
// glTF模型地址
const planeModelUrl = '/assets/3DModels/airplane.gltf'
const tankeModelUrl = '/assets/3DModels/CesiumMilkTruck.glb'

// cesium容器
const cesiumContainer = ref(null)
let viewer: Cesium.Viewer
let clock: Cesium.Clock
let clockTickCallback: any = null
onMounted(async () => {
  // 清空时间轴

  await initViewer()
  await loadChannel()
  await loadPoints()
  await loadPolygon()
  await loadPolyline()
  await loadHemisphere()
  await loadRing()
  await loadRadarScan()
  await loadSatellite() //卫星
})
const firstViewPosition = Cesium.Cartesian3.fromDegrees(108.42587876502127, 16.36115195962922, 1406586.2747437719)
/**
 * 重置地球
 */
const resetEarth = async () => {
  selectedView.value = ''
  battleFieldPoints.value = []
  showDataPanel.value = false
  showDetailFlag.value = false
  showUploadPanel.value = false
  showTaishiPanel.value = false
  viewer.destroy()

  await initViewer()
  await loadChannel()
  await loadPoints()
  await loadPolygon()
  await loadPolyline()
  await loadHemisphere()
  await loadRing()
  await loadRadarScan()
  await loadSatellite() //卫星
  viewer.camera.flyTo({
    destination: firstViewPosition,
    orientation: {
      heading: 0.0, // 表示朝向正北方
      pitch: Cesium.Math.toRadians(-45),
      roll: 0.0,
    },
    duration: 4,
    easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT, //先加速后减速的二次曲线
  })
}
/**
 * 重置视角
 */
const resetView = async () => {
  isPlaying.value = false
  showDetailFlag.value = false
  viewer.clock.shouldAnimate = false
  viewer.camera.flyTo({
    destination: firstViewPosition,
    orientation: {
      heading: 0.0, // 表示朝向正北方
      pitch: Cesium.Math.toRadians(-45),
      roll: 0.0,
    },
    duration: 1,
    easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT, //先加速后减速的二次曲线
  })
}

const selectedView = ref('')
// 节点视角
const showPointView = async () => {
  resetView()
  viewer.entities.removeAll()
  selectedView.value = '节点视角'
  await loadPoints()
}
// 通道视角
const showChannelView = async () => {
  resetView()
  viewer.entities.removeAll()
  selectedView.value = '通道视角'
}
//范围视角
const showScopeView = async () => {
  resetView()
  viewer.entities.removeAll()
  selectedView.value = '范围视角'
  await loadHemisphere()
}
// 轨迹视角
const showPathView = async () => {
  resetView()
  //  构建时间轴
  viewer.clock.startTime = Cesium.JulianDate.now()
  viewer.clock.stopTime = Cesium.JulianDate.addSeconds(viewer.clock.startTime, 5 * 60, new Cesium.JulianDate())
  viewer.clock.currentTime = start.clone()
  viewer.clock.multiplier = playbackRate.value

  //显示时间轴
  start = viewer.clock.startTime.clone()
  stop = viewer.clock.stopTime.clone()
  viewer.entities.removeAll()
  selectedView.value = '轨迹视角'
  // 使用 CLAMPED 或 LOOP 根据需求，这里使用 CLAMPED 让时钟到达 stopTime 后停止
  viewer.clock.clockRange = Cesium.ClockRange.LOOP_STOP
  ourPoints.forEach(async (item) => {
    await loadModelPath(item)
  })
  enemyPoints.forEach(async (item) => {
    if (item.paths?.length) {
      await loadModelPath(item)
    }
  })
  unkownPoints.forEach(async (item) => {
    if (item.paths?.length) {
      await loadModelPath(item)
    }
  })
}
// 卫星视角
const showSatellite = async () => {
  viewer.entities.removeAll()
  isPlaying.value = false
  selectedView.value = '卫星视角'
  // === 轨道与卫星参数 ===
  const earthRadius = 6378137.0 // 地球平均半径(米)
  const altitude = 10000000.0 // 卫星轨道高度(500 km)
  const a = earthRadius + altitude // 轨道半长轴
  const inclination = Cesium.Math.toRadians(45) // 轨道倾角(45度转弧度)
  const raan = Cesium.Math.toRadians(0) // 升交点经度(0度转弧度)
  const mu = 3.986004418e14 // 地球标准引力常数
  const n = Math.sqrt(mu / Math.pow(a, 3)) // 平均运动(弧度/秒)
  const orbitalPeriod = (2 * Math.PI) / n // 轨道周期(秒)

  viewer.clock.startTime = Cesium.JulianDate.now() // 时钟开始时间
  viewer.clock.stopTime = Cesium.JulianDate.addSeconds(
    Cesium.JulianDate.now(),
    orbitalPeriod * 2,
    new Cesium.JulianDate()
  ) // 时钟结束时间
  viewer.clock.currentTime = viewer.clock.startTime.clone()
  viewer.clock.clockRange = Cesium.ClockRange.LOOP_STOP // 循环模式

  viewer.clock.multiplier = playbackRate.value
  // 设置显示时间轴
  start = viewer.clock.startTime.clone()
  stop = viewer.clock.stopTime.clone()
  // === 轨道计算相关函数 ===

  /**
   * 3x3矩阵乘法
   */
  function matMul(a: number[][], b: number[][]) {
    const res = Array(3)
      .fill(0)
      .map(() => Array(3).fill(0))
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        let sum = 0
        for (let k = 0; k < 3; k++) sum += a[i][k] * b[k][j]
        res[i][j] = sum
      }
    }
    return res
  }

  /**
   * 绕X轴旋转矩阵
   */
  function rotX(angle: number) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    return [
      [1, 0, 0],
      [0, c, -s],
      [0, s, c],
    ]
  }

  /**
   * 绕Z轴旋转矩阵
   */
  function rotZ(angle: number) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    return [
      [c, -s, 0],
      [s, c, 0],
      [0, 0, 1],
    ]
  }

  /**
   * 矩阵与向量乘法
   */
  function mulVec(m: number[][], v: number[]) {
    return [
      m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
      m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
      m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
    ]
  }

  // 计算轨道旋转矩阵(先绕Z轴旋转raan，再绕X轴旋转inclination)
  const R = matMul(rotZ(raan), rotX(inclination))

  // === 创建卫星轨迹 ===

  // 创建采样位置属性(用于卫星运动)
  const positionProperty = new Cesium.SampledPositionProperty()
  const orbitSamples = 720 // 增加采样点数提高精度

  // 计算轨道上的采样点
  for (let i = 0; i <= orbitSamples; i++) {
    const frac = i / orbitSamples
    const seconds = frac * orbitalPeriod * 2 // 时间点(秒)
    const time = Cesium.JulianDate.addSeconds(viewer.clock.startTime, seconds, new Cesium.JulianDate())
    const theta = n * seconds // 轨道角度
    const r = [a * Math.cos(theta), a * Math.sin(theta), 0] // 轨道面坐标
    const p = mulVec(R, r) // 旋转到倾角轨道
    positionProperty.addSample(time, new Cesium.Cartesian3(p[0], p[1], p[2]))
  }

  // === 绘制静态轨道线 ===
  // const orbitPositions: Cesium.Cartesian3[] = [];

  // 使用与卫星位置相同的计算方法
  // for (let i = 0; i <= orbitSamples; i++) {
  //   const frac = i / orbitSamples;
  //   const seconds = frac * orbitalPeriod * 2;
  //   const theta = n * seconds;
  //   const r = [a * Math.cos(theta), a * Math.sin(theta), 0];
  //   const p = mulVec(R, r);
  //   orbitPositions.push(new Cesium.Cartesian3(p[0], p[1], p[2]));
  // }

  // 添加轨道实体
  // viewer.entities.add({
  //   name: '轨道',
  //   polyline: {
  //     positions: orbitPositions,
  //     width: 2,
  //     material: Cesium.Color.CYAN // 青色轨道线
  //   }
  // });
  const orientation = Cesium.Transforms.headingPitchRollQuaternion(
    positionProperty.getValue(viewer.clock.currentTime)!,
    new Cesium.HeadingPitchRoll(90, 0, 0)
  )
  // === 创建卫星实体 ===
  const satellite = viewer.entities.add({
    position: positionProperty, // 动态位置属性
    availability: new Cesium.TimeIntervalCollection([
      new Cesium.TimeInterval({ start: viewer.clock.startTime, stop: viewer.clock.stopTime }), // 可用时间区间
    ]),
    orientation: orientation,
    // 卫星图标
    model: {
      uri: '/assets/3DModels/satellite.glb',
      minimumPixelSize: 128, // 最小像素大小，避免图标太小看不清
      colorBlendMode: Cesium.ColorBlendMode.HIGHLIGHT, // 或 REPLACE
      heightReference: Cesium.HeightReference.RELATIVE_TO_GROUND, // 相对于地形的偏移
    },
    // 卫星标签
    label: {
      text: '卫星',
      font: '14px sans-serif',
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM, // 标签垂直位置 向下偏移一点
      pixelOffset: new Cesium.Cartesian2(0, -80), // 标签偏移
    },
    // 卫星轨迹线
    path: {
      show: true,
      leadTime: orbitalPeriod, // 前导时间为一圈周期
      trailTime: orbitalPeriod, // 轨迹保留时间为一圈周期
      width: 2,
      material: new Cesium.PolylineGlowMaterialProperty({
        glowPower: 0.2, // 发光强度
        color: Cesium.Color.YELLOW, // 黄色轨迹
      }),
    },
  })

  // 启动动画
  viewer.clock.shouldAnimate = true
  isPlaying.value = viewer.clock.shouldAnimate
  // 让相机跟随卫星
  viewer.trackedEntity = satellite
}

const searchString = ref('')
const handleSearch = () => {
  // 搜索单位
}
const showUploadPanel = ref(false)
const fileList = ref<UploadUserFile[]>([
  {
    name: '轨迹数据.xls',
    url: '',
  },
  {
    name: '轨迹数据.csv',
    url: '',
  },
])
const getPointClass = (color: string, shape: string) => {
  if (color !== '' && shape !== '') {
    return `${color}-${shape}`
  } else {
    return ''
  }
}
const dataFilters = ref([
  {
    id: '1',
    name: '按敌我',
    status: 'open',
    children: [
      {
        color: 'red',
        shape: 'point',
        name: '敌方',
        count: 4514123,
        show: true,
      },
      {
        color: 'blue',
        shape: 'point',
        name: '我方',
        count: 365689,
        show: true,
      },
      {
        color: 'green',
        shape: 'point',
        name: '友方',
        count: 4878484,
        show: true,
      },
      {
        color: 'yellow',
        shape: 'point',
        name: '中立方',
        count: 564231,
        show: true,
      },
      {
        color: 'gray',
        shape: 'point',
        name: '导演方',
        count: 123547,
        show: true,
      },
    ],
  },
  {
    id: '2',
    name: '按国家地区',
    status: 'open',
    children: [
      {
        color: 'red',
        shape: 'point',
        name: '中国',
        count: 123547,
        show: true,
      },
      {
        color: 'blue',
        shape: 'point',
        name: '俄罗斯',
        count: 123547,
        show: true,
      },
      {
        color: 'yellow',
        shape: 'point',
        name: '美国',
        count: 123547,
        show: true,
      },
    ],
  },
  {
    id: '3',
    name: '按核心节点',
    status: 'open',
    children: [
      {
        color: 'purple',
        shape: 'hexagon',
        name: '核心指控节点',
        count: 12234,
        show: true,
      },
      {
        color: 'yellow',
        shape: 'triangle',
        name: '核心火力节点',
        count: 45464,
        show: true,
      },
      {
        color: 'skyblue',
        shape: 'diamond',
        name: '核心情报节点',
        count: 68545,
        show: true,
      },
    ],
  },
])

const dataLayers = ref([
  {
    id: '1',
    name: '天基单位',
    status: 'close',
    children: [
      {
        img: weixing,
        name: '卫星',
        count: 154,
        show: true,
      },
    ],
  },
  {
    id: '2',
    name: '空基单位',
    status: 'open',
    children: [
      {
        img: zhandoujiImg,
        name: '战斗机',
        count: 295512,
        show: true,
      },
      {
        img: zhishengji,
        name: '直升机',
        count: 8854,
        show: true,
      },
      {
        img: yunshuji,
        name: '运输机',
        count: 665,
        show: true,
      },
      {
        img: yujingji,
        name: '预警机',
        count: 447,
        show: true,
      },
      {
        img: yiliaozhishengji,
        name: '医疗直升机',
        count: 587,
        show: true,
      },
      {
        img: dianzizhenchaji,
        name: '电子侦察机',
        count: 564,
        show: true,
      },
      {
        img: wurenji,
        name: '无人机',
        count: 11254,
        show: true,
      },
      {
        img: hongzhaji,
        name: '轰炸机',
        count: 65878,
        show: true,
      },
    ],
  },
  {
    id: '3',
    name: '地基单位',
    status: 'close',
    children: [
      {
        img: tankImg,
        name: '坦克',
        count: 1545,
        show: true,
      },
      {
        img: biandianzhan,
        name: '变电站',
        count: 566,
        show: true,
      },
      {
        img: zhuangjiache,
        name: '装甲车',
        count: 458,
        show: true,
      },
    ],
  },
  {
    id: '4',
    name: '海基单位',
    status: 'close',
    children: [
      {
        img: hangkongmujian,
        name: '航空母舰',
        count: 33,
        show: true,
      },
      {
        img: quzhujian,
        name: '驱逐舰',
        count: 524,
        show: true,
      },
    ],
  },
  {
    id: '5',
    name: '网基单位',
    status: 'close',
    children: [
      {
        img: leidazhan,
        name: '雷达站',
        count: 1254,
        show: true,
      },
    ],
  },
  {
    id: '6',
    name: '未知单位',
    status: 'close',
    children: [
      {
        img: weizhi,
        name: '未知',
        count: 125,
        show: true,
      },
    ],
  },
])
const showDataPanel = ref(false)
const showTaishiPanel = ref(false)
const showDataFilter = ref(false)
const activeCollapseTaishi = ref([
  '总体制空权态势',
  '总体制海权态势',
  '关键地形控制',
  '关键资源状态',
  '指控通信状态',
  '认知舆情态势',
])
const ourRate = ref(9)
const active = ref('1')
const news = ref([
  {
    id: '1',
    img: newsImg,
    content: '美国F-35战斗机试飞遇到飓风xxxxx',
    from: '环球时报',
    time: '2024年9月9日 13:12:45',
    tags: [
      {
        type: 'bad',
        name: '高危',
      },
      {
        type: 'good',
        name: '真实',
      },
      {
        type: 'good',
        name: '支持立场',
      },
      {
        type: 'good',
        name: '积极情感',
      },
    ],
  },
])

const activeCollapse = ref(['单位详情', '轨迹分析', '轨迹预测'])
const handleCollapseChange = (val: CollapseModelValue) => {
  console.log(val)
}
const activeCollapseDataLayer = ref(['天基单位', '空基单位', '地基单位', '海基单位', '网基单位', '未知单位'])
const handleCollapseDataLayerChange = (val: CollapseModelValue) => {
  console.log(val)
}

const activeCollapseDataFilter = ref(['按敌我', '按国家地区', '按核心节点'])
const handleCollapseDataFilterChange = (val: CollapseModelValue) => {
  console.log(val)
}
const showModelDetailFlag = ref(false)
const showModelDetail = (url: string) => {
  showModelDetailFlag.value = true
}
// 是否显示单位详情
const showDetailFlag = ref(false)
// 选中的单位
const selectedUnit = ref<{
  name: string
  describe: string
  type: string
  modelUrl?: string
  imgUrl?: string
  classify: string
  status: '就绪' | '待命'
}>()

// 初始化 Cesium Viewer 并设置初始相机/时钟/图层等
// - 在 nextTick 中创建 viewer 以确保 DOM 节点已经渲染完毕
// - 仅创建一次 Viewer 实例，并配置常用选项以关闭默认控件
const initViewer = async () => {
  // 等待 DOM 更新完毕后再初始化 Cesium（确保容器可用）
  nextTick(() => {
    // 如果绑定的容器存在则创建 Cesium Viewer
    if (cesiumContainer.value) {
      // 创建 Cesium Viewer 实例并禁用不需要的默认控件
      viewer = new Cesium.Viewer(cesiumContainer.value, {
        scene3DOnly: false, // 启用 3D/2D 切换（这里允许 3D 模式）
        geocoder: false, // 关闭位置搜索控件
        homeButton: false, // 关闭回到默认视角按钮
        sceneModePicker: false, // 关闭视图模式切换器
        navigationHelpButton: false, // 关闭帮助按钮
        animation: false, // 关闭默认动画控件
        timeline: false, // 关闭默认时间轴控件（我们使用自定义时间轴）
        creditContainer: 'credit', // 版权信息容器
        fullscreenButton: false, // 关闭全屏按钮
        baseLayerPicker: false, // 关闭底图选择器
        baseLayer: false, // 不使用默认底图
      })
      const materialUrl = import.meta.env.DEV
        ? `${MATERIAL_URL}/tomcat/saveFile/{z}/{x}/{y}.png`
        : import.meta.env.VITE_MATERIAL_URL_LOCAL
      // 添加切片影像图层（自定义瓦片服务器）
      viewer.imageryLayers.addImageryProvider(
        new Cesium.UrlTemplateImageryProvider({
          url: materialUrl,
          credit: 'credit', // 版权信息
        })
      )
      // 抗锯齿
      viewer.scene.postProcessStages.fxaa.enabled = true
      // 监听窗口 resize 事件，调整 Cesium 画布大小
      window.addEventListener(
        'resize',
        function () {
          // 当窗口尺寸改变时，通知 viewer 进行重绘与尺寸调整
          viewer.resize()
        },
        false
      )

      // 关闭地形遮挡测试以避免某些地形下视觉问题
      viewer.scene.globe.depthTestAgainstTerrain = false

      // 绑定自定义的相机监听（用于显示相机位置/角度等）
      listenCameraLocaion(viewer)
      // 监听鼠标点击坐标
      // listenMousePoint(viewer)
      // 把相机先飞到“整颗地球”的远景，然后再缓动飞入到初始视角
      const wholeEarth = Cesium.Cartesian3.fromDegrees(104.195397, 35.86166, 22000000.0)
      viewer.camera.flyTo({ destination: wholeEarth, duration: 2 })

      // 延迟几秒再飞入默认视角，给用户一个过渡动画
      setTimeout(() => {
        viewer.camera.flyTo({
          destination: firstViewPosition,
          orientation: {
            heading: 0.0, // 朝向正北
            pitch: Cesium.Math.toRadians(-45), // 倾斜 -45 度
            roll: 0.0, // 旋转 0
          },
          duration: 4,
          easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT, // 缓动函数：先加速再减速
        })
      }, 3000)

      // 初始化时钟引用，后续动画和采样都基于该时钟
      clock = viewer.clock

      // 设置时钟开始与当前时间为开始时间，确保实体在起点可见
      clock.startTime = start.clone()
      clock.currentTime = start.clone()

      // 监听时钟的每一帧（onTick），用于更新 UI 的时间显示与进度条
      clock.onTick.addEventListener(() => {
        // 计算当前时间在总时长中的百分比
        const percent =
          Cesium.JulianDate.secondsDifference(clock.currentTime, start) /
          Cesium.JulianDate.secondsDifference(stop, start)
        // 更新滑块百分比显示
        sliderValue.value = percent * 100
        // 更新当前时间文本显示（formatTime 返回人类可读字符串）
        currentTimeDisplay.value = formatTime(clock.currentTime)
      })

      // 绑定鼠标左键点击事件的处理函数（用于选中实体/打开面板等）
      listenForLeftMouseButtonClickEvents()
      // 鼠标 hover 监听在需要时可打开： listenMouseOverEvents()
    } else {
      // 如果容器未找到，打印错误供调试
      console.log('cesium容器未找到')
    }
  })
}

// 监听鼠标左键点击事件并处理实体选择
function listenForLeftMouseButtonClickEvents() {
  // 移除 Cesium 默认的左双击事件，避免与自定义交互冲突
  viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK)

  // 添加单击事件处理器：点击地图时尝试拾取实体并进行响应
  viewer.screenSpaceEventHandler.setInputAction(function (event: Cesium.ScreenSpaceEventHandler.PositionedEvent) {
    // 在点击位置尝试拾取场景中的对象（Entity/Primitive）
    const pickedObject = viewer.scene.pick(event.position)

    // 打印拾取结果以便调试
    console.log(pickedObject)

    // 遍历已保存的点实体，检查是不是点击了某个实体
    for (let i = 0; i < battleFieldPoints.value.length; i++) {
      let pointItem = battleFieldPoints.value[i]

      // 如果拾取结果是已知实体，则执行选中逻辑
      if (Cesium.defined(pickedObject) && pickedObject.id._id === pointItem.id) {
        // 关闭上传面板（如果打开）
        showUploadPanel.value = false
        // 用经纬度让相机飞到该实体位置
        pointFlyTo(pointItem.properties?.longitude.getValue(), pointItem.properties?.latitude.getValue())
        // 显示单位详情面板并设置选中信息
        showDetailFlag.value = true
        if (pointItem.name?.includes('敌方')) {
          // 填充敌方单位展示信息
          selectedUnit.value = {
            name: pointItem.name!,
            type: pointItem.name?.includes('坦克') ? 'M1A2' : 'F-22A',
            describe: pointItem.name?.includes('坦克')
              ? '现役最新改型，120 mm 滑膛炮、1500 hp 燃气轮机、贫铀复合装甲＋新型火控/主动防护系统，火力、防护、信息化均居美军坦克之首'
              : 'F-22A“猛禽”——全球首款批量服役的第五代重型制空战斗机，具备超音速巡航、过失速机动、顶级隐身与一体化航电，至今被美军视为绝对空优王牌，2025 年仍在持续接受 Block 20 级别升级',
            modelUrl: pointItem.name?.includes('坦克') ? tankeModelUrl : planeModelUrl,
            classify: pointItem.name?.includes('坦克') ? '坦克' : '飞机',
            status: '就绪',
          }
        } else {
          // 填充我方/中立单位展示信息
          selectedUnit.value = {
            name: pointItem.name!,
            type: pointItem.name?.includes('坦克') ? '99A' : '歼-20',
            describe: pointItem.name?.includes('坦克')
              ? '99A（及其改进 99A2）——国产三代大改主战坦克，1500 hp 综合传动系统、激光压制/主动防御系统、125 mm 滑膛炮 7 发/分射速，火力、防护、信息化均与美军 M1A2SEPv3 同级，被官方称为“陆军地面突击王牌”'
              : '歼-20（“威龙”）——中国第一款批量服役的第五代重型隐身战斗机，具备超音速巡航、过失速机动、高隐身与网络化作战等五代机完整特征，在多次体系化对抗中打出过 17:0 的交换比，被军事专家普遍视为空军现役最强空优平台',
            modelUrl: pointItem.name?.includes('坦克') ? tankeModelUrl : planeModelUrl,
            classify: pointItem.name?.includes('坦克') ? '坦克' : '飞机',
            status: '待命',
          }
        }
      }
    }

    // 如果点击位置存在屏幕坐标，则尝试获取地理（经纬度）位置信息
    if (Cesium.defined(event.position)) {
      // 把屏幕坐标转换为椭球上的笛卡尔坐标
      const cartesian = viewer.camera.pickEllipsoid(event.position, viewer.scene.globe.ellipsoid)
      if (cartesian) {
        // 转成经纬度/高度以便调试或绘制
        const cartographic = Cesium.Cartographic.fromCartesian(cartesian)
        console.log(cartographic)
        // 如果需要可在此处渲染区域边界： renderAreaEarth(cartesian, cartographic)
      }
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
}

/** 绘制圆环 */
const loadRing = async () => {
  let longlats = [
    {
      lon: 104.04,
      lat: 30.39,
    },
    {
      lon: 104.630825,
      lat: 28.760189,
    },
    {
      lon: 103.02,
      lat: 29.39,
    },
    {
      lon: 105.01,
      lat: 30.39,
    },
  ]
  // 将 ECEF 直角坐标 cartesian3 转为 Cartographic（弧度制经纬度 + 高程）
  const cartesian3 = getCentroid(longlats)
  const carto = Cesium.Cartographic.fromCartesian(cartesian3!)
  // 把弧度转成人类可读的十进制度
  const lon = Cesium.Math.toDegrees(carto.longitude) // 经度 (-180 ~ 180)
  const lat = Cesium.Math.toDegrees(carto.latitude) // 纬度 (-90 ~ 90)
  const center = Cesium.Cartesian3.fromDegrees(lon, lat)
  const outerRadius = 300000
  // 创建内圈圆的经纬度点
  const innerCirclePositions = []
  const innerRadius = 200000
  const granularity = 720
  for (let i = 0; i < granularity; i++) {
    const angle = Cesium.Math.toRadians(i)
    const x = innerRadius * Math.cos(angle)
    const y = innerRadius * Math.sin(angle)

    const point = Cesium.Cartesian3.fromDegrees(
      lon + x / 111320,
      lat + (y / 111320) * Math.cos(Cesium.Math.toRadians(lat))
    )
    innerCirclePositions.push(point)
  }

  // 创建内圈实体
  viewer.entities.add({
    name: 'Inner Circle',
    polyline: {
      positions: innerCirclePositions,
      material: Cesium.Color.RED, // 边框颜色
      width: 2, // 边框宽度
    },
  })
  viewer.entities.add({
    position: center,
    ellipse: {
      semiMajorAxis: outerRadius,
      semiMinorAxis: outerRadius,
      material: Cesium.Color.RED.withAlpha(0),
    },
  })
}

/** 绘制雷达扫描的扇形 */
const loadRadarScan = async () => {
  const longitude = 111.29 // 经度
  const latitude = 30.7 // 纬度
  const outerRadius = 300000 // 外圈半径（单位：米）
  const scanSpeed = 30 // 扫描速度（每秒旋转的角度）
  const scanAngle = 45 // 扫描扇形的角度范围（单位：度）

  // 创建雷达外边界的点
  const granularity = 128 // 分割的点数
  const positions = []
  for (let i = 0; i < granularity; i++) {
    const angle = (i / granularity) * 360
    const radians = Cesium.Math.toRadians(angle)
    const x = outerRadius * Math.cos(radians)
    const y = outerRadius * Math.sin(radians)
    positions.push(Cesium.Cartesian3.fromDegrees(longitude + x / 111320, latitude + y / 111320))
  }

  // 添加雷达外边界
  viewer.entities.add({
    polyline: {
      positions: positions,
      material: Cesium.Color.YELLOW,
      width: 2,
      clampToGround: false,
    },
  })

  // 创建雷达扫描的扇形
  const radarScanSector = viewer.entities.add({
    position: Cesium.Cartesian3.fromDegrees(longitude, latitude), // 扇形中心点
    polygon: {
      hierarchy: new Cesium.CallbackProperty(() => {
        const time = Cesium.JulianDate.secondsDifference(Cesium.JulianDate.now(), viewer.clock.startTime)
        const angle = (time * scanSpeed) % 360 // 当前扫描角度
        const startAngle = Cesium.Math.toRadians(angle - scanAngle / 2) // 扫描扇形的起始角度
        const endAngle = Cesium.Math.toRadians(angle + scanAngle / 2) // 扫描扇形的结束角度

        // 计算扇形的顶点
        const center = Cesium.Cartesian3.fromDegrees(longitude, latitude) // 扇形中心点
        const arcPositions = []
        for (let i = 0; i < granularity; i++) {
          const angle = startAngle + (i / granularity) * (endAngle - startAngle)
          const x = outerRadius * Math.cos(angle)
          const y = outerRadius * Math.sin(angle)
          arcPositions.push(Cesium.Cartesian3.fromDegrees(longitude + x / 111320, latitude + y / 111320))
        }

        // 创建扇形的顶点数组
        const positions = [center, ...arcPositions, center]

        return new Cesium.PolygonHierarchy(positions)
      }, false),
      material: Cesium.Color.YELLOW.withAlpha(0.8),
      classificationType: Cesium.ClassificationType.TERRAIN, // 确保扇形贴地
      heightReference: Cesium.HeightReference.CLAMP_TO_GROUND, // 确保扇形贴地
    },
  })

  // 飞向卫星
  viewer.flyTo(radarScanSector)
}

/** 点位飞入(事件) */
const pointFlyTo = (longitude: number, latitude: number, time = 2.0) => {
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(longitude, latitude, 100000),
    orientation: {
      pitch: Cesium.Math.toRadians(-90.0),
    },
    duration: time,
  })
}

// 加载通道
const loadChannel = async () => {
  // 加载我方的geojson
  const ourGeojson = Cesium.GeoJsonDataSource.load('/data/cesium/geojson/our.geojson', {
    stroke: Cesium.Color.DODGERBLUE.withAlpha(0.5),
    fill: Cesium.Color.DODGERBLUE.withAlpha(0.3),
    strokeWidth: 3,
    clampToGround: true, //贴地显示
  })
  // 加载敌方的geojson
  const enemyGeojson = Cesium.GeoJsonDataSource.load('/data/cesium/geojson/enemy.geojson', {
    stroke: Cesium.Color.FIREBRICK.withAlpha(0.5),
    fill: Cesium.Color.FIREBRICK.withAlpha(0.3),
    strokeWidth: 3,
    clampToGround: true, //贴地显示
  })
  Promise.all([ourGeojson, enemyGeojson])
    .then(function (dataSources) {
      const ourDataSource = dataSources[0]
      const enemyDataSource = dataSources[1]
      // 将加载的GeoJSON数据添加到地图上
      viewer.dataSources.add(ourDataSource)
      viewer.dataSources.add(enemyDataSource)
    })
    .catch((err) => {
      console.log(err)
    })
}

/** 将任意航迹点压成 60 s 均匀时间轴 */
function compressToOneMinute(points: { lon: number; lat: number; height: number }[]): Cesium.SampledPositionProperty {
  const property = new Cesium.SampledPositionProperty()
  /**
   * 当轨迹点之间距离较大时，这种配置能产生自然的曲线过渡
    避免线性插值带来的"急转弯"效果
    保持飞行器姿态变化的连续性
   */
  property.setInterpolationOptions({
    /**
     * 表示使用二次插值（抛物线插值）
      比线性插值(1)更平滑，比三次插值(3)计算量小
      适合大多数轨迹动画场景
     */
    interpolationDegree: 2,
    /**
     * 指定使用Hermite多项式逼近算法
      该算法会考虑位置和速度信息，产生平滑的过渡
      特别适合飞行器轨迹等需要连续速度变化的场景
     */
    interpolationAlgorithm: Cesium.HermitePolynomialApproximation,
  })

  // 1. 转成 Cartesian 方便算距离
  const cartesians = points.map((p) => Cesium.Cartesian3.fromDegrees(p.lon, p.lat, p.height))

  // 2. 累加各段距离
  const dist: number[] = [0]
  for (let i = 1; i < cartesians.length; i++) {
    dist[i] = dist[i - 1] + Cesium.Cartesian3.distance(cartesians[i - 1], cartesians[i])
  }
  const totalDist = dist[dist.length - 1]

  // 3. 按距离比例映射到时间轴上

  for (let i = 0; i < points.length; i++) {
    const t = Cesium.JulianDate.addSeconds(
      start,
      (dist[i] / totalDist) * Cesium.JulianDate.secondsDifference(stop, start),
      new Cesium.JulianDate()
    )
    property.addSample(t, cartesians[i])
  }

  return property
}
// 加载模型
const loadModelPath = async (pointData: PointData) => {
  const trackPositions = pointData.paths
  if (trackPositions) {
    // 将轨迹映射时间轴范围内
    const track = compressToOneMinute(trackPositions)

    // 不需要 billboard 图像，因为此处使用 model 实体，避免未使用变量警告
    // 基于轨迹的速度方向，然后在局部坐标上绕 X 轴旋转 90° 修正模型朝向
    const velOri = new Cesium.VelocityOrientationProperty(track)
    const offsetQuat = Cesium.Quaternion.fromAxisAngle(Cesium.Cartesian3.UNIT_Z, Cesium.Math.toRadians(-90))
    const entity = viewer.entities.add({
      availability: new Cesium.TimeIntervalCollection([
        new Cesium.TimeInterval({
          start: start,
          stop: stop,
        }),
      ]),
      position: track,
      name: pointData.name,
      orientation: new Cesium.CallbackProperty((time, result) => {
        // 先由 VelocityOrientationProperty 计算世界朝向四元数
        const q = velOri.getValue(time, result) || Cesium.Quaternion.IDENTITY
        // 在其基础上乘以局部偏移（q * offset）以修正模型局部轴
        return Cesium.Quaternion.multiply(q, offsetQuat, result)
      }, false),
      // billboard: {
      //   image: img,
      //   scale: 1, // 图标缩放比例
      //   verticalOrigin: Cesium.VerticalOrigin.BOTTOM, // 图标垂直对齐方式
      //   eyeOffset: new Cesium.Cartesian3(0, 0, -5000), // 图标偏移量，避免遮挡
      //   heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      //   disableDepthTestDistance: Number.POSITIVE_INFINITY,
      // },
      model: {
        uri: '/assets/3DModels/J20.glb',
        minimumPixelSize: 64, // 最小像素大小，避免图标太小看不清
        colorBlendMode: Cesium.ColorBlendMode.HIGHLIGHT, // 或 REPLACE
        heightReference: Cesium.HeightReference.RELATIVE_TO_GROUND, // 相对于地形的偏移
      },
      label: {
        text: pointData.name, // 飞机名称
        font: '12pt monospace', // 字体大小和样式
        style: Cesium.LabelStyle.FILL_AND_OUTLINE, // 填充和轮廓样式
        outlineWidth: 2, // 轮廓宽度
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM, // 标签垂直对齐方式
        pixelOffset: new Cesium.Cartesian2(0, -40), // 标签偏移量
      },
      path: {
        //使用 带描边的多线材质（polylineOutline），区别于纯色、发光、箭头等其他材质
        material: new Cesium.PolylineGlowMaterialProperty({
          glowPower: 0.1, // 发光强度，正值越大越亮

          color: Cesium.Color.YELLOW,
        }),
        resolution: 1, //曲线插值时 每 1 米取一个点，平衡平滑度与性能。
        width: 5, //主线宽度 8 px（不含描边）。
        leadTime: Cesium.JulianDate.secondsDifference(stop, start),
        trailTime: Cesium.JulianDate.secondsDifference(stop, start),
      },
      properties: pointData, //将点的信息添加到属性中
    })

    battleFieldPoints.value.push(entity)
  }
}
// 轨迹点
interface Position {
  lon: number
  lat: number
  height: number
  time?: string
}
interface PointData {
  id: string
  name: string
  img: any
  longitude: number
  latitude: number
  height?: number
  type: 'our' | 'enemy' | 'unkown'
  paths?: Position[]
}
// 我方
const ourPoints: PointData[] = [
  {
    id: 'ourbiandianzhan',
    name: '我方变电站',
    type: 'our',
    img: biandianzhan,
    longitude: 100.561639,
    latitude: 31.410985,
  },
  {
    id: 'ouryunshuji',
    name: '我方运输机',
    type: 'our',
    img: yunshuji,
    longitude: 103.232084,
    latitude: 32.205282,
    height: 10000,
  },
  {
    id: 'ourzjc1',
    name: '我方装甲车编队-01',
    type: 'our',
    img: zhuangjiache,
    longitude: 105.493625,
    latitude: 31.808659,
  },
  {
    id: 'ourzjc2',
    name: '我方装甲车编队-02',
    type: 'our',
    img: zhuangjiache,
    longitude: 106.137066,
    latitude: 31.366101,
  },
  {
    id: 'ourzjc3',
    name: '我方装甲车编队-03',
    type: 'our',
    img: zhuangjiache,
    longitude: 107.301867,
    latitude: 31.63258,
  },
  {
    id: 'ourzj1',
    name: '我方战斗机编队-001号',
    type: 'our',
    img: zhandouji,
    longitude: 104.04,
    latitude: 30.39,
    paths: [
      { lon: 104.04, lat: 30.39, height: 0 },
      { lon: 106.137066, lat: 31.366101, height: 5000 },
      { lon: 107.301867, lat: 31.63258, height: 10000 },
      { lon: 107.96, lat: 34.27, height: 10000 },
      { lon: 111.67, lat: 32.38, height: 5000 },
      { lon: 104.04, lat: 30.39, height: 0 },
    ],
  },
  {
    id: 'ourzj2',
    name: '我方战斗机编队-002号',
    type: 'our',
    img: zhandouji,
    longitude: 104.630825,
    latitude: 28.760189,
  },
  { id: 'ourzj3', name: '我方战斗机编队-003号', type: 'our', img: zhandouji, longitude: 103.02, latitude: 29.39 },
  { id: 'ourzj4', name: '我方战斗机编队-004号', type: 'our', img: zhandouji, longitude: 105.01, latitude: 30.39 },
  { id: 'ourtk1', name: '我方坦克编队-01号', type: 'our', img: tanke, longitude: 107.96, latitude: 34.27 },
  { id: 'ourtk2', name: '我方坦克编队-02号', type: 'our', img: tanke, longitude: 107.023323, latitude: 33.06748 },
  { id: 'ourtk3', name: '我方坦克编队-03号', type: 'our', img: tanke, longitude: 109.4828549, latitude: 36.5853932 },
  { id: 'ourtk4', name: '我方坦克编队-04号', type: 'our', img: tanke, longitude: 110.029022, latitude: 34.684714 },
]
// 敌方
const enemyPoints: PointData[] = [
  {
    id: 'enemyzj1',
    name: '敌方战斗机编队-001号',
    type: 'enemy',
    img: zhandouji,
    longitude: 113.156,
    latitude: 27.7852,
  },
  { id: 'enemyzj2', name: '敌方战斗机编队-002号', type: 'enemy', img: zhandouji, longitude: 113.1, latitude: 29.4 },
  {
    id: 'enemyzj3',
    name: '敌方战斗机编队-003号',
    type: 'enemy',
    img: zhandouji,
    longitude: 111.6,
    latitude: 26.5,
    paths: [
      { lon: 111.6, lat: 26.5, height: 0 },
      { lon: 111.29, lat: 30.7, height: 5000 },
      { lon: 114.305, lat: 30.592, height: 10000 },
      { lon: 106.55, lat: 29.56, height: 10000 },
      { lon: 110.47, lat: 29.12, height: 5000 },
      { lon: 111.6, lat: 26.5, height: 0 },
    ],
  },
  {
    id: 'enemyzj4',
    name: '敌方战斗机编队-004号',
    type: 'enemy',
    img: zhandouji,
    longitude: 110.33,
    latitude: 27.07,
  },
  { id: 'enemyldz', name: '敌方雷达站', type: 'enemy', img: leidazhan, longitude: 111.29, latitude: 30.7 },
  { id: 'enemytk1', name: '敌方坦克编队-01号', type: 'enemy', img: tanke, longitude: 112.701329, latitude: 32.038241 },
  { id: 'enemytk2', name: '敌方坦克编队-02号', type: 'enemy', img: tanke, longitude: 111.67, latitude: 32.38 },
  { id: 'enemytk3', name: '敌方坦克编队-03号', type: 'enemy', img: tanke, longitude: 113.54, latitude: 30.56 },
  { id: 'enemytk4', name: '敌方坦克编队-04号', type: 'enemy', img: tanke, longitude: 115.02, latitude: 31.18 },
  {
    id: 'enemybiandianzhan',
    name: '敌方变电站',
    type: 'enemy',
    img: biandianzhan,
    longitude: 112.750618,
    latitude: 26.433918,
  },
  {
    id: 'enemyyjj',
    name: '敌方预警机',
    type: 'enemy',
    img: yujingji,
    longitude: 110.41132,
    latitude: 29.263164,
    height: 30000,
  },
]
//未知
const unkownPoints: PointData[] = [
  {
    id: 'weizhi1',
    name: '未知单位',
    type: 'unkown',
    img: weizhi,
    longitude: 108.117332,
    latitude: 29.882599,
  },
  {
    id: 'weizhi2',
    name: '未知单位',
    type: 'unkown',
    img: weizhi,
    longitude: 101.979514,
    latitude: 27.259411,
  },
  {
    id: 'weizhi3',
    name: '未知单位',
    type: 'unkown',
    img: weizhi,
    longitude: 111.635636,
    latitude: 28.857956,
  },
]
// 加载节点
const loadPoints = async () => {
  ourPoints.forEach((p) => {
    addPoint(p)
  })
  enemyPoints.forEach((p) => {
    addPoint(p)
  })
  unkownPoints.forEach((p) => {
    addPoint(p)
  })
}
const battleFieldPoints = ref<Cesium.Entity[]>([])
/** 地球上添加图标（蓝色主色调+浅蓝圆背景） */
const addPoint = async (pointData: PointData) => {
  const billboard = await createBillboard(pointData)
  // 添加实体
  const point = viewer.entities.add({
    // id: pointData.id,
    name: pointData.name,
    position: Cesium.Cartesian3.fromDegrees(pointData.longitude, pointData.latitude, pointData.height ?? 0),
    billboard: {
      image: billboard,
      // width: size,
      // height: size,
      eyeOffset: new Cesium.Cartesian3(0.0, 100.0, 0.0),
      pixelOffset: new Cesium.Cartesian2(0, 0),
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
      heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    },
    properties: pointData, //将点的信息添加到属性中
  })
  battleFieldPoints.value.push(point)
}

// 轨迹时间参数
let start = Cesium.JulianDate.now()
let stop = Cesium.JulianDate.addSeconds(start, 5 * 60, new Cesium.JulianDate())

//定义element 时间轴
const sliderValue = ref(0)
const isPlaying = ref(false)
const playbackRate = ref(30)
const currentTimeDisplay = ref('')
// 播放/暂停控制
function togglePlay() {
  viewer.clock.shouldAnimate = !viewer.clock.shouldAnimate
  isPlaying.value = viewer.clock.shouldAnimate
}
// 5. 时间轴和播放控制逻辑
watch(playbackRate, (newRate) => {
  viewer.clock.multiplier = newRate
})
// 格式化时间显示
function formatTime(julianDate: Cesium.JulianDate): string {
  const date = Cesium.JulianDate.toDate(julianDate)
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}
// Slider工具提示格式化
function formatTimeTooltip(value: number): string {
  const seconds = (value / 100) * Cesium.JulianDate.secondsDifference(stop, start)
  const time = Cesium.JulianDate.addSeconds(start, seconds, new Cesium.JulianDate())
  return formatTime(time)
}

// Slider值变化处理
function handleSliderChange(value: number) {
  const seconds = (value / 100) * Cesium.JulianDate.secondsDifference(stop, start)
  viewer.clock.currentTime = Cesium.JulianDate.addSeconds(start, seconds, new Cesium.JulianDate())
  viewer.clock.shouldAnimate = false
  isPlaying.value = false
}

// Slider拖动处理
function handleSliderInput(value: number) {
  const seconds = (value / 100) * Cesium.JulianDate.secondsDifference(stop, start)
  viewer.clock.currentTime = Cesium.JulianDate.addSeconds(start, seconds, new Cesium.JulianDate())
  viewer.clock.shouldAnimate = false
  isPlaying.value = false
}

/**
 * 创建单位
 * @param type 'our' 我方 'enemy' 敌方
 * @param id 唯一标识
 * @param name 名称
 * @param longitude 经度
 * @param latitude 纬度
 * @param pointData  单位数据
 * @param addEntity 是否添加实体
 */
function createBillboard(pointData: PointData): Promise<string> {
  // 生成一个圆形带白色边框的画布图标并把点位图片绘制在中央，最终返回 DataURL
  const size = 40 // 画布宽高（像素）
  const iconSize = 32 // 内部图标实际绘制大小
  const canvas = document.createElement('canvas') // 创建 canvas 元素
  canvas.width = size // 设置 canvas 宽度
  canvas.height = size // 设置 canvas 高度
  const ctx = canvas.getContext('2d')! // 获取 2D 绘图上下文
  // 开始绘制外圆背景
  ctx.beginPath()
  // 绘制圆（在画布中心，半径留 2px 的内边距用于描边）
  ctx.arc(size / 2, size / 2, size / 2 - 2, 0, 2 * Math.PI)
  // 根据点的类型选择填充色（我方蓝色、敌方红色、默认灰色）
  ctx.fillStyle = pointData.type === 'our' ? '#409EFF' : pointData.type === 'enemy' ? '#F08080' : '#696969'
  ctx.fill()
  // 配置白色边框用于突出图标
  ctx.lineWidth = 3
  ctx.strokeStyle = '#fff'
  ctx.stroke()

  // 返回一个 Promise，用于在图片加载完成后将其绘制到 canvas 并返回 DataURL
  return new Promise<string>((resolve) => {
    // 创建图片对象并设置跨域，以便 canvas.toDataURL 不受跨域限制
    const iconImg = new window.Image()
    iconImg.crossOrigin = 'anonymous'
    // 图片加载完成后绘制到 canvas 中心
    iconImg.onload = function () {
      // 在画布中心位置绘制图片
      ctx.drawImage(iconImg, (size - iconSize) / 2, (size - iconSize) / 2, iconSize, iconSize)
      // 导出为 DataURL 字符串并 resolve
      resolve(canvas.toDataURL())
    }
    // 设置图片来源，开始加载
    iconImg.src = pointData.img
  })
}

async function loadPolygon() {
  // 我方战斗机编队
  const positions = Cesium.Cartesian3.fromDegreesArray([
    104.04,
    30.39, // 第一个点
    105.01,
    30.39, // 第四个点
    104.630825,
    28.760189, // 第二个点
    103.02,
    29.39, // 第三个点
  ])
  // 创建多边形
  // const polygonEntity =
  viewer.entities.add({
    polygon: {
      hierarchy: positions,
      material: Cesium.Color.BLUE.withAlpha(0.5), // 设置多边形颜色和透明度
      outline: true, // 是否显示边框
      outlineColor: Cesium.Color.BLACK, // 边框颜色
    },
  })
}

async function loadPolyline() {
  // 多一个点才能闭合
  const positions = Cesium.Cartesian3.fromDegreesArray([
    113.1,
    29.4, // 第2个点
    113.156,
    27.7852, // 第1个点
    111.6,
    26.5, // 第3个点
    110.33,
    27.07, // 第4个点
    113.1,
    29.4, // 第2个点
  ])
  // 创建线
  // const polylineEntity =
  viewer.entities.add({
    polyline: {
      positions: positions,
      width: 1, // 线宽
      material: Cesium.Color.RED, // 线颜色
    },
  })
}
/**
 * 加载作战半径椭球
 */
async function loadHemisphere() {
  viewer.entities.add({
    name: '我方战斗机作战半径',
    position: Cesium.Cartesian3.fromDegrees(104.04, 30.39, 0.0),
    ellipsoid: {
      radii: new Cesium.Cartesian3(500000.0, 500000.0, 300000.0),
      // innerRadii: new Cesium.Cartesian3(190000.0, 190000.0, 140000.0),
      maximumCone: Cesium.Math.PI_OVER_TWO,
      material: Cesium.Color.DODGERBLUE.withAlpha(0.3),
      // outline: true,
      // outlineColor: Cesium.Color.DODGERBLUE,
    },
  })
  viewer.entities.add({
    name: '敌方战斗机作战半径',
    position: Cesium.Cartesian3.fromDegrees(113.0, 28.21, 0.0),
    ellipsoid: {
      radii: new Cesium.Cartesian3(500000.0, 500000.0, 300000.0),
      // innerRadii: new Cesium.Cartesian3(190000.0, 190000.0, 140000.0),
      maximumCone: Cesium.Math.PI_OVER_TWO,
      material: Cesium.Color.FIREBRICK.withAlpha(0.3),
      // outline: true,
      // outlineColor: Cesium.Color.DODGERBLUE,
    },
  })
}
/**
 * 加载静态卫星
 */
async function loadSatellite() {
  // 卫星的初始位置和速度
  const satellitePosition = Cesium.Cartesian3.fromDegrees(108.95, 34.27, 450000) // 经度、纬度、高度（单位：米）
  const satelliteVelocity = new Cesium.Cartesian3(100, 100, 0) // 卫星的速度向量（单位：米/秒）

  // 地表目标坐标
  const targetLongitude = 108.95
  const targetLatitude = 34.27
  const targetPosition = Cesium.Cartesian3.fromDegrees(targetLongitude, targetLatitude)
  const weixingPoint: PointData = {
    id: 'weixing',
    name: '卫星-01',
    img: weixing,
    type: 'our',
    longitude: 108.95,
    latitude: 34.27,
  }
  const weixingimg = await createBillboard(weixingPoint)
  // 添加卫星实体
  const satelliteEntity = viewer.entities.add({
    position: new Cesium.CallbackPositionProperty((time, result) => {
      const timeDifference = Cesium.JulianDate.secondsDifference(time!, viewer.clock.startTime)
      const newPosition = Cesium.Cartesian3.add(
        satellitePosition,
        Cesium.Cartesian3.multiplyByScalar(satelliteVelocity, timeDifference, new Cesium.Cartesian3()),
        result!
      )
      return newPosition
    }, true),
    // point: {
    //   pixelSize: 10,
    //   color: Cesium.Color.BLUE,
    // },
    billboard: {
      image: weixingimg,
      scale: 1, // 图标缩放比例
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM, // 图标垂直对齐方式
      eyeOffset: new Cesium.Cartesian3(0, 0, -5000), // 图标偏移量，避免遮挡
      // heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    },
    label: {
      text: '卫星',
      font: '14pt monospace',
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      outlineWidth: 2,
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
      pixelOffset: new Cesium.Cartesian2(45, -15),
    },
  })
  const randarPoint: PointData = {
    id: 'ourleidazhan',
    name: '我方雷达站',
    img: leidazhan,
    type: 'our',
    longitude: targetLongitude,
    latitude: targetLatitude,
  }
  const randarImg = await createBillboard(randarPoint)
  // 添加地表目标实体
  viewer.entities.add({
    position: targetPosition,
    // point: {
    //   pixelSize: 10,
    //   color: Cesium.Color.RED,
    // },
    name: '雷达站',
    billboard: {
      image: randarImg,
      scale: 1, // 图标缩放比例
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM, // 图标垂直对齐方式
      eyeOffset: new Cesium.Cartesian3(0, 0, -5000), // 图标偏移量，避免遮挡
      heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    },
    label: {
      text: '雷达站',
      font: '14pt monospace',
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      outlineWidth: 2,
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
      pixelOffset: new Cesium.Cartesian2(0, 30),
    },
  })

  // 添加无线信号线
  viewer.entities.add({
    polyline: {
      positions: new Cesium.CallbackProperty((time, result) => {
        const satellitePos = satelliteEntity.position?.getValue(time, result)
        return [satellitePos, targetPosition]
      }, false),
      material: new Cesium.PolylineGlowMaterialProperty({
        color: Cesium.Color.YELLOW,
        glowPower: 0.5,
        taperPower: 0.5,
      }),
      width: 2,
    },
  })

  viewer.camera.flyHome(0)
}

/**
 * 加载攻击箭头
 */
async function loadAttackArrow() {
  // 起点、终点、控制点（用于弯曲）
  const start = Cesium.Cartesian3.fromDegrees(-122.4, 37.8)
  const mid = Cesium.Cartesian3.fromDegrees(-122.35, 37.75) // 弯曲控制点
  const end = Cesium.Cartesian3.fromDegrees(-122.3, 37.7)

  // 时间轴
  const startTime = viewer.clock.currentTime
  const duration = 5
  const endTime = Cesium.JulianDate.addSeconds(startTime, duration, new Cesium.JulianDate())
  viewer.clock.stopTime = endTime
  viewer.clock.clockRange = Cesium.ClockRange.LOOP_STOP

  // 插值路径
  const positions: Cesium.Cartesian3[] = []
  const steps = 50
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const p1 = Cesium.Cartesian3.lerp(start, mid, t, new Cesium.Cartesian3())
    const p2 = Cesium.Cartesian3.lerp(mid, end, t, new Cesium.Cartesian3())
    positions.push(Cesium.Cartesian3.lerp(p1, p2, t, new Cesium.Cartesian3()))
  }

  // 动态 corridor
  const corridor = viewer.entities.add({
    corridor: {
      positions: new Cesium.CallbackProperty(function (time) {
        const t = Cesium.JulianDate.secondsDifference(time!, startTime) / duration
        const clampedT = Math.max(0, Math.min(1, t))
        const count = Math.floor(clampedT * positions.length)
        return positions.slice(0, count + 1)
      }, false),
      width: 30,
      material: Cesium.Color.RED.withAlpha(0.8),
      cornerType: Cesium.CornerType.MITERED,
    },
  })

  // 箭头头部（实体）
  const arrowHead = viewer.entities.add({
    polygon: {
      hierarchy: new Cesium.CallbackProperty(function (time) {
        const t = Cesium.JulianDate.secondsDifference(time!, startTime) / duration
        if (t < 0.95) return new Cesium.PolygonHierarchy([]) // 等路径快画完再出现箭头
        const dir = Cesium.Cartesian3.subtract(end, mid, new Cesium.Cartesian3())
        Cesium.Cartesian3.normalize(dir, dir)
        const left = Cesium.Cartesian3.add(
          end,
          Cesium.Cartesian3.multiplyByScalar(
            Cesium.Cartesian3.cross(dir, Cesium.Cartesian3.UNIT_Z, new Cesium.Cartesian3()),
            -20,
            new Cesium.Cartesian3()
          ),
          new Cesium.Cartesian3()
        )
        const right = Cesium.Cartesian3.add(
          end,
          Cesium.Cartesian3.multiplyByScalar(
            Cesium.Cartesian3.cross(dir, Cesium.Cartesian3.UNIT_Z, new Cesium.Cartesian3()),
            20,
            new Cesium.Cartesian3()
          ),
          new Cesium.Cartesian3()
        )
        const tip = Cesium.Cartesian3.add(
          end,
          Cesium.Cartesian3.multiplyByScalar(dir, 40, new Cesium.Cartesian3()),
          new Cesium.Cartesian3()
        )
        return new Cesium.PolygonHierarchy([left, right, tip])
      }, false),
      material: Cesium.Color.RED,
    },
  })

  viewer.zoomTo(corridor)
}
// 组件卸载清理：移除时钟监听和销毁 viewer，防止内存泄漏
onBeforeUnmount(() => {
  try {
    if (
      typeof clock !== 'undefined' &&
      clock &&
      (clock as any).onTick &&
      typeof clockTickCallback !== 'undefined' &&
      clockTickCallback
    ) {
      ;(clock as any).onTick.removeEventListener(clockTickCallback)
      clockTickCallback = null
    }
  } catch (e) {
    console.debug('[onBeforeUnmount] remove clock listener failed', e)
  }
  try {
    if (typeof viewer !== 'undefined' && viewer) {
      viewer.destroy()
    }
  } catch (e) {
    console.debug('[onBeforeUnmount] destroy viewer failed', e)
  }
})
</script>

<style scoped lang="scss">
.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  gap: 10px;
  height: 30px;
  background: #000000;

  .nav-bar_left {
    display: flex;
    align-items: center;
    gap: 10px;

    .search-box {
      display: flex;
    }
  }

  .nav-bar_right {
    .upload-path {
      cursor: pointer;
      display: flex;
      align-items: center;
    }
  }

  .toolbar-icon {
    cursor: pointer;
    padding: 5px;
    background: #474343;
  }
}

.earthBox {
  height: calc(100vh - 80px - 50px);
  width: 100%;
  position: relative;

  .credit {
    display: none;
  }

  .cesium-container {
    position: relative;
    width: 100%;
    height: 100%;
    padding: 0;
    margin: 0;
    overflow: hidden;
    /* 自定义时间轴样式 */
    .timeline-container {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      width: 640px; /* 增加宽度给两侧留空间 */
      height: 60px;
      background: #222;
      border-radius: 4px;
      cursor: pointer;
      user-select: none;
      padding: 0 20px; /* 增加内边距 */
      z-index: 1;
      .time-labels {
        display: flex;
        justify-content: space-between;
        align-items: start;
        font-size: 14px;
        color: #fff;
        .time-start,
        .time-end {
          color: gray;
        }
        .time-now {
          color: yellow;
          font-weight: bold;
        }
      }
    }

    /* 控制工具栏样式 */
    .toolbar {
      position: absolute;
      height: 60px;
      bottom: 20px;
      right: 60px;
      background: rgba(0, 0, 0, 0.7);
      color: #fff;
      z-index: 1;
      padding: 0 10px;
      border-radius: 4px;
      font-family: sans-serif;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .view-bar {
      position: absolute;
      top: 10px;
      right: 10px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      z-index: 1;

      .toolbar-icon {
        cursor: pointer;
        padding: 5px;
        background: #474343;
      }
    }

    .detail-box {
      position: absolute;
      top: 10px;
      right: 50px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      z-index: 1;
      width: 550px;
      padding: 10px;
      background: rgba(0, 0, 0, 0.5);

      .detail-box__title {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .model-box {
        height: 220px;
        width: 550px;
        display: flex;

        .model-describe {
          min-width: 50%;
          padding: 5px;
          display: flex;
          flex-direction: column;
          align-items: start;
        }
      }

      .el-scrollbar__unit {
        height: calc(100vh - 80px - 50px - 70px);
      }
    }
  }
  .model-detail {
    width: 1080px;
    height: 650px;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 1;
    background: #000;
    display: flex;
    flex-direction: column;
    .detail-box__title {
      padding: 5px;
      position: relative;
      .close-icon {
        position: absolute;
        cursor: pointer;
        right: 10px;
        top: 10px;
      }
    }
    .detail-box__content {
      flex: 1;
    }
  }
  .data-box {
    position: absolute;
    top: 10px;
    left: 10px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    z-index: 1;
    width: 300px;
    padding: 10px;
    background: rgba(0, 0, 0, 0.5);

    .detail-box__title {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .el-scrollbar__data {
      height: calc(100vh - 80px - 50px - 70px);
    }
  }

  .datafilter-box {
    position: absolute;
    top: 10px;
    left: 10px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    z-index: 1;
    width: 300px;
    padding: 10px;
    background: rgba(0, 0, 0, 0.5);

    .detail-box__title {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .el-scrollbar__data {
      height: calc(100vh - 80px - 50px - 70px);

      .red-point {
        position: relative;

        &::before {
          content: '';
          display: inline-block;
          width: 12px;
          /* 对边距离 */
          height: 12px;
          background: #f56c6c;
          margin-right: 8px;
          vertical-align: middle;
          border-radius: 50%;
          margin-bottom: 3px;
        }
      }

      .blue-point {
        position: relative;

        &::before {
          content: '';
          display: inline-block;
          width: 12px;
          /* 对边距离 */
          height: 12px;
          background: #409eff;
          margin-right: 8px;
          vertical-align: middle;
          border-radius: 50%;
          margin-bottom: 3px;
        }
      }

      .yellow-point {
        position: relative;

        &::before {
          content: '';
          display: inline-block;
          width: 12px;
          /* 对边距离 */
          height: 12px;
          background: #ff9900;
          margin-right: 8px;
          vertical-align: middle;
          border-radius: 50%;
          margin-bottom: 3px;
        }
      }

      .green-point {
        position: relative;

        &::before {
          content: '';
          display: inline-block;
          width: 12px;
          /* 对边距离 */
          height: 12px;
          background: #4caf50;
          margin-right: 8px;
          vertical-align: middle;
          border-radius: 50%;
          margin-bottom: 3px;
        }
      }

      .gray-point {
        position: relative;

        &::before {
          content: '';
          display: inline-block;
          width: 12px;
          /* 对边距离 */
          height: 12px;
          background: #dedede;
          margin-right: 8px;
          vertical-align: middle;
          border-radius: 50%;
          margin-bottom: 3px;
        }
      }

      .purple-hexagon {
        position: relative;

        &::before {
          content: '';
          display: inline-block;
          width: 12px;
          /* 对边距离 */
          height: 12px;
          background: #800080;
          margin-right: 8px;
          vertical-align: middle;
          margin-bottom: 3px;
          /* 下面 3 行把正方形切成六边形 */
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
        }
      }

      .yellow-triangle {
        position: relative;

        &::before {
          content: '';
          display: inline-block;
          width: 0;
          height: 0;
          border-style: solid;
          border-width: 0 6px 10px 6px;
          /* 等边三角形 */
          border-color: transparent transparent #ff9800 transparent;
          margin-right: 8px;
          margin-bottom: 3px;
          vertical-align: middle;
        }
      }

      .skyblue-diamond {
        position: relative;

        &::before {
          content: '';
          display: inline-block;
          width: 10px;
          height: 10px;
          background: #87ceeb;
          margin-right: 8px;
          vertical-align: middle;
          transform: rotate(45deg);
          margin-bottom: 3px;
          /* 正方形转 45° 就是菱形 */
        }
      }
    }
  }

  .taishi-box {
    position: absolute;
    top: 10px;
    left: 10px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    z-index: 1;
    width: 300px;
    padding: 10px;
    background: rgba(0, 0, 0, 0.5);

    .detail-box__title {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .el-scrollbar__data {
      height: calc(100vh - 80px - 50px - 70px);

      .taishi-rate {
        display: flex;
        justify-content: space-between;
        color: #dedede;
      }

      .tarin-box {
        display: flex;
        justify-content: space-between;

        .train-box__item {
          display: flex;
          flex-direction: column;
          justify-items: center;

          .value {
            font-size: 32px;
            font-family: 'Liberation Mono';
          }

          &:nth-child(1) > .value {
            color: #409eff;
          }

          &:nth-child(2) > .value {
            color: #ff9900;
          }

          &:nth-child(3) > .value {
            color: #f56c6c;
          }

          .title {
            color: #dedede;
          }
        }
      }

      .grid-source {
        display: grid;
        grid-template-columns: 30% 70%;

        .grid-source__left {
          display: flex;
          flex-direction: column;
          align-items: start;
          justify-content: center;

          & > div:last-child {
            font-size: 32px;
            font-family: 'Liberation Mono';
            color: #67c23a;
          }
        }

        .grid-source__right {
          .grid-source__right_top {
            display: flex;
            justify-content: end;
          }

          .grid-source__right_bottom {
            display: grid;
            grid-template-columns: 60% 40%;

            .reason-box {
              span:nth-child(1) {
                color: #f56c6c;
              }

              span:nth-child(2) {
                color: #ff9900;
              }

              span:nth-child(3) {
                color: #409eff;
              }
            }
          }
        }
      }

      .message-top {
        display: flex;
        justify-content: space-between;
        padding-bottom: 10px;

        span:nth-child(2) {
          color: #67c23a;
          position: relative;

          &::before {
            content: '';
            position: absolute;
            left: -50%;
            top: 50%;
            transform: translateY(-50%);
            width: 8px;
            height: 8px;
            background-color: #4caf50;
            border-radius: 50%;
            box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.3);
            transition: all 0.3s ease;
          }
        }
      }

      .message-bottom__grid {
        display: grid;
        grid-template-columns: 40% 60%;

        .core-use {
          display: flex;
          flex-direction: column;
          align-items: start;
          justify-content: center;

          & > span:last-child {
            font-size: 32px;
            font-family: 'Liberation Mono';
            color: #67c23a;
          }
        }

        .message-bottom_speed__grid {
          display: grid;
          grid-template-columns: 50% 50%;

          .ava-speed {
            font-size: 12px;
            display: flex;
            flex-direction: column;
            justify-content: center;

            & > span:last-child {
              color: #67c23a;
            }
          }
        }
      }

      .news-box {
        display: flex;
        flex-direction: column;
        padding: 10px;
        margin: 10px 0;
        background: rgba(206, 206, 206, 0.2);
        border-radius: 5px;

        .top {
          display: flex;
          align-items: center;

          .img-box {
            width: 30%;
            height: 80px;
          }

          .info-box {
            width: 70%;
            padding-left: 10px;

            .content-box {
              font-size: 12px;
              text-align: left;
            }

            .time-box {
              display: flex;
              flex-direction: column;
              font-size: 12px;
              text-align: left;
            }
          }
        }

        .bottom {
          .tag-box {
            display: flex;
            gap: 5px;
            flex-wrap: wrap;
          }
        }
      }
    }
  }

  .upload-box {
    position: absolute;
    top: 10px;
    right: 50px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    z-index: 1;
    width: 300px;
    padding: 10px;
    background: rgba(0, 0, 0, 0.5);
  }
}
</style>
