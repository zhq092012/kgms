<template>
  <div id="cesiumContainer" style="width: 40%; height: 100%">
    <div id="credit" style="display: none"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, watch } from 'vue'
import * as Cesium from 'cesium'

let viewer: Cesium.Viewer
let model: Cesium.Model
let rotation = 0
const props = defineProps<{ modelUrl: string; scale: number }>()
onMounted(async () => {
  // 1. 初始化 Viewer，关掉所有地图图层
  viewer = new Cesium.Viewer('cesiumContainer', {
    baseLayer: false, // 不加载影像
    baseLayerPicker: false,

    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    animation: false,
    timeline: false,
    fullscreenButton: false,
    creditContainer: 'credit',
  })

  // 可选：把背景设成纯黑
  viewer.scene.backgroundColor = Cesium.Color.BLACK
  viewer.scene.light = new Cesium.DirectionalLight({
    direction: new Cesium.Cartesian3(0.2454278300540191, 0.8842635425193919, 0.39729481195458805),
    intensity: 0.0,
  })
  // viewer.scene.light = new Cesium.DirectionalLight({
  //   // 45°向下：水平分量与垂直分量相等，单位化即可
  //   direction: Cesium.Cartesian3.normalize(
  //     new Cesium.Cartesian3(1, -1, 0), // 东-下方向，45°俯视
  //     new Cesium.Cartesian3()
  //   ),
  //   color: new Cesium.Color(1.5, 1.5, 1.5, 1), // >1 的 RGB 把亮度直接放大 1.5 倍
  // })
  // 可选：地球也隐藏，只留模型
  viewer.scene.globe.show = false
  await loadModel()
})
watch(
  () => props.modelUrl,
  () => {
    viewer.scene.primitives.removeAll()
    loadModel()
  }
)
async function loadModel() {
  // 2. 加载 glTF 模型（public/models 目录下放一个 model.glb）
  const position = Cesium.Cartesian3.fromDegrees(0, 0, 0) // 任意位置
  const headingPitchRoll = new Cesium.HeadingPitchRoll(0, 0, 0)
  const modelMatrix = Cesium.Transforms.headingPitchRollToFixedFrame(position, headingPitchRoll)

  model = await Cesium.Model.fromGltfAsync({
    url: props.modelUrl, // 换成自己的路径
    modelMatrix,
    scale: props.scale,
  })
  viewer.scene.primitives.add(model)

  // 3. 自动绕 Y 轴旋转（每帧 +0.5°）
  viewer.scene.preUpdate.addEventListener(rotateModel)

  // 4. 把相机拉到模型面前
  viewer.camera.lookAt(
    position,
    new Cesium.Cartesian3(0, -10, 5) // 东、南、上 偏移
  )
}

function rotateModel() {
  if (!model) return
  rotation += Cesium.Math.toRadians(0.5) // 每帧 0.5°
  const rotateY = Cesium.Matrix4.fromRotationTranslation(Cesium.Matrix3.fromRotationZ(rotation), Cesium.Cartesian3.ZERO)
  // 在原位旋转，不再重新计算 HPB
  model.modelMatrix = Cesium.Matrix4.multiply(
    Cesium.Transforms.eastNorthUpToFixedFrame(Cesium.Cartesian3.fromDegrees(0, 0, 0)),
    rotateY,
    new Cesium.Matrix4()
  )
}

onBeforeUnmount(() => {
  viewer?.scene.preUpdate.removeEventListener(rotateModel)
  viewer?.destroy()
})
</script>
