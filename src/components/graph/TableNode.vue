<!-- TableNode.vue -->
<template>
  <div :class="{ table: true, 'actived-table': store.markedTable === node.data.name }">
    <div class="title">{{ node.data.name }}</div>

    <div
      v-for="f in node.data.fields"
      :key="f.name"
      class="field"
      :class="{
        pk: f.pk,
        fk: f.fk,
        dragging: draggingField?.name === f.name,
      }"
      @mousedown="onMouseDown($event, f)"
    >
      <!-- 锚点 = X6 的 port -->
      <div v-if="f.pk || f.fk" :port="f.name" class="port" :data-field="f.name" />
      <span v-if="f.pk || f.fk">⚷</span>
      <span :class="{ name: true, 'actived-column': store.markedColumn === f.name }">{{ f.name }}</span>
      <span class="type">{{ f.type }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDataManageStore } from '@/store/modules/data-manage'
import type { Field } from '@/types/data-manage/er'
import type { Node } from '@antv/x6'
import { ref } from 'vue'
const store = useDataManageStore()
const props = defineProps<{ node: Node }>()
const draggingField = ref<Field | null>(null)
const dragFeedbackElement = ref<HTMLDivElement | null>(null)
function createDragFeedbackElement(field: Field) {
  const div = document.createElement('div')
  div.className = 'drag-feedback'
  div.textContent = `${field.name} (${field.type})`
  div.style.position = 'fixed'
  div.style.zIndex = '10000'
  div.style.background = '#ececec'
  div.style.color = '#333'
  div.style.padding = '4px 8px'
  div.style.borderRadius = '4px'
  div.style.pointerEvents = 'none' // 防止鼠标事件干扰
  document.body.appendChild(div)
  return div
}

function onMouseDown(e: MouseEvent, f: Field) {
  draggingField.value = f
  e.stopPropagation() // 阻止事件冒泡到 X6 默认处理逻辑
  // 创建拖拽反馈元素
  dragFeedbackElement.value = createDragFeedbackElement(f)
  // 更新拖拽反馈元素的位置
  dragFeedbackElement.value.style.left = `${e.clientX + 10}px`
  dragFeedbackElement.value.style.top = `${e.clientY + 10}px`
  // 创建一个原生的 dragstart 事件
  const dragStartEvent = new DragEvent('dragstart', {
    dataTransfer: new DataTransfer(),
  })

  // 设置拖拽数据
  const payload = {
    table: props.node.data.name,
    field: f.name,
    type: f.type,
  }
  // dragStartEvent.dataTransfer!.setData('application/json', JSON.stringify(payload))
  store.setDataTransfer(payload)
  // 触发原生的 dragstart 事件
  e.target!.dispatchEvent(dragStartEvent)

  // 添加 mousemove 事件监听器来处理拖拽过程
  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
}

function onMouseMove(e: MouseEvent) {
  if (!draggingField.value || !dragFeedbackElement.value) return
  // 更新拖拽反馈元素的位置
  dragFeedbackElement.value.style.left = `${e.clientX + 10}px`
  dragFeedbackElement.value.style.top = `${e.clientY + 10}px`

  // 创建一个原生的 drag 事件
  const dragEvent = new DragEvent('drag', {
    dataTransfer: new DataTransfer(),
  })

  // 触发原生的 drag 事件
  e.target!.dispatchEvent(dragEvent)
}

function onMouseUp(e: MouseEvent) {
  if (!draggingField.value) return

  // 创建一个原生的 dragend 事件
  const dragEndEvent = new DragEvent('dragend', {
    dataTransfer: new DataTransfer(),
  })
  // 触发原生的 dragend 事件
  e.target!.dispatchEvent(dragEndEvent)

  // 移除拖拽反馈元素
  if (dragFeedbackElement.value) {
    document.body.removeChild(dragFeedbackElement.value)
    dragFeedbackElement.value = null
  }

  // 清理事件监听器
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', onMouseUp)

  draggingField.value = null
}
</script>

<style scoped lang="scss">
.table {
  background: #fff;
  border: 1px solid #ccc;
  border-radius: 4px;
}
.table.actived-table {
  background: #d4d667;
}
.title {
  background: #1976d2;
  color: #fff;
  padding: 4px 8px;
  font-weight: bold;
}
.field {
  color: #666;
  display: flex;
  align-items: center;
  padding: 2px 8px;
  position: relative;
  .name {
    padding-right: 10px;
    font-weight: bold;
  }
  .name.actived-column {
    color: #d616ac;
  }
  .type {
    overflow: hidden;
  }
}
.pk {
  color: #d32f2f;
  font-weight: bold;
}
.fk {
  color: #388e3c;
}
.port {
  width: 10px;
  height: 10px;
  background: #ffa940;
  border-radius: 50%;
  position: absolute;
  left: -5px;
}
.dragging {
  background-color: #e0f7fa; // 拖拽时的高亮背景色
  border: 1px solid #00796b; // 拖拽时的高亮边框色
}
</style>
