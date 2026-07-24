<template>
  <div class="container">
    <div class="left">
      <div class="left-1">
        <div class="left-1-1">
          <div>
            <span>{{ equipment?.name.substring(0, 10) }}</span>
            <img :src="getFlagByCountry(equipment?.manufacture || '')" alt="" style="width: 20px; height: 20px" />
          </div>
          <el-tooltip effect="dark" :content="equipment?.introduction" placement="top">
            <div class="introduction-box">
              {{
                equipment && equipment.introduction.length > 80
                  ? equipment.introduction.substring(0, 80) + '...'
                  : equipment?.introduction
              }}
            </div>
          </el-tooltip>
        </div>
        <div>
          <img :src="getImg(equipment?.image || '')" style="width: 150px; height: 100px" />
        </div>
        <div>
          <div class="desc-item">
            <span>生产时间</span> <span>{{ equipment?.fixTime }}</span>
          </div>
          <div class="desc-item">
            <span>造价</span> <span>{{ equipment?.price }}</span>
          </div>
        </div>
        <div>
          <div class="desc-item">
            <span>研制单位</span> <span>{{ equipment?.rdDep }}</span>
          </div>
          <div class="desc-item">
            <span>研制国家</span> <span>{{ equipment?.manufacture }}</span>
          </div>
        </div>
      </div>
      <div class="left-2">
        <div class="left-2-1">
          <span>研制背景</span>
        </div>
        <div class="left-2-2">
          <div>
            {{ equipment?.background }}
          </div>
        </div>
      </div>
      <div class="left-3">
        <div class="left-3-item">
          <span>空重</span>
          <span>{{ equipment?.weight }}</span>
        </div>
        <div class="left-3-item">
          <span>最大飞行速度</span>
          <span>{{ equipment?.maxFlySpeed }}</span>
        </div>
        <div class="left-3-item">
          <span>实用升限</span>
          <span>{{ equipment?.ceiling }}</span>
        </div>
        <div class="left-3-item">
          <span>作战半径</span>
          <span>{{ equipment?.combatRadius }}</span>
        </div>
      </div>
      <div class="left-4">
        <div class="left-4-title">侦察与反侦察能力</div>
        <div class="left-4-1">
          <span>雷达反射截面积</span><span>{{ equipment?.reconnaissanceCapability.radarArea }}</span>
        </div>
        <div class="left-4-1">
          <span>红外信号抑制</span><span>{{ equipment?.reconnaissanceCapability.infraredSignal }}</span>
        </div>
        <div class="left-4-1">
          <span>配置雷达</span>
          <div style="display: flex; align-items: center; font-size: 12px">
            <span>{{ equipment?.reconnaissanceCapability.radarName }}</span>
            <span
              style="display: inline-block; width: 50px; height: 50px"
              v-if="equipment?.reconnaissanceCapability.radarImage"
            >
              <img
                :src="getImg(equipment?.reconnaissanceCapability.radarImage || '')"
                alt=""
                style="width: 100%; height: 100%"
              />
            </span>
          </div>
        </div>
        <div class="left-4-1">
          <span>配置传感器</span><span>{{ equipment?.reconnaissanceCapability.sensor }}</span>
        </div>
        <div class="left-4-1">
          <span>电子对抗</span><span>{{ equipment?.reconnaissanceCapability.ew }}</span>
        </div>
      </div>
      <div class="left-5">
        <div class="left-5-title">武器系统</div>
        <div class="left-5-item-top">
          <div>主要武器</div>
          <div class="left-5-item-title">空对空导弹</div>
          <div
            class="left-5-item"
            v-for="item in equipment?.weaponSystems.filter(
              (s) => s.weaponBigType === '主要武器' && s.weaponType === '空对空导弹'
            )"
          >
            <span>{{ item.weaponName }}</span> <span><img :src="daodan1" alt="" /></span>
          </div>

          <div class="left-5-item-title">空对地导弹</div>
          <div
            class="left-5-item"
            v-for="item in equipment?.weaponSystems.filter(
              (s) => s.weaponBigType === '主要武器' && s.weaponType === '空对地导弹'
            )"
          >
            <span>{{ item.weaponName }}</span>
            <span><img :src="item.image ? getImg(item.image) : daodan1" alt="" /></span>
          </div>
        </div>
        <div class="left-5-item-bottom">
          <div>辅助武器</div>
          <div
            class="left-5-item"
            v-for="item in equipment?.weaponSystems.filter((s) => s.weaponBigType === '辅助武器')"
          >
            <span>{{ item.weaponName }}</span>
            <span><img :src="item.image ? getImg(item.image) : daodan1" alt="" /></span>
          </div>
        </div>
      </div>
    </div>
    <div class="center">
      <div class="center-top">
        <div class="center-top-tabs">
          <span
            v-for="item in analysis"
            :key="item.id"
            @click="activeName = item.name"
            :class="{ 'tab-item': true, active: activeName === item.name }"
            >{{ item.name }}</span
          >
        </div>
        <div v-if="activeName === '编队作战分析'" class="tab-1">
          <div class="tab-1__type">
            <div class="tab-1__type__btns">
              <el-button
                :class="activeType === index ? 'active' : ''"
                size="small"
                effect="plain"
                @click="getBDInfos(airplane, index)"
                v-for="(airplane, index) in aircraftFormation"
                >{{ airplane }}</el-button
              >
            </div>
            <div class="tab-1__time">
              <div class="tab-1__timetitle">时间范围</div>
              <span>
                <el-select v-model="timeSpan" placeholder="请选择" size="small" style="width: 100px">
                  <el-option v-for="item in timeSpanOptions" :label="item.label" :value="item.value" /> </el-select
              ></span>
            </div>
          </div>

          <div class="tab-1__bd">
            <div class="tab-1__bd_tabs">
              <span
                v-for="bd in selectedFormation"
                :class="activeBD === bd.formationName ? 'active' : ''"
                @click="getBD(bd.formationName)"
                >{{ bd.formationName }}</span
              >
            </div>
          </div>
          <div class="tab-1_bd__content" v-if="activeBD === '隐身突防编队'">
            <div class="tab-1_bd__content__left">
              <div class="bd_title">编队队形</div>
              <div class="bt_content">
                <div class="bd_imgbox" v-for="item in formationDetail" @click="switchFormation(item.formation_detail)">
                  <div>{{ item.formation_status }}</div>
                  <PolygonIcon :points="item.points" :icon-src="feiji" :icon-size="20" :padding="30" />
                </div>
              </div>
            </div>
            <div class="tab-1_bd__content__center">
              <div class="bd_title">装备情况</div>
              <div class="bd-zb__item" v-for="(item, index) in selectedFormationDetail" :key="index">
                <div>
                  <span>类型：</span><span>{{ item.type }}</span>
                </div>
                <div>
                  <span>记录时间：</span><span>{{ item.timestamp_utc }}</span>
                </div>
                <div>
                  <span>经度：</span><span>{{ item.lon }}</span>
                </div>
                <div>
                  <span>纬度：</span><span>{{ item.lat }}</span>
                </div>
                <div>
                  <span>高度：</span><span>{{ item.altitude_ft }}</span>
                </div>
                <div>
                  <span>空速：</span><span>{{ item.tas_kt }}</span>
                </div>
                <div>
                  <span>航向：</span><span>{{ item.heading_deg }}</span>
                </div>
                <div>
                  <span>备注：</span><span>{{ item.note }}</span>
                </div>
              </div>
            </div>
            <!-- <div class="tab-1_bd__content__right">
              <div class="bd_title">作战过程</div>
              <div class="bd_zzgc" v-html="equipmentAnalysis?.formationCombats[0].combatProcess" />
            </div> -->
          </div>
        </div>
        <div v-if="activeName === '载荷作战分析'" class="tab-2">
          <div class="tab-2__type">
            <div class="tab-2__time">
              <div class="tab-2__timetitle">时间范围</div>
              <span>
                <el-select v-model="timeSpan" placeholder="请选择" size="small" style="width: 100px">
                  <el-option v-for="item in timeSpanOptions" :label="item.label" :value="item.value" /> </el-select
              ></span>
            </div>
          </div>

          <div class="tab-2__mod">
            <div class="tab-2__mod_tabs">
              <span
                v-for="(mod, index) in payloadModes"
                :key="index"
                :class="activeMod === mod ? 'active' : ''"
                @click="selectLoadCombat(mod)"
                >{{ mod }}</span
              >
            </div>
          </div>
          <div class="tab-2_mod__content">
            <div class="tab-2_mod__content__left">
              <div class="bd_title">适应型号</div>
              <div class="bd_title">{{ selectedPayloadCombat?.adaptModel }}</div>
              <div class="bd_title">载荷情况</div>
              <div class="mod-tabs-box">
                <div class="mod-tabs">
                  <span
                    v-for="(item, index) in selectedPayloadCombat?.payloadInfo"
                    :key="index"
                    :class="activeTask === item.taskName ? 'active' : ''"
                    @click="selectTask(item.taskName)"
                    >{{ item.taskName }}</span
                  >
                </div>
                <div class="mod-content">
                  <div v-for="(p, idx) in selectedTaskPayloads" :key="idx">
                    <div class="bd_title">{{ p.payloadName }} ×{{ p.payloadCount }}</div>
                    <div class="dd-box">
                      <img
                        v-for="i in p.payloadCount"
                        :src="p.payloadImage ? getImg(p.payloadImage) : daodan1"
                        :key="i"
                        alt=""
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="tab-2_mod__content__right">
              <div class="bd_title">作战特点</div>
              <div class="bd-zb__item" v-for="(item, idx) in selectedPayloadCombat?.combatFeature" :key="idx">
                <div>{{ item.featureName }}</div>
                <div>
                  {{ item.featureContent }}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div v-if="activeName === '机动特征分析'" class="tab-3">
          <div class="l-box">
            <div>基本机动情况</div>
            <div>
              <span>爬升率</span>
              <span>{{ equipmentAnalysis?.maneuverBase.climbRate }}</span>
            </div>
            <div>
              <span>低速转弯半径</span>
              <span>{{ equipmentAnalysis?.maneuverBase.lowTurnRadius }}</span>
            </div>
            <div>
              <span>高速转弯半径</span>
              <span>{{ equipmentAnalysis?.maneuverBase.highTurnRadius }}</span>
            </div>
            <div>
              <span>低速瞬时转弯角速度</span>
              <span>{{ equipmentAnalysis?.maneuverBase.lowTurnSpeed }}</span>
            </div>
            <div>
              <span>高速瞬时转弯角速度</span>
              <span>{{ equipmentAnalysis?.maneuverBase.highTurnSpeed }}</span>
            </div>
            <div>
              <span>最大正过载</span>
              <span>{{ equipmentAnalysis?.maneuverBase.maxPosLoad }}</span>
            </div>
            <div>
              <span>最大负过载</span>
              <span>{{ equipmentAnalysis?.maneuverBase.maxNegLoad }}</span>
            </div>
            <div>
              <span>低速到超音速加速度</span>
              <span>{{ equipmentAnalysis?.maneuverBase.lowToSuperTime }}</span>
            </div>
            <div>
              <span>超音速到低速减速时间</span>
              <span>{{ equipmentAnalysis?.maneuverBase.superToLowTime }}</span>
            </div>
            <div>
              设计特点<br /><br />
              {{ equipmentAnalysis?.designFeature }}
            </div>
          </div>
          <div class="r-box">
            <div>机动特征</div>
            <div>
              <p>{{ equipmentAnalysis?.maneuverFeature }}</p>
            </div>
          </div>
        </div>
        <div v-if="activeName === '技术特点分析'" class="tab-4">
          <div class="tab-1__type">
            <div class="tab-1__type__btns">
              <el-button
                :class="activeTechnicalFeaturesTab === '隐身设计特点' ? 'active' : ''"
                size="small"
                effect="plain"
                @click="switchActiveTechnicalFeaturesTab('隐身设计特点')"
                >隐身设计</el-button
              >
              <el-button
                :class="activeTechnicalFeaturesTab === '动力系统特点' ? 'active' : ''"
                size="small"
                effect="plain"
                @click="switchActiveTechnicalFeaturesTab('动力系统特点')"
                >动力系统</el-button
              >
              <el-button
                :class="activeTechnicalFeaturesTab === '航电系统特点' ? 'active' : ''"
                size="small"
                effect="plain"
                @click="switchActiveTechnicalFeaturesTab('航电系统特点')"
                >航电系统</el-button
              >
              <el-button
                :class="activeTechnicalFeaturesTab === '座舱设计特点' ? 'active' : ''"
                size="small"
                effect="plain"
                @click="switchActiveTechnicalFeaturesTab('座舱设计特点')"
                >座舱设计</el-button
              >
              <el-button
                :class="activeTechnicalFeaturesTab === '机身涂装特点' ? 'active' : ''"
                size="small"
                effect="plain"
                @click="switchActiveTechnicalFeaturesTab('机身涂装特点')"
                >机身涂装</el-button
              >
            </div>
            <div class="tab-1__time">
              <div class="tab-1__timetitle">时间范围</div>
              <span>
                <el-select v-model="timeSpan" placeholder="请选择" size="small" style="width: 100px">
                  <el-option v-for="item in timeSpanOptions" :label="item.label" :value="item.value" /> </el-select
              ></span>
            </div>
          </div>
          <div class="tab-4__content">
            <div class="l-box">
              <div class="l-box__title">{{ activeTechnicalFeaturesTab }}</div>
              <div v-for="(item, index) in selectedTechnicalFeatures?.features" :key="index">
                <div>{{ item?.title }}</div>
                <p>
                  {{ item?.content }}
                </p>
              </div>
            </div>
            <div class="r-box">
              <div class="r-box__title">设计结构图</div>
              <div class="img-box">
                <img
                  :src="selectedTechnicalFeatures?.structImage ? getImg(selectedTechnicalFeatures.structImage) : sjjgt"
                  alt=""
                />
              </div>
            </div>
          </div>
        </div>
        <div v-if="activeName === '衍生型号分析'" class="tab-5">
          <div class="tab-2__type">
            <div class="tab-2__time">
              <div class="tab-2__timetitle">时间范围</div>
              <span>
                <el-select v-model="timeSpan" placeholder="请选择" size="small" style="width: 100px">
                  <el-option v-for="item in timeSpanOptions" :label="item.label" :value="item.value" /> </el-select
              ></span>
            </div>
          </div>
          <div class="tab-5__content">
            <div class="l-box">
              <div class="title-box">型号列表</div>
              <div class="img-box">
                <div class="img-item" v-for="item in equipmentAnalysis?.derivativeModels" @click="aircraftModel = item">
                  <img :src="item.derivativeImage ? getImg(item.derivativeImage) : qbjc1" alt="" srcset="" />
                  <div>{{ item.derivativeName }}</div>
                </div>
              </div>
            </div>
            <div class="r-box">
              <div class="title-box">发展过程</div>
              <div class="content-box" v-html="aircraftModel?.derivativeProcess"></div>
            </div>
          </div>
        </div>
        <div v-if="activeName === '背景动态分析'" class="tab-6">
          <div class="tab-2__type">
            <div class="tab-2__time">
              <div class="tab-2__timetitle">时间范围</div>
              <span>
                <el-select v-model="timeSpan" placeholder="请选择" size="small" style="width: 100px">
                  <el-option v-for="item in timeSpanOptions" :label="item.label" :value="item.value" /> </el-select
              ></span>
            </div>
          </div>
          <div class="mod-tabs-box">
            <div class="mod-tabs">
              <span :class="activeZBFX === '坠机事故' ? 'active' : ''" @click="activeZBFX = '坠机事故'">坠机事故</span>
              <span :class="activeZBFX === '作战案例' ? 'active' : ''" @click="activeZBFX = '作战案例'">作战案例</span>
              <span :class="activeZBFX === '采购协议' ? 'active' : ''" @click="activeZBFX = '采购协议'">采购协议</span>
              <span :class="activeZBFX === '未来规划' ? 'active' : ''" @click="activeZBFX = '未来规划'">未来规划</span>
              <span :class="activeZBFX === '军事演习' ? 'active' : ''" @click="activeZBFX = '军事演习'">军事演习</span>
              <span :class="activeZBFX === '部署行动' ? 'active' : ''" @click="activeZBFX = '部署行动'">部署行动</span>
            </div>
          </div>
          <div class="tab-6_content" v-if="activeZBFX === '坠机事故'">
            <el-timeline style="width: 100%; padding: 10px">
              <el-timeline-item color="#2367a0" v-for="(timeline, index) in aircraftCrashTimeLines" :key="index">
                <div class="title">
                  {{ timeline.title }}
                </div>
                <div class="news-box">
                  <div class="img-box">
                    <img :src="timeline.img ? getImg(timeline.img) : zhuihui1" alt="" />
                  </div>
                  <div class="desc-box">
                    <div class="row-1">
                      <span>{{ timeline.subTitle }}</span>
                      <el-button plain size="small">查看画像</el-button>
                    </div>
                    <div class="row-2">
                      <div>
                        <span>关键词：</span>
                        <el-tag type="success" v-for="keyword in timeline.keywords">{{ keyword }}</el-tag>
                      </div>
                      <div>
                        <span>地区：</span>
                        <span>{{ timeline.area }}</span>
                      </div>
                      <div>
                        <span>时间：</span>
                        <span>{{ timeline.time }}</span>
                      </div>
                    </div>
                    <div class="row-3">
                      {{ timeline.content }}
                    </div>
                  </div>
                </div>
              </el-timeline-item>
            </el-timeline>
          </div>
        </div>
      </div>

      <div class="center-bottom">
        <div class="center-bottom_tabs">
          <span :class="activeSJ === '相关事件' ? 'active' : ''" @click="activeSJ = '相关事件'">相关事件</span>
          <span :class="activeSJ === '情报监测' ? 'active' : ''" @click="activeSJ = '情报监测'">情报监测</span>
          <span :class="activeSJ === '仿真情报' ? 'active' : ''" @click="activeSJ = '仿真情报'">仿真情报</span>
        </div>
        <div class="center-bottom_content" v-if="activeSJ === '相关事件'">
          <el-timeline style="width: 100%; padding: 10px">
            <el-timeline-item
              color="#2367a0"
              v-for="(timeline, index) in relativeIncidents?.relatedEvents"
              :key="index"
            >
              <div class="grid-box">
                <div class="grid-box_r">
                  <div>{{ timeline.title }}</div>
                  <div>{{ timeline.content }}</div>
                  <div>发布日期：{{ timeline.eventTime }}</div>
                </div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
        <div class="center-bottom_content" v-if="activeSJ === '情报监测'">
          <div class="qbjc-search">
            <span>情报类型</span>
            <span
              ><el-select v-model="qblx" placeholder="请选择" size="small" style="width: 100px">
                <el-option label="视频" value="1" />
                <el-option label="音频" value="2" />
                <el-option label="文字" value="3" /> </el-select
            ></span>
            <span>情报来源</span>
            <span
              ><el-select v-model="qbly" placeholder="请选择" size="small" style="width: 100px">
                <el-option label="装备拍摄" value="1" />
                <el-option label="信号截获" value="2" />
                <el-option label="时间范围" value="3" /> </el-select
            ></span>
            <span>时间范围</span>
            <span>
              <el-select v-model="timeSpan" placeholder="请选择" size="small" style="width: 100px">
                <el-option v-for="item in timeSpanOptions" :label="item.label" :value="item.value" /> </el-select
            ></span>
          </div>
          <div class="qbjc-content">
            <div class="qbjc-item" v-for="(item, index) in relativeIncidents?.monitorings" :key="index">
              <div class="qbjc-img">
                <img :src="item.img" alt="" />
              </div>
              <div class="qbjc-title">{{ item.title }}</div>
              <div class="qbjc-source">
                <span>情报来源</span> <span>{{ item.source }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="center-bottom_content" v-if="activeSJ === '仿真情报'">
          <div class="qbjc-search">
            <span>情报类型</span>
            <span
              ><el-select v-model="qblx" placeholder="请选择" size="small" style="width: 100px">
                <el-option label="视频" value="1" />
                <el-option label="音频" value="2" />
                <el-option label="文字" value="3" /> </el-select
            ></span>
            <span>情报来源</span>
            <span
              ><el-select v-model="qbly" placeholder="请选择" size="small" style="width: 100px">
                <el-option label="装备拍摄" value="1" />
                <el-option label="信号截获" value="2" />
                <el-option label="时间范围" value="3" /> </el-select
            ></span>
            <span>时间范围</span>
            <span>
              <el-select v-model="timeSpan" placeholder="请选择" size="small" style="width: 100px">
                <el-option v-for="item in timeSpanOptions" :label="item.label" :value="item.value" /> </el-select
            ></span>
          </div>
          <div class="fzqb-content">
            <div class="fzqb-item" v-for="(item, index) in relativeIncidents?.simulations" :key="index">
              <div class="fzqb-title">{{ item.title }}</div>
              <div class="fzqb-article">{{ item.content }}</div>
              <div class="fzqb-source">
                <span>来源：</span> <span>{{ item.source }}</span> <span>时间：</span> <span>{{ item.eventTime }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="right">
      <div class="right_tabs">
        <span :class="activeZB === '装备优势' ? 'active' : ''" @click="activeZB = '装备优势'">装备优势</span>
        <span :class="activeZB === '装备弱点' ? 'active' : ''" @click="activeZB = '装备弱点'">装备弱点</span>
      </div>
      <div class="right_tabs_content">
        <template v-if="activeZB === '装备优势'">
          <div class="right_tabs_content_item" v-for="(item, index) in cognitionAdvantage" :key="index">
            <span class="title">{{ item.title }}</span>
            <div class="item">
              <div class="item-title">{{ item.content }}</div>
              <div class="son">
                <div class="son-tag">优势特征</div>
                <div class="son-item" v-for="(keyFeature, idx) in item.keyFeatures" :key="idx">
                  {{ keyFeature.featureName }}：{{ keyFeature.featureContent }}
                </div>
              </div>
            </div>
          </div>
        </template>
        <template v-if="activeZB === '装备弱点'">
          <div class="right_tabs_content_item" v-for="(item, index) in cognitionWeakness" :key="index">
            <span class="title">{{ item.title }}</span>
            <div class="item">
              <div class="item-title">{{ item.content }}</div>
              <div class="son">
                <div class="son-tag">劣势特征</div>
                <div class="son-item" v-for="(keyFeature, idx) in item.keyFeatures" :key="idx">
                  {{ keyFeature.featureName }}：{{ keyFeature.featureContent }}
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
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
import daodan1 from '@/assets/img/profile/daodan1.png'
import qbjc1 from '@/assets/img/profile/qb1.png'
import sjjgt from '@/assets/img/profile/sjjgt.png'
import zhuihui1 from '@/assets/img/profile/zhuihui1.png'
import { useGraphApplyStore } from '@/store/modules/graph-apply'
import type { EquipmentAnalysis, EquipmentBase, RelatedIncidents } from '@/types/graph-apply'
import { getEquipmentAnalysis, getEquipmentBase, getRelatedIncidents } from '@/api/graph-app'
import feiji from '@/assets/icons/feiji.png'
import PolygonIcon, { type Point } from '@/components/svg/PolygonIcon.vue'
const store = useGraphApplyStore()
const analysis = ref([
  {
    id: '1',
    name: '编队作战分析',
  },
  {
    id: '2',
    name: '载荷作战分析',
  },

  {
    id: '3',
    name: '机动特征分析',
  },
  {
    id: '4',
    name: '技术特点分析',
  },
  {
    id: '5',
    name: '衍生型号分析',
  },
  {
    id: '6',
    name: '背景动态分析',
  },
])
/**
 * 根据图片URL获取完整的图片路径
 *
 * @param imgUrl 图片的相对路径
 * @returns 完整的图片路径
 */
const getImg = (imgUrl: string) => {
  return import.meta.env.VITE_PICTURE_URL + imgUrl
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
const activeName = ref('编队作战分析')
const activeType = ref(0)
const activeTechnicalFeaturesTab = ref('隐身设计特点')
const switchActiveTechnicalFeaturesTab = (tabName: string) => {
  switch (tabName) {
    case '隐身设计特点':
      selectedTechnicalFeatures.value = equipmentAnalysis.value?.featureHide
      break
    case '动力系统特点':
      selectedTechnicalFeatures.value = equipmentAnalysis.value?.featureImpetus
      break
    case '航电系统特点':
      selectedTechnicalFeatures.value = equipmentAnalysis.value?.featureAvionics
      break
    case '座舱设计特点':
      selectedTechnicalFeatures.value = equipmentAnalysis.value?.featureCabin
      break
    case '机身涂装特点':
      selectedTechnicalFeatures.value = equipmentAnalysis.value?.featurePaint
      break
  }
  activeTechnicalFeaturesTab.value = tabName
}
const activeBD = ref('隐身突防编队')
const payloadModes = ref<string[]>()
const activeMod = ref('')
const activeTask = ref('')
const selectedTaskPayloads = ref<[{ payloadName: string; payloadCount: string; payloadImage: string }]>()
// 选择任务
const selectTask = (taskName: string) => {
  activeTask.value = taskName
  selectedTaskPayloads.value = selectedPayloadCombat?.value?.payloadInfo.find((s) => s.taskName === taskName)?.payloads
}
const activeSJ = ref('相关事件')
const activeZB = ref('装备优势')
const activeZBFX = ref('坠机事故')

const aircraftCrashTimeLines = ref<EquipmentAnalysis['dynamicAccident']>()
const qblx = ref('1')
const qbly = ref('1')
const timeSpan = ref('30')
const timeSpanOptions = ref([
  {
    label: '近30天',
    value: '30',
  },
  {
    label: '近90天',
    value: '90',
  },
  {
    label: '近半年',
    value: '180',
  },
  {
    label: '近一年',
    value: '365',
  },
])

// 衍生型号分析（选中型号）
const aircraftModel = ref<EquipmentAnalysis['derivativeModels'][number]>()
onMounted(() => {
  loadEquipmentBase()
  loadEquipmentAnalysis()
  loadRelatedIncidents()
})

const equipment = ref<EquipmentBase>()
async function loadEquipmentBase() {
  const res = await getEquipmentBase(store.equipment)
  console.log(res)
  if (res.code === 200) {
    equipment.value = res.data[0]
    console.log(equipment.value)
  }
}
const equipmentAnalysis = ref<EquipmentAnalysis>()
// 编队飞机类型
const aircraftFormation = ref([''])
// 编队类型
const selectedFormation = ref<EquipmentAnalysis['formationCombats']>([])

// 编队队形信息点位
interface FormatDetail {
  altitude_ft: number
  heading_deg: string
  id: string
  lat: number
  lon: number
  note: string
  rel_x_m: number
  rel_y_m: number
  tas_kt: number
  timestamp_utc: string
  type: string
}
//选中的编队详情
const selectedFormationDetail = ref<FormatDetail[]>()
const switchFormation = (detail: FormatDetail[]) => {
  selectedFormationDetail.value = detail
}
// 编队队形信息
const formationDetail = ref<{ formation_status: string; formation_detail: FormatDetail[]; points: Point[] }[]>([])
// 装备优势
const cognitionAdvantage = ref<EquipmentAnalysis['cognitionAdvantage']>()
// 装备弱点
const cognitionWeakness = ref<EquipmentAnalysis['cognitionWeakness']>()
// 选中的技术特点（技术特点分析）
const selectedTechnicalFeatures = ref<EquipmentAnalysis['featureHide']>()
//载荷作战分析
const payloadCombats = ref<EquipmentAnalysis['payloadCombats']>()
//选中的载荷模式
const selectedPayloadCombat = ref<EquipmentAnalysis['payloadCombats'][number]>()
// 选择载荷模式
const selectLoadCombat = (mod: string) => {
  activeMod.value = mod
  selectedPayloadCombat.value = payloadCombats.value?.find((s) => s.moduleName === mod)
}

// 装备分析数据加载
async function loadEquipmentAnalysis() {
  const res = await getEquipmentAnalysis({ equipmentName: store.equipment.name })
  if (res.code === 200) {
    equipmentAnalysis.value = res.data[0]
    aircraftFormation.value = equipmentAnalysis.value?.formationCombats?.map((s) => s.moduleName)
    if (aircraftFormation.value && aircraftFormation.value.length) {
      // 默认获取第1个飞机的编队
      selectedFormation.value = equipmentAnalysis.value?.formationCombats.filter(
        (s) => s.moduleName === aircraftFormation.value[0]
      )
      // 默认获取第一个编队的编队信息
      if (selectedFormation.value && selectedFormation.value.length) {
        const formationJson = selectedFormation.value?.find(
          (s) => s.formationName === selectedFormation.value[0].formationName
        )?.formationPattern
        if (formationJson) {
          formationDetail.value = JSON.parse(formationJson)
          if (formationDetail.value && formationDetail.value.length) {
            selectedFormationDetail.value = formationDetail.value[0].formation_detail
          }
          console.log(formationDetail.value)
        }
      }
    }
    //装备优势&装备弱点
    cognitionAdvantage.value = equipmentAnalysis.value?.cognitionAdvantage
    cognitionWeakness.value = equipmentAnalysis.value?.cognitionWeakness
    //坠机事故时间线
    aircraftCrashTimeLines.value = equipmentAnalysis.value?.dynamicAccident
    // 衍生型号分析
    aircraftModel.value = equipmentAnalysis.value?.derivativeModels[0]
    // 选中技术特点
    selectedTechnicalFeatures.value = equipmentAnalysis.value?.featureHide
    // 载荷作战分析
    payloadCombats.value = equipmentAnalysis.value?.payloadCombats
    // 载荷模式
    payloadModes.value = equipmentAnalysis.value?.payloadCombats.map((s) => s.moduleName)
    // 默认选中的载荷模式
    activeMod.value = payloadModes.value[0]
    selectedPayloadCombat.value = payloadCombats.value?.find((s) => s.moduleName === activeMod.value)
    if (
      selectedPayloadCombat.value &&
      selectedPayloadCombat.value.payloadInfo &&
      selectedPayloadCombat.value?.payloadInfo.length
    ) {
      activeTask.value = selectedPayloadCombat.value.payloadInfo[0].taskName
      selectedTaskPayloads.value = selectedPayloadCombat.value.payloadInfo.find(
        (s) => s.taskName === selectedPayloadCombat.value?.payloadInfo[0].taskName
      )?.payloads
    }

    console.log(equipmentAnalysis.value)
  }
}
// 点击飞机获取飞机对应的所有编队信息
function getBDInfos(airplane: string, index: number) {
  activeType.value = index
  selectedFormation.value = equipmentAnalysis.value?.formationCombats.filter((s) => s.moduleName === airplane) ?? []
}
// 获取具体某一个编队信息
function getBD(bdName: string) {
  activeBD.value = bdName
  const bdJson = selectedFormation.value?.find((s) => s.formationName === bdName)?.formationPattern
  if (bdJson) {
    formationDetail.value = JSON.parse(bdJson)
  }
}
// 监听编队队形信息
watch(formationDetail, () => {
  formationDetail.value.forEach((s) => {
    const details = s.formation_detail
    if (details) {
      const points = details.map((d) => ({ x: d.rel_x_m, y: d.rel_y_m }))
      s.points = points
    }
  })
})
// 相关事件
const relativeIncidents = ref<RelatedIncidents>()
// 相关事件数据加载
async function loadRelatedIncidents() {
  const res = await getRelatedIncidents({ equipmentName: store.equipment.name })
  if (res.code === 200) {
    relativeIncidents.value = res.data[0]
    console.log(res)
  }
  console.log(res)
}
</script>
<style lang="scss" scoped>
.container {
  display: grid;
  height: calc(100vh - 90px);
  gap: 2px;
  grid-template-columns: 1fr 2fr 1fr;

  .left {
    background: var(--menu-bg-color);
    padding: 10px;

    .left-1 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1.5fr 1fr;

      .left-1-1 {
        & > div {
          display: flex;
          align-items: center;
          font-size: 12px;
          min-height: 30px;
        }

        & > div:first-child {
          font-size: 18px;
          font-weight: bold;
          gap: 20px;
        }

        .introduction-box {
          text-align: left;
          padding-top: 5px;
        }
      }

      .desc-item {
        padding-top: 10px;
        font-size: 12px;

        min-height: 25px;
        display: flex;

        & > span:first-child {
          width: 30%;
          text-align: left;
          color: #bcbcbc;
        }
      }
    }

    .left-2 {
      padding: 10px;
      background: var(--app-bg-color);
      margin-bottom: 10px;

      .left-2-1 {
        display: flex;
        padding-bottom: 10px;
      }

      .left-2-2 {
        & > div {
          text-align: left;
          font-size: 12px;
          line-height: 22px;
        }
      }
    }

    .left-3 {
      padding: 10px;
      margin-bottom: 10px;
      background: var(--app-bg-color);
      display: flex;
      gap: 5px;

      .left-3-item {
        display: flex;
        flex-direction: column;
        justify-content: start;
        flex: 1;

        & > span:first-child {
          font-size: 14px;
          font-weight: bold;
        }

        & > span:last-child {
          padding-top: 5px;
          font-size: 12px;
        }
      }
    }

    .left-4 {
      padding: 10px;
      margin-bottom: 10px;
      background: var(--app-bg-color);

      .left-4-title {
        display: flex;
      }

      .left-4-1 {
        display: flex;
        padding-top: 10px;

        & > span:first-child {
          color: #bcbcbc;
        }

        & > span {
          width: 50%;
          text-align: left;
          font-size: 13px;
        }
      }
    }

    .left-5 {
      padding: 10px;
      background: var(--app-bg-color);

      .left-5-title {
        display: flex;
        padding-bottom: 5px;
      }

      .left-5-item-top {
        background: var(--menu-bg-color);
        font-size: 12px;
        padding: 5px;
        margin-bottom: 10px;

        .left-5-item-title {
          font-weight: bold;
          display: flex;
        }

        .left-5-item {
          display: flex;
          align-items: center;

          & > span:first-child {
            width: 60%;
            text-align: left;
          }

          & > span:last-child {
            padding-left: 5px;

            img {
              width: 100%;
            }
          }
        }
      }

      .left-5-item-bottom {
        background: var(--menu-bg-color);
        font-size: 12px;
        padding: 5px;

        .left-5-item {
          display: flex;
          align-items: center;

          & > span:first-child {
            width: 60%;
            text-align: left;
          }

          & > span:last-child {
            width: 40%;
            padding-left: 5px;

            img {
              width: 100%;
            }
          }
        }
      }
    }
  }

  .center {
    background: var(--menu-bg-color);
    border: 1px solid var(--menu-bg-color);
    display: grid;
    grid-template-rows: auto 1fr;

    .center-top-tabs {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: var(--app-bg-color);
      height: 30px;
      padding: 10px;

      .tab-item {
        cursor: pointer;
        padding: 5px 10px;

        &.active {
          border-bottom: 2px solid #2367a0;
        }
      }
    }

    .tab-1 {
      .tab-1__type {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 5px;
        min-height: 40px;

        .tab-1__type__btns {
          .atlas-app-button {
            &.active {
              background: #2367a0;
            }
          }
        }

        .tab-1__time {
          min-width: 150px;
          display: flex;
          align-items: center;

          .tab-1__timetitle {
            font-size: 12px;
            min-width: 50px;
          }
        }
      }

      .tab-1__bd {
        .tab-1__bd_tabs {
          background: var(--app-bg-color);
          padding: 5px;
          display: flex;

          & > span {
            display: inline-block;
            width: 100px;
            margin-right: 5px;
            padding: 5px;
            background: var(--menu-bg-color);
            cursor: pointer;

            &.active {
              background: #2367a0;
            }
          }
        }
      }

      .tab-1_bd__content {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 3px;

        .bd_title {
          text-align: left;
          font-size: 12px;
          padding: 5px;
          width: 100%;
        }

        .bt_content {
          display: grid;
          grid-template-rows: repeat(3, 1fr);
          gap: 10px;

          .bd_imgbox {
            border: 2px solid #2367a0;
            height: 180px;
            cursor: pointer;
          }
        }

        .tab-1_bd__content__left {
          display: flex;
          flex-direction: column;
          justify-content: start;
          gap: 2px;
          img {
            border: 2px solid #2367a0;
            width: 94%;
            padding: 5px;
            flex: 1;
          }
        }

        .tab-1_bd__content__center {
          display: flex;
          flex-direction: column;
          gap: 2px;

          .bd-zb__item {
            background: var(--app-bg-color);

            font-size: 12px;
            flex: 1;
            padding: 5px;

            & > div {
              text-align: left;
              padding: 2px;
            }

            & > div:last-child {
              background: #2367a0;
            }
          }
        }

        .tab-1_bd__content__right {
          display: flex;
          flex-direction: column;
          gap: 2px;

          .bd_zzgc {
            text-align: left;
            padding: 5px;
            font-size: 12px;
            flex: 1;
            background: var(--app-bg-color);
          }
        }
      }
    }

    .tab-2 {
      .tab-2__type {
        display: flex;
        justify-content: end;
        align-items: center;
        padding: 5px;
        min-height: 40px;

        .tab-2__time {
          min-width: 150px;
          display: flex;
          align-items: center;

          .tab-2__timetitle {
            font-size: 12px;
            min-width: 50px;
          }
        }
      }

      .tab-2__mod {
        .tab-2__mod_tabs {
          background: var(--app-bg-color);
          padding: 5px;
          display: flex;

          & > span {
            display: inline-block;
            font-size: 14px;
            width: 100px;
            margin-right: 5px;
            padding: 5px;
            background: var(--menu-bg-color);
            cursor: pointer;

            &.active {
              background: #2367a0;
            }
          }
        }
      }

      .tab-2_mod__content {
        display: grid;
        grid-template-columns: 1.5fr 1fr;
        gap: 3px;

        .bd_title {
          text-align: left;
          font-size: 12px;
          padding: 5px;
          width: 100%;
        }

        .tab-2_mod__content__left {
          .mod-tabs-box {
            .mod-tabs {
              background: var(--app-bg-color);
              padding: 5px;
              display: flex;

              & > span {
                display: inline-block;
                width: 80px;
                margin-right: 5px;
                padding: 3px 0;
                font-size: 12px;
                background: var(--menu-bg-color);
                cursor: pointer;

                &.active {
                  background: #2367a0;
                }
              }
            }

            .mod-content {
              display: grid;
              grid-template-columns: repeat(3, 1fr);

              .dd-box {
                max-height: 450px;
                display: flex;
                flex-direction: column;
                gap: 2px;
                flex-wrap: wrap;
                align-items: start;
                justify-content: start;

                img {
                  width: 160px;
                }
              }
            }
          }
        }

        .tab-2_mod__content__right {
          display: flex;
          flex-direction: column;
          gap: 2px;

          .bd-zb__item {
            border: 2px solid #2367a0;
            background: var(--app-bg-color);
            font-size: 14px;
            flex: 1;
            padding: 5px;

            & > div {
              text-align: left;
              padding: 2px;
            }
          }
        }
      }
    }

    .tab-3 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;

      & > div {
        padding: 10px;
        border: 2px solid #2367a0;
        background: var(--app-bg-color);
        text-align: left;
        font-size: 14px;
      }

      .l-box {
        margin: 20px 0 20px 20px;

        & > div:first-child {
          padding-bottom: 10px;
        }

        & > div:not(:first-child) {
          background: var(--menu-bg-color);
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 5px 10px;
          border: 1px solid #2367a0;
          margin-bottom: 5px;
        }
      }

      .r-box {
        margin: 20px 20px 20px 0;

        & > div:first-child {
          padding-bottom: 10px;
        }

        & > div:not(:first-child) {
          background: var(--menu-bg-color);
          padding: 5px 10px;
          border: 1px solid #2367a0;
          margin-bottom: 5px;
        }
      }
    }

    .tab-4 {
      .tab-1__type {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 5px;
        min-height: 40px;

        .tab-1__type__btns {
          .atlas-app-button {
            &.active {
              background: #2367a0;
            }
          }
        }

        .tab-1__time {
          min-width: 150px;
          display: flex;
          align-items: center;

          .tab-1__timetitle {
            font-size: 12px;
            min-width: 50px;
          }
        }
      }

      .tab-4__content {
        display: grid;
        grid-template-columns: repeat(2, 1fr);

        & > div {
          padding: 10px;
          background: var(--app-bg-color);
          text-align: left;
          font-size: 14px;
          border: 2px solid #2367a0;
        }

        .l-box {
          margin: 20px 0 20px 5px;
          border-right: 0;

          & > div:not(:first-child) {
            background: var(--menu-bg-color);
            padding: 5px;
            margin: 5px 0;
            border: 2px solid #2367a0;
          }
        }

        .r-box {
          margin: 20px 5px 20px 0;

          .img-box {
            padding: 5px 0;
            position: relative;
            width: 100%;

            img {
              min-height: 180px;
              min-width: 380px;
              object-fit: cover;
            }
          }
        }
      }
    }

    .tab-5 {
      .tab-2__type {
        display: flex;
        justify-content: end;
        align-items: center;
        padding: 5px;
        min-height: 40px;

        .tab-2__time {
          min-width: 150px;
          display: flex;
          align-items: center;

          .tab-2__timetitle {
            font-size: 12px;
            min-width: 50px;
          }
        }
      }

      .tab-5__content {
        display: grid;
        grid-template-columns: 1fr 2fr;
        margin: 5px;
        padding: 5px;
        min-height: 600px;

        .title-box {
          text-align: left;
          padding: 5px;
        }

        .l-box {
          border: 2px solid #2367a0;
          border-right: none;
          background: var(--app-bg-color);

          .img-box {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));

            .img-item {
              cursor: pointer;
              height: 100px;
              padding: 5px;
              display: flex;
              flex-direction: column;

              img {
                height: 100%;
                width: 100%;
              }

              div {
                background: #2367a0;
              }
            }
          }
        }

        .r-box {
          border: 2px solid #2367a0;

          .content-box {
            text-align: left;
            padding: 5px;
            font-size: 14px;
          }
        }
      }
    }

    .tab-6 {
      .tab-2__type {
        display: flex;
        justify-content: end;
        align-items: center;
        padding: 5px;
        min-height: 40px;

        .tab-2__time {
          min-width: 150px;
          display: flex;
          align-items: center;

          .tab-2__timetitle {
            font-size: 12px;
            min-width: 50px;
          }
        }
      }

      .mod-tabs-box {
        .mod-tabs {
          background: var(--app-bg-color);
          padding: 5px;
          display: flex;

          & > span {
            display: inline-block;
            width: 80px;
            margin-right: 5px;
            padding: 3px 0;
            font-size: 12px;
            background: var(--menu-bg-color);
            cursor: pointer;

            &.active {
              background: #2367a0;
            }
          }
        }
      }

      .tab-6_content {
        padding: 10px;

        .title {
          text-align: left;
          padding-bottom: 10px;
        }

        .news-box {
          display: grid;
          gap: 10px;
          grid-template-columns: 100px 1fr;
          border: 2px solid #2367a0;
          margin-right: 10px;
          padding: 5px;

          .img-box {
            width: 100px;
            height: auto;

            img {
              width: 100%;
              height: 100%;
            }
          }

          .desc-box {
            .row-1 {
              display: flex;
              justify-content: space-between;
            }

            .row-2 {
              display: flex;
              gap: 10px;
              font-size: 12px;
              color: #bcbcbc;
            }

            .row-3 {
              text-align: left;
            }
          }
        }
      }
    }

    .center-bottom {
      margin-top: 10px;

      .center-bottom_tabs {
        background: var(--app-bg-color);
        padding: 5px;
        display: flex;

        & > span {
          display: inline-block;
          width: 100px;
          margin-right: 5px;
          padding: 5px;
          background: var(--menu-bg-color);
          cursor: pointer;

          &.active {
            background: #2367a0;
          }
        }
      }

      .center-bottom_content {
        padding: 10px;

        .grid-box {
          .grid-box_r {
            padding: 5px 10px;
            margin-right: 20px;
            border: 2px solid #2367a0;

            & > div {
              text-align: left;
            }
            & > div:first-child {
              font-size: 14px;
              font-weight: bold;
            }
            & > div:last-child {
              text-align: right;
              font-size: 12px;
              color: #bcbcbc;
            }
          }
        }

        .qbjc-search {
          display: flex;
          gap: 10px;
          align-items: center;
          font-size: 12px;
        }

        .qbjc-content {
          padding: 10px 0;
          display: flex;
          align-items: top;
          gap: 5px;
          justify-content: space-between;
          flex-wrap: wrap;

          .qbjc-item {
            width: 32.5%;

            .qbjc-img {
              img {
                width: 100%;
              }
            }

            .qbjc-title {
              text-align: left;
              font-size: 14px;
            }

            .qbjc-source {
              font-size: 12px;
              color: #cdcdcd;
              display: flex;
              gap: 10px;
            }
          }
        }

        .fzqb-content {
          padding: 10px 0;

          .fzqb-item {
            padding: 10px;
            margin-bottom: 10px;
            background: var(--app-bg-color);

            .fzqb-title {
              text-align: left;
              font-size: 14px;
            }

            .fzqb-article {
              text-align: left;
              font-size: 12px;
              color: #cdcdcd;
              padding: 10px 0;
            }

            .fzqb-source {
              display: flex;
              justify-content: start;
              font-size: 12px;
              gap: 10px;
              color: #cdcdcd;
            }
          }
        }
      }
    }
  }

  .right {
    background: var(--menu-bg-color);
    border: 1px solid var(--menu-bg-color);

    .right_tabs {
      background: var(--app-bg-color);
      padding: 5px;
      display: flex;

      & > span {
        display: inline-block;
        width: 50%;
        margin-right: 5px;
        padding: 5px;
        background: var(--menu-bg-color);
        cursor: pointer;

        &.active {
          background: #2367a0;
        }
      }
    }

    .right_tabs_content_item {
      padding: 10px;

      .title {
        display: flex;
        position: relative;
        align-items: center;
        padding-bottom: 5px;

        &::before {
          content: '';
          display: inline-block;
          width: 10px;
          height: 10px;
          background: #87ceeb;
          margin-right: 8px;
          vertical-align: middle;
          // transform: rotate(45deg);
          margin-bottom: 3px;
          /* 正方形转 45° 就是菱形 */
        }
      }

      .item {
        border: 1px solid #2367a0;
        background: var(--app-bg-color);
        padding: 5px;

        .item-title {
          font-size: 12px;
          text-align: left;
          padding: 10px 0;
        }

        .son {
          border: 1px solid #2367a0;
          background: var(--menu-bg-color);

          .son-tag {
            display: flex;
            padding: 5px 10px;
          }

          .son-item {
            padding: 5px 10px;
            background: var(--app-bg-color);
            margin: 5px;
            text-align: left;
            font-size: 12px;
          }
        }
      }
    }
  }
}
</style>
