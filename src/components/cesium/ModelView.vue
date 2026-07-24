<template>
  <div ref="container" class="three-container">
    <el-button type="info" plain size="small" class="btn" @click="showModelDetail">查看详情</el-button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const props = defineProps<{ modelUrl: string; scale: number; canvasHeight: number; canvasWidth: number }>()
const emit = defineEmits<{ (e: 'showModelDetail', url: any): void }>()

const container = ref<HTMLDivElement>()

let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let renderer: THREE.WebGLRenderer
let controls: OrbitControls
const loader = new GLTFLoader()
let modelRoot: THREE.Object3D | null = null

const init = () => {
  // 创建场景
  scene = new THREE.Scene()
  // 添加环境光
  const ambientLight = new THREE.AmbientLight(0xffffff, 2.0)
  scene.add(ambientLight)
  // 添加聚光灯
  const spotLight = new THREE.SpotLight(0xffffff, 3)
  spotLight.position.set(10, 20, 20)
  spotLight.castShadow = true
  spotLight.angle = Math.PI / 4
  spotLight.penumbra = 0.5
  spotLight.decay = 2
  spotLight.distance = 200
  scene.add(spotLight)

  // 设置渲染区域大小
  const width = container.value?.clientWidth || props.canvasWidth
  const height = container.value?.clientHeight || props.canvasHeight

  // 创建相机
  camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000)
  camera.position.set(0, 2, 6)
  camera.lookAt(0, 0, 0)

  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(width, height)
  renderer.setClearColor(0x222222)
  renderer.shadowMap.enabled = true
  container.value?.appendChild(renderer.domElement)

  // 轨道控制器
  controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(0, 0, 0)
  controls.update()

  // 加载模型并缩放、居中
  loader.load(
    props.modelUrl,
    function (gltf) {
      gltf.scene.traverse(function (child) {
        if ((child as THREE.Mesh).isMesh) {
          ;(child as THREE.Mesh).castShadow = (child as THREE.Mesh).receiveShadow = true
        }
      })
      gltf.scene.scale.set(props.scale, props.scale, props.scale)
      // 居中
      const box = new THREE.Box3().setFromObject(gltf.scene)
      const center = box.getCenter(new THREE.Vector3())
      gltf.scene.position.sub(center)
      scene.add(gltf.scene)
      modelRoot = gltf.scene
    },
    undefined,
    function (error) {
      console.error(error)
    }
  )

  animate()
}

const animate = () => {
  requestAnimationFrame(animate)
  // 模型绕Z轴旋转
  if (modelRoot) {
    modelRoot.rotation.y += 0.01
  }
  renderer.render(scene, camera)
}
const showModelDetail = () => {
  emit('showModelDetail', props.modelUrl)
}
onMounted(() => {
  nextTick(() => {
    init()
  })
})

onUnmounted(() => {
  renderer.dispose()
  // 清理场景
  scene.clear()
})
</script>

<style scoped>
.three-container {
  width: 100%;
  height: 100%;
  position: relative;
  .btn {
    position: absolute;
    top: 10px;
    right: 10px;
  }
}
</style>
