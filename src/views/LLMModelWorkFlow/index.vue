<template>
  <div class="container">
    <!-- 左侧功能列表 -->
    <div class="left-panel">
      <div class="function-list">
        <div v-for="item in functionList" :key="item.id" class="list-item">
          <el-icon class="icon"><SvgIcon :icon="String(item.icon)" /></el-icon>
          <div class="content">
            <el-text class="title">{{ item.title }}</el-text>
            <div class="desc">{{ item.description }}</div>
          </div>
          <el-button type="primary" size="small" @click="detail(item)">详情</el-button>
        </div>
      </div>
    </div>

    <!-- 右侧流程图 -->

    <div class="progress-flow-panel">
      <FileUpload @loaded="onLoaded" style="padding-bottom: 10px" v-if="difyFlow" />
      <FlowChart ref="flowRef" :style="difyFlow ? 'height: 95%' : 'height: 100%'" @show-property="nodeClick" />
    </div>
    <el-drawer v-model="drawer" :direction="direction" resizable>
      <template #header>节点属性</template>
      <MarkdownView :md="jsonData" />
      <!-- <pre id="json" style="white-space: pre-wrap; word-break: break-all">{{ jsonData }}</pre> -->
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import SvgIcon from '@/components/icon/SvgIcon.vue'
import FileUpload from '@/components/dify/FileUpload.vue'
import FlowChart from '@/components/dify/FlowChart.vue'
import type { DrawerProps } from 'element-plus'
import MarkdownView from '@/components/dify/MarkdownView.vue'
const flowRef = ref<InstanceType<typeof FlowChart>>()

function onLoaded(data: any) {
  flowRef.value?.render(data)
}

interface FunctionItem {
  id: string
  title: string
  description: string
  icon: string
  nodeType: 'data' | 'quality' | 'candidate' | 'dify_flow_chart' | 'coreKgProcess'
}

// 左侧功能列表数据
const functionList = ref<FunctionItem[]>([
  {
    id: '1',
    title: '知识检索Agent',
    description: '知识检索Agent',
    icon: 'icon-llmkgprocess',
    nodeType: 'data',
  },
  {
    id: '2',
    title: '知识图谱构建Agent',
    description: '知识图谱构建Agent',
    icon: 'icon-llmkgprocess',
    nodeType: 'quality',
  },

  {
    id: '4',
    title: '态势情报分析Agent',
    description: '态势情报分析Agent',
    icon: 'icon-llmkgprocess',
    nodeType: 'coreKgProcess',
  },
  {
    id: '5',
    title: '策略方案生成Agent',
    description: '策略方案生成Agent',
    icon: 'icon-llmkgprocess',
    nodeType: 'coreKgProcess',
  },
  {
    id: '6',
    title: '融合质检Agent',
    description: '融合质检Agent',
    icon: 'icon-llmkgprocess',
    nodeType: 'coreKgProcess',
  },
  {
    id: '3',
    title: 'Agent工作流',
    description: 'Agent工作流',
    icon: 'icon-llmkgprocess',
    nodeType: 'dify_flow_chart',
  },
])
const createNode = (id: number | string, label: string, type: string) => {
  return {
    id,
    label,
    type,
  }
}
// 初始化流程图
const loadGraphExtract = () => {
  // 创建初始节点
  const nodes = []
  const edges = []
  nodes.push(createNode('1', '上传文档', 'start'))
  nodes.push(createNode('2', '意图分析', 'code'))
  nodes.push(createNode('3', '文档筛选', 'code'))
  nodes.push(createNode('4', '友情提示', 'answer'))
  nodes.push(createNode('5', '文档提取', 'code'))
  nodes.push(createNode('6', '文本切块', 'code'))
  nodes.push(createNode('7', '图谱抽取', 'code'))
  nodes.push(createNode('8', '回复结果', 'llm'))

  // 创建边
  edges.push({
    source: '1',
    target: '2',
  })
  edges.push({
    source: '2',
    target: '3',
  })
  edges.push({
    source: '2',
    target: '4',
  })
  edges.push({
    source: '3',
    target: '5',
  })
  edges.push({
    source: '5',
    target: '6',
  })
  edges.push({
    source: '6',
    target: '7',
  })
  edges.push({
    source: '7',
    target: '8',
  })
  flowRef.value?.render({ nodes: nodes, edges: edges })
}
// 核心图谱流程
const loadCoreGraphProcess = () => {
  // 创建初始节点
  const nodes = []
  const edges = []
  nodes.push(createNode('1', '图谱融合', 'start'))
  nodes.push(createNode('2', '图谱补全', 'code'))
  nodes.push(createNode('3', '质量检查', 'llm'))
  nodes.push(createNode('4', '图谱推理', 'answer'))
  // 创建边
  edges.push({
    source: '1',
    target: '2',
  })
  edges.push({
    source: '2',
    target: '3',
  })
  edges.push({
    source: '3',
    target: '4',
  })
  edges.push({
    source: '4',
    target: '5',
  })
  flowRef.value?.render({ nodes: nodes, edges: edges })
}
// 态势情报流程
const loadSituationProcess = () => {
  // 创建初始节点
  const nodes = []
  const edges = []
  nodes.push(createNode('1', '全局态势', 'start'))
  nodes.push(createNode('2', '数据筛选', 'code'))
  nodes.push(createNode('3', '图层筛选', 'llm'))
  nodes.push(createNode('4', '上传轨迹', 'answer'))
  nodes.push(createNode('5', '节点视图', 'answer'))
  nodes.push(createNode('6', '通道视图', 'answer'))
  nodes.push(createNode('7', '范围视图', 'answer'))
  nodes.push(createNode('8', '轨迹视图', 'answer'))
  nodes.push(createNode('9', '卫星视图', 'answer'))
  // 创建边
  edges.push({
    source: '1',
    target: '2',
  })
  edges.push({
    source: '2',
    target: '3',
  })
  edges.push({
    source: '3',
    target: '4',
  })
  edges.push({
    source: '4',
    target: '8',
  })
  edges.push({
    source: '3',
    target: '5',
  })
  edges.push({
    source: '3',
    target: '6',
  })
  edges.push({
    source: '3',
    target: '7',
  })
  edges.push({
    source: '3',
    target: '9',
  })
  flowRef.value?.render({ nodes: nodes, edges: edges })
}
// 处置策略流程
const loadStrategyProcess = () => {
  // 创建初始节点
  const nodes = []
  const edges = []
  nodes.push(createNode('1', '上传文件', 'start'))
  nodes.push(createNode('2', '文件解析', 'code'))
  nodes.push(createNode('3', '态势情报问答', 'llm'))
  nodes.push(createNode('4', '处置方案问答', 'answer'))
  // 创建边
  edges.push({
    source: '1',
    target: '2',
  })
  edges.push({
    source: '2',
    target: '3',
  })
  edges.push({
    source: '2',
    target: '3',
  })
  edges.push({
    source: '2',
    target: '4',
  })
  flowRef.value?.render({ nodes: nodes, edges: edges })
}
// 质检融合流程
const loadBlendQualityProcess = () => {
  // 创建初始节点
  const nodes = []
  const edges = []
  nodes.push(createNode('1', '图谱融合', 'start'))
  nodes.push(createNode('5', '数据预加载', 'code'))
  nodes.push(createNode('6', '数据预筛选', 'code'))
  nodes.push(createNode('7', '实体对齐', 'code'))
  nodes.push(createNode('8', '属性对齐', 'code'))
  nodes.push(createNode('9', '关系对齐', 'code'))

  nodes.push(createNode('3', '质量检查', 'llm'))
  nodes.push(createNode('3-1', '数据加载', 'llm'))
  nodes.push(createNode('3-2', '类型检查', 'llm'))
  nodes.push(createNode('3-3', '实体检查', 'llm'))
  nodes.push(createNode('3-4', '实体对齐', 'llm'))
  nodes.push(createNode('3-5', '处理实体对齐结果', 'llm'))
  nodes.push(createNode('3-6', '关系检查', 'llm'))
  nodes.push(createNode('3-7', '关系对齐', 'llm'))
  nodes.push(createNode('3-8', '属性检查', 'llm'))
  nodes.push(createNode('3-9', '属性对齐', 'llm'))

  nodes.push(createNode('4', '图谱推理', 'answer'))

  nodes.push(createNode('2', '图谱补全', 'code'))
  nodes.push(createNode('2-1', '链接预测', 'code'))
  nodes.push(createNode('2-2', '链接补全', 'code'))
  // 创建边
  // edges.push({
  //   source: '1',
  //   target: '2',
  // })
  // edges.push({
  //   source: '2',
  //   target: '3',
  // })
  // edges.push({
  //   source: '3',
  //   target: '4',
  // })
  edges.push({
    source: '1',
    target: '5',
  })
  edges.push({
    source: '5',
    target: '6',
  })
  edges.push({
    source: '6',
    target: '7',
  })
  edges.push({
    source: '7',
    target: '8',
  })
  edges.push({
    source: '8',
    target: '9',
  })
  edges.push({
    source: '2',
    target: '2-1',
  })
  edges.push({
    source: '2',
    target: '2-2',
  })
  edges.push({
    source: '3',
    target: '3-1',
  })
  edges.push({
    source: '3-1',
    target: '3-2',
  })
  edges.push({
    source: '3-2',
    target: '3-3',
  })
  edges.push({
    source: '3-3',
    target: '3-4',
  })
  edges.push({
    source: '3-4',
    target: '3-5',
  })
  edges.push({
    source: '3-5',
    target: '3-6',
  })
  edges.push({
    source: '3-6',
    target: '3-7',
  })
  edges.push({
    source: '3-7',
    target: '3-8',
  })
  edges.push({
    source: '3-8',
    target: '3-9',
  })

  flowRef.value?.render({ nodes: nodes, edges: edges })
}
// 主题图谱核心流程
const loadThemeGraph = () => {
  // 创建初始节点
  const nodes = []
  const edges = []
  nodes.push(createNode('1', '开始', 'start'))
  nodes.push(createNode('2', '定义全局变量', 'code'))
  nodes.push(createNode('3', '意图分析', 'llm'))
  nodes.push(createNode('4', '意图条件分支', 'if-else'))
  nodes.push(createNode('5', '问答意图分析', 'llm'))
  nodes.push(createNode('6', '主题图谱INFO', 'tool'))
  nodes.push(createNode('7', '解析主题图谱', 'tool'))
  nodes.push(createNode('8', '代码执行', 'code'))
  nodes.push(createNode('9', '直接回复', 'answer'))

  // 创建边
  edges.push({
    source: '1',
    target: '2',
  })
  edges.push({
    source: '2',
    target: '3',
  })
  edges.push({
    source: '2',
    target: '4',
  })
  edges.push({
    source: '3',
    target: '5',
  })
  edges.push({
    source: '5',
    target: '6',
  })
  edges.push({
    source: '6',
    target: '7',
  })
  edges.push({
    source: '7',
    target: '8',
  })
  edges.push({
    source: '8',
    target: '9',
  })
  flowRef.value?.render({ nodes: nodes, edges: edges })
}
const difyFlow = ref(false)
// 添加节点
const detail = (item: FunctionItem) => {
  difyFlow.value = false
  flowRef.value?.clear()
  // 实现添加节点逻辑
  switch (item.title) {
    case '知识检索Agent':
      loadThemeGraph()
      break
    case '知识图谱构建Agent':
      loadGraphExtract()
      break
    case 'Agent工作流':
      difyFlow.value = true
      break
    case '核心图谱构建Agent':
      loadCoreGraphProcess()
      break
    case '态势情报分析Agent':
      loadSituationProcess()
      break
    case '策略方案生成Agent':
      loadStrategyProcess()
      break
    case '融合质检Agent':
      loadBlendQualityProcess()
      break
    default:
      break
  }
}
const jsonData = ref('')
const drawer = ref(false)
const direction = ref<DrawerProps['direction']>()
// 显示节点属性
const nodeClick = (json: string) => {
  if (!json) return
  if (difyFlow.value) {
    // 打开抽屉
    direction.value = 'rtl'
    drawer.value = true
    jsonData.value = json
  }
}
onMounted(() => {
  loadThemeGraph()
})
</script>

<style lang="scss" scoped>
.container {
  display: grid;
  grid-template-columns: 280px 1fr;
  height: 100%;
  .left-panel {
    .function-list {
      display: flex;
      flex-direction: column;
      padding-right: 20px;
      gap: 12px;

      .list-item {
        display: flex;
        align-items: center;
        padding: 12px;
        border-radius: 4px;
        border: 1px solid #ebeef5;
        transition: all 0.3s;

        &:hover {
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
        }

        .icon {
          font-size: 24px;
          margin-right: 12px;
          color: #5b8ff9;
        }

        .content {
          flex: 1;
          .title {
            font-weight: 500;
            margin-bottom: 4px;
          }
          .desc {
            font-size: 12px;
            color: #909399;
          }
        }
      }
    }
  }
  .progress-flow-panel {
    height: calc(100vh - 100px);
  }
}
</style>
