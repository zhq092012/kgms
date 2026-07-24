<template>
  <el-scrollbar class="tree-panel" :height="treeHeight">
    <el-input class="search" v-model="filterOntology" placeholder="请输入" :prefix-icon="Search"></el-input>
    <el-tree
      class="tree"
      node-key="id"
      ref="treeRef"
      accordion
      :check-strictly="false"
      :data="treeData"
      :props="treeProps"
      :draggable="draggable"
      :default-expand-all="true"
      :show-checkbox="showCheckBox"
      :default-checked-keys="defaultCheckedKeys"
      :filter-node-method="filterTreeNode"
      @node-drop="handleDrop"
      @check="handleTreeCheck"
      @node-contextmenu="handleNodeContextMenu"
      @node-click="handleNodeClick"
    >
      <template #default="{ node, data }">
        <div class="tree-node">
          <span :style="treeNodeStyle(node, data)">{{ node.label }}</span>
        </div>
      </template>
    </el-tree>
  </el-scrollbar>

  <el-popover
    v-if="hasContextMenu"
    ref="contextMenuRef"
    :visible="contextMenuVisible"
    placement="top"
    width="150"
    :popper-style="{ left: `${menuPosition.x}px`, top: `${menuPosition.y}px`, position: 'absolute' }"
    trigger="contextmenu"
    popper-class="menu-popper"
    :show-arrow="false"
  >
    <div class="menu-box">
      <div v-if="contextMenus.includes('addTreeNode')" class="menu-item" @click="addTreeNode">新增子类</div>
      <div v-if="contextMenus.includes('addTreeNodeAttribute')" class="menu-item" @click="addTreeNodeAttribute">
        添加属性
      </div>
      <div v-if="contextMenus.includes('showTreeNodeAttribute')" class="menu-item" @click="showTreeNodeAttribute">
        查看属性
      </div>
      <div v-if="contextMenus.includes('removeTreeNode')" class="menu-item" @click="removeTreeNode">删除</div>
      <div v-if="contextMenus.includes('findOnGraph')" class="menu-item" @click="findOnGraph">在图上查看</div>
    </div>
  </el-popover>
</template>
<script setup lang="ts">
import type { TreeNode } from '@/types/ontology-manage'
import { Search } from '@element-plus/icons-vue'
import { type NodeDropType, type RenderContentContext, type TreeInstance } from 'element-plus'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
// 树配置
const treeProps = {
  children: 'children',
  label: 'name',
}

const treeNodeStyle = (_node: TreeNode, data: any) => {
  if (data.id === selectedNode.value?.id) {
    return {
      color: '#f6bd16',
    }
  }
}
type Node = RenderContentContext['node']
interface Props {
  treeData: TreeNode[]
  defaultCheckedKeys?: number[]
  showCheckBox?: boolean
  hasContextMenu?: boolean
  contextMenus?: string[]
  treeHeight: string | number | undefined
  draggable?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  showCheckBox: true,
  hasContextMenu: true,
  treeHeight: '600px',
  contextMenus: () => ['addTreeNode', 'addTreeNodeAttribute', 'showTreeNodeAttribute', 'removeTreeNode', 'findOnGraph'],
  draggable: false,
})

interface EmitsType {
  (e: 'showTreeNodeAttribute'): void
  (e: 'syncG6WithTreeData'): void
  (e: 'findOnGraph'): void
  (e: 'addTreeNode'): void
  (e: 'removeTreeNode'): void
  (e: 'treeNodeClick', data: TreeNode, node: any): void
  (e: 'nodeDrop', newTreeData: any[] | undefined): void
}
const emit = defineEmits<EmitsType>()

const selectedNode = ref<TreeNode>()
const checkedKeys = ref<(number | string)[]>([])

const getCheckedNodes = () => {
  return treeRef.value?.getCheckedNodes(false, false)
}
/**
 * 点击树节点
 * @param data 节点数据
 * @param node 节点树结构
 */
const handleNodeClick = (data: TreeNode, node: Node) => {
  // 保存选中树节点
  selectedNode.value = data
  emit('treeNodeClick', data, node)
}
const clearChecked = () => {
  treeRef.value?.setCheckedKeys([])
}
// 导出属性
defineExpose({ checkedKeys, selectedNode, clearChecked, getCheckedNodes })

const addAttibuteDialogVisible = defineModel()

const treeRef = ref<TreeInstance>()

//过滤本体
const filterOntology = ref('')
watch(filterOntology, (val) => {
  treeRef.value!.filter(val)
})
const contextMenuRef = ref()
const filterTreeNode = (value: string, data: TreeNode) => {
  if (!value) return true
  return data.name?.includes(value)
}
// 在Tree外部区域点击关闭右键菜单
const handleClickOutside = (event: MouseEvent) => {
  const menuEl = contextMenuRef.value
  if (contextMenuVisible.value && menuEl && !treeRef.value?.$el.contains(event.target)) {
    contextMenuVisible.value = false
  }
}
// 查看属性
const showTreeNodeAttribute = async () => {
  emit('showTreeNodeAttribute')
}

// 当前菜单数据
const currentTreeNodeData = ref<TreeNode>()
const handleNodeContextMenu = (event: MouseEvent, node: TreeNode, data: TreeNode) => {
  event.preventDefault()
  // 保存选中树节点
  selectedNode.value = node
  menuPosition.value = {
    x: event.clientX,
    y: event.clientY > 500 && props.contextMenus.length > 1 ? event.clientY - 180 : event.clientY,
  }
  contextMenuVisible.value = true
  currentTreeNodeData.value = data
}
// 树右键菜单
const menuPosition = ref({ x: 0, y: 0 })
const contextMenuVisible = ref(false)
// 树选择处理
const handleTreeCheck = () => {
  // 获取对应的图数据
  checkedKeys.value = treeRef.value!.getCheckedKeys(false)
  emit('syncG6WithTreeData')
  // 关闭显示右键菜单
  contextMenuVisible.value = false
}
// 在图上查找
const findOnGraph = () => {
  emit('findOnGraph')
}
// 添加属性
const addTreeNodeAttribute = () => {
  addAttibuteDialogVisible.value = true
}
// 添加树节点
const addTreeNode = () => {
  emit('addTreeNode')
}
// 删除树节点
const removeTreeNode = () => {
  emit('removeTreeNode')
}

// 拖拽节点放置
const handleDrop = (draggingNode: Node, dropNode: Node, dropType: NodeDropType, ev: DragEvent) => {
  const rootNodes = treeRef.value?.root.childNodes
  const newTreeData = extractTreeData(rootNodes)

  emit('nodeDrop', newTreeData)
}

function extractTreeData(nodes: any[] | undefined): any[] | undefined {
  return nodes?.map((node) => ({
    ...node.data,
    children: node.childNodes?.length ? extractTreeData(node.childNodes) : undefined,
  }))
}
onMounted(() => {
  // 监听点击事件
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  // 清理监听器
  document.removeEventListener('click', handleClickOutside)
})
</script>
<style lang="scss" scoped>
.menu-box {
  .menu-item {
    cursor: pointer;
    padding: 5px;
    &:hover {
      background: var(--menu-bg-color--active);
    }
  }
}

.tree-panel {
  padding: 10px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  background: var(--nav-bar-background);
  .search {
    position: absolute;
    width: 83%;
    padding: 10px;
    display: flex;
    background: var(--nav-bar-background);
    z-index: 10;
  }
  .tree {
    width: 280px;
    padding: 50px 50px 50px 10px;
  }
}
</style>
