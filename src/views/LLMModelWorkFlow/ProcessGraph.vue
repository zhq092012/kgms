<template>
  <div class="container">
    <div id="graph-container"></div>
    <div class="legend">
      <div>流程执行说明：</div>
      <p>①双击节点开始执行选择的流程，中间如果退出当前操作，该流程视为未执行</p>
      <p>②当前流程未完成时,下次进入可以选择继续执行或开始新的流程</p>
      <div>颜色标识说明:</div>
      <div class="colors">
        <div><span class="not color"></span><span>未执行流程</span></div>
        <div><span class="curren color"></span><span>当前执行流程</span></div>
        <div><span class="finish color"></span><span>已执行流程</span></div>
        <div><span class="error color"></span><span>执行异常流程</span></div>
      </div>
    </div>
    <el-dialog
      v-model="dialogVisible"
      title="流程列表（执行中）"
      width="1400"
      :show-close="false"
      :close-on-click-modal="false"
    >
      <div>
        <TableWithPageNoCard
          :table-data="tableData"
          row-key="_id"
          ref="tabRef"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" reserve-selection :selectable="selectable" />
          <el-table-column header-align="center" align="center" prop="_id" label="ID"> </el-table-column>
          <el-table-column header-align="center" align="center" prop="state" label="状态" width="80">
            <template #default="scope">
              <span>{{ ProcessState[scope.row.state] }}</span>
            </template>
          </el-table-column>
          <el-table-column header-align="center" align="center" prop="current" label="当前流程" width="100">
          </el-table-column>
          <el-table-column header-align="center" align="left" prop="fileName" label="文件名称" width="350">
          </el-table-column>
          <el-table-column header-align="center" align="center" prop="graph.graphName" label="候选图谱名称">
          </el-table-column>
          <el-table-column header-align="center" align="center" prop="onto.ontoName" label="候选本体名称">
          </el-table-column>
        </TableWithPageNoCard>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="startNew">开始新流程</el-button>
          <el-button type="primary" @click="confimChoice"> 确认选择 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import {
  getCadidateGraphCount,
  getGraphProcessById,
  getGraphProcessList,
  isQualityCandidateKG,
  saveOrUpdateGraphProcess,
  updateProgressTemporaryTable,
} from '@/api/graph-apply'
import TableWithPageNoCard from '@/components/table/TableWithPageNoCard.vue'
import { useGraphApplyStore } from '@/store/modules/graph-apply'
import type { GraphProcess } from '@/types/graph-apply'
import { Graph, Shape } from '@antv/x6'
import { ElMessage, type TableInstance } from 'element-plus'
const router = useRouter()
const tabRef = ref<TableInstance>()
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
enum ProcessState {
  '未开始' = 0,
  '进行中' = 1,
  '已完成' = 2,
  '流程异常' = 3,
}
const selectable = (row: GraphProcess) => {
  return row.state !== ProcessState.已完成
}
const handleSelectionChange = (rows: GraphProcess[]) => {
  if (rows.length > 1) {
    const lastRow = rows.at(-1)
    tabRef.value?.clearSelection()
    // 确保 DOM 更新完再操作
    tabRef.value?.toggleRowSelection(lastRow, true)
  }
}
const startNew = () => {
  store.updateProcess({
    get_id: '',
    _id: '',
    state: 0,
    finished: [],
    current: [],
    notexecuted: [],
    next: [],
    graphId: -1,
    ontologyId: -1,
  })
  dialogVisible.value = false
}
const confimChoice = async () => {
  const countSelected = tabRef.value?.getSelectionRows().length
  if (!countSelected || countSelected < 1) {
    ElMessage.warning('没有选择数据')
    return
  }
  if (countSelected && countSelected > 1) {
    ElMessage.warning('请选择其中一条')
    return
  }
  const id = tabRef.value?.getSelectionRows()[0]._id
  const res = await getGraphProcessById(id)
  if (res.code === 200) {
    store.updateProcess(res.data)
    store.saveGraphAndOntology({
      graph: res.data.graph ?? { id: -1, graphName: '' },
      onto: res.data.onto ?? { id: -1, ontoName: '' },
    })
    markCell(res.data.finished, res.data.current)
    dialogVisible.value = false
  }
}
const store = useGraphApplyStore()

const dialogVisible = ref(false)
const tableData = ref<GraphProcess[]>([])
// #region 初始化画布
let graph: Graph

function initGraph() {
  graph = new Graph({
    container: document.getElementById('graph-container')!,
    grid: true,
    panning: true,
    interacting: {
      nodeMovable: false, // 禁止节点移动
      edgeMovable: false, // 禁止边移动
    },
    mousewheel: {
      enabled: true,
      zoomAtMousePosition: true,
      modifiers: 'ctrl',
      minScale: 0.5,
      maxScale: 3,
    },
    connecting: {
      router: 'manhattan',
      connector: {
        name: 'rounded',
        args: {
          radius: 8,
        },
      },
      anchor: 'center',
      connectionPoint: 'anchor',
      allowBlank: false,
      snap: {
        radius: 20,
      },
      createEdge() {
        return new Shape.Edge({
          attrs: {
            line: {
              stroke: '#A2B1C3',
              strokeWidth: 2,
              targetMarker: {
                name: 'block',
                width: 12,
                height: 8,
              },
            },
          },
          zIndex: 0,
        })
      },
      validateConnection({ targetMagnet }) {
        return !!targetMagnet
      },
    },
    highlighting: {
      magnetAdsorbed: {
        name: 'stroke',
        args: {
          attrs: {
            fill: '#5F95FF',
            stroke: '#5F95FF',
          },
        },
      },
    },
  })

  // 控制连接桩显示/隐藏
  const showPorts = (ports: NodeListOf<SVGElement>, show: boolean) => {
    for (let i = 0, len = ports.length; i < len; i += 1) {
      ports[i].style.visibility = show ? 'visible' : 'hidden'
    }
  }
  graph.on('node:mouseenter', () => {
    const container = document.getElementById('graph-container')!
    const ports = container.querySelectorAll('.x6-port-body') as NodeListOf<SVGElement>
    showPorts(ports, false)
  })
  graph.on('node:mouseleave', () => {
    const container = document.getElementById('graph-container')!
    const ports = container.querySelectorAll('.x6-port-body') as NodeListOf<SVGElement>
    showPorts(ports, false)
  })

  // 数据
  graph.fromJSON({
    cells: [
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '9be06d14-50a1-4d72-94b6-686697f00fa6',
        zIndex: 0,
        source: {
          cell: '开始',
          port: '5fa0d5c0-024d-409b-a86d-f00978dec386',
        },
        target: {
          cell: '知识抽取',
          port: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '288ace22-14d1-40ff-9b40-10a0af449644',
        zIndex: 0,
        source: {
          cell: '知识抽取',
          port: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
        },
        target: {
          cell: '文档抽取',
          port: '62b24a39-cf47-4568-bfe9-3d2e3f3de947',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: 'b8be87cd-56d1-445f-98ca-d797ac6fe652',
        zIndex: 0,
        source: {
          cell: '知识抽取',
          port: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
        },
        target: {
          cell: '数据库抽取',
          port: '62b24a39-cf47-4568-bfe9-3d2e3f3de947',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: 'd341e5af-d54b-46a5-95c2-66d4efe1c333',
        zIndex: 0,
        source: {
          cell: '知识抽取',
          port: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
        },
        target: {
          cell: 'dify抽取',
          port: '62b24a39-cf47-4568-bfe9-3d2e3f3de947',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '9769509f-7470-47d0-a4e8-56f838638f8e',
        zIndex: 0,
        source: {
          cell: '数据库抽取',
          port: 'cf437c38-ae1c-47f5-95e4-0a1c9c5c8625',
        },
        target: {
          cell: '抽取保存',
          port: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '606176c8-cefe-4f43-af3d-363822a951d2',
        zIndex: 0,
        source: {
          cell: '文档抽取',
          port: 'cf437c38-ae1c-47f5-95e4-0a1c9c5c8625',
        },
        target: {
          cell: '抽取保存',
          port: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: 'f932c845-3aef-4825-85ec-f9771331f544',
        zIndex: 0,
        source: {
          cell: 'dify抽取',
          port: 'cf437c38-ae1c-47f5-95e4-0a1c9c5c8625',
        },
        target: {
          cell: '抽取保存',
          port: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '8367bedf-2444-437c-b848-56cd6abb36b8',
        zIndex: 0,
        source: {
          cell: '抽取保存',
          port: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
        },
        target: {
          cell: '候选融合',
          port: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '5e362d47-8824-4ff6-9deb-a584198691d1',
        zIndex: 0,
        source: {
          cell: '候选融合',
          port: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
        },
        target: {
          cell: '判断候选图谱数量',
          port: 'e966a69a-8fea-4cc3-9760-4c2c246ac5e8',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '654687a1-9630-480b-815d-8838c0a8b38b',
        zIndex: 0,
        labels: [
          {
            attrs: {
              label: {
                text: '候选图谱数量>1',
              },
            },
          },
        ],
        source: {
          cell: '判断候选图谱数量',
          port: '860bb932-cf60-4033-a2f6-6e684895964f',
        },
        target: {
          cell: '融合候选图谱已质检',
          port: 'e966a69a-8fea-4cc3-9760-4c2c246ac5e8',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '3887d219-47b5-4786-8fb2-09a7ebfb1594',
        zIndex: 0,
        source: {
          cell: '候选图谱质检',
          port: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
        },
        target: {
          cell: '候选本体融合',
          port: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: 'e5bb9aaa-b181-4aad-a22b-bad5e6305caa',
        zIndex: 0,
        labels: [
          {
            attrs: {
              label: {
                text: '是',
              },
            },
          },
        ],
        source: {
          cell: '融合候选图谱已质检',
          port: '860bb932-cf60-4033-a2f6-6e684895964f',
        },
        target: {
          cell: '候选本体融合',
          port: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '7a3ec182-65e6-451d-aa77-f37b10008dca',
        zIndex: 0,
        labels: [
          {
            attrs: {
              label: {
                text: '否',
              },
            },
          },
        ],
        source: {
          cell: '融合候选图谱已质检',
          port: 'c4a8876e-d042-4c20-9e9b-36acdf3d929c',
        },
        target: {
          cell: '候选图谱质检',
          port: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: 'e869cfde-9be7-431c-84dd-96bd73237ff0',
        zIndex: 0,
        source: {
          cell: '候选本体融合',
          port: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
        },
        target: {
          cell: '候选图谱融合',
          port: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: 'b7b6b492-c496-43b1-9e91-691e2356797f',
        zIndex: 0,
        source: {
          cell: '候选融合更新',
          port: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
        },
        target: {
          cell: '核心融合',
          port: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '0783bbe7-0865-40a6-b3e5-3cdd4b91acff',
        zIndex: 0,
        labels: [
          {
            attrs: {
              label: {
                text: '候选图谱数量=1',
              },
            },
          },
        ],
        source: {
          cell: '判断候选图谱数量',
          port: 'e94cd18e-e38b-49a7-aaa4-2eeb0c03d2e5',
        },
        target: {
          cell: '核心融合',
          port: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '16b71235-0daf-41c5-9044-3a4ca295e533',
        zIndex: 0,
        source: {
          cell: '核心融合',
          port: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
        },
        target: {
          cell: '候选图谱是否质检',
          port: 'e94cd18e-e38b-49a7-aaa4-2eeb0c03d2e5',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: 'a418c4c8-50ca-4fbb-bfdb-6b80b54efae3',
        zIndex: 0,
        source: {
          cell: '核心本体融合',
          port: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
        },
        target: {
          cell: '核心图谱融合',
          port: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '479ed1b3-e51e-4a00-ab34-3141136cb5f0',
        zIndex: 0,
        source: {
          cell: '核心图谱融合',
          port: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
        },
        target: {
          cell: '核心图谱质检',
          port: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '7a2d40f5-cbb8-4c23-ad08-67d69bcc3c45',
        zIndex: 0,
        source: {
          cell: '核心图谱质检',
          port: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
        },
        target: {
          cell: '核心图谱展示',
          port: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '9ae0b86d-5db3-456e-8e48-01336c0e9f52',
        zIndex: 0,
        source: {
          cell: '候选融合后质检',
          port: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
        },
        target: {
          cell: '候选融合更新',
          port: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '000fa33a-4d29-41e9-b690-26fe98920b85',
        zIndex: 0,
        source: {
          cell: '抽取保存',
          port: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
        },
        target: {
          cell: '候选本体/候选图谱',
          port: '05debeca-22c4-42db-bb57-dbe00b66a469',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '81761329-f9db-4bf8-acd2-27d495e6f964',
        zIndex: 0,
        source: {
          cell: '候选融合更新',
          port: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
        },
        target: {
          cell: '候选本体/候选图谱',
          port: '1e6bb0c9-9db0-47ee-a7a3-9768cbec5f1f',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '09e188e3-686e-43de-8a80-2dd737d24ef6',
        zIndex: 0,
        labels: [
          {
            attrs: {
              label: {
                text: '否',
              },
            },
          },
        ],
        source: {
          cell: '候选图谱是否质检',
          port: 'e966a69a-8fea-4cc3-9760-4c2c246ac5e8',
        },
        target: {
          cell: '质检候选图谱',
          port: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '5bc70fc4-7fe2-492f-aa5c-cff900826be5',
        zIndex: 0,
        source: {
          cell: '质检候选图谱',
          port: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
        },
        target: {
          cell: '核心本体融合',
          port: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: 'f0f39469-7102-439b-bf66-a9e8b50d572e',
        zIndex: 0,
        labels: [
          {
            attrs: {
              label: {
                text: '是',
              },
            },
          },
        ],
        source: {
          cell: '候选图谱是否质检',
          port: 'c4a8876e-d042-4c20-9e9b-36acdf3d929c',
        },
        target: {
          cell: '核心本体融合',
          port: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '5963104f-599e-4414-8843-7432276b7cb3',
        zIndex: 0,
        source: {
          cell: '候选图谱融合',
          port: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
        },
        target: {
          cell: '候选融合后质检',
          port: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
        },
      },
      {
        shape: 'edge',
        attrs: {
          line: {
            stroke: '#A2B1C3',
            targetMarker: {
              name: 'block',
              width: 12,
              height: 8,
            },
          },
        },
        id: '7dc09c3b-5b6b-4e17-9647-d321d9d74d43',
        zIndex: 0,
        labels: [
          {
            attrs: {
              label: {
                text: '候选图谱数量<1',
              },
            },
          },
        ],
        source: {
          cell: '判断候选图谱数量',
          port: 'c4a8876e-d042-4c20-9e9b-36acdf3d929c',
        },
        target: {
          cell: '知识抽取',
          port: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
        },
      },
      {
        position: {
          x: -110,
          y: -320,
        },
        size: {
          width: 66,
          height: 36,
        },
        attrs: {
          text: {
            text: '开始',
          },
          body: {
            rx: 20,
            ry: 26,
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: 'aaa433b3-4241-499d-950d-40382c367b8f',
            },
            {
              group: 'right',
              id: '22caa406-1063-4a85-aa5c-7709d56a9e2c',
            },
            {
              group: 'bottom',
              id: '5fa0d5c0-024d-409b-a86d-f00978dec386',
            },
            {
              group: 'left',
              id: '9d265b68-f76a-4e0f-ba69-c07b8e7575b3',
            },
          ],
        },
        id: '开始',
        zIndex: 1,
      },
      {
        position: {
          x: -110,
          y: -230,
        },
        size: {
          width: 66,
          height: 36,
        },
        attrs: {
          text: {
            text: '知识抽取',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '知识抽取',
        zIndex: 2,
      },
      {
        position: {
          x: -294,
          y: -134,
        },
        size: {
          width: 120,
          height: 40,
        },
        attrs: {
          text: {
            text: '数据库抽取',
          },
          body: {
            rx: 6,
            ry: 6,
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '62b24a39-cf47-4568-bfe9-3d2e3f3de947',
            },
            {
              group: 'right',
              id: '66fbe934-5939-4286-8151-39733dc5f818',
            },
            {
              group: 'bottom',
              id: 'cf437c38-ae1c-47f5-95e4-0a1c9c5c8625',
            },
            {
              group: 'left',
              id: '6ba2b37d-8112-4cb4-95c8-d53a1f80b5b2',
            },
          ],
        },
        id: '数据库抽取',
        zIndex: 3,
      },
      {
        position: {
          x: -110,
          y: -134,
        },
        size: {
          width: 66,
          height: 36,
        },
        attrs: {
          text: {
            text: '文档抽取',
          },
          body: {
            rx: 6,
            ry: 6,
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '62b24a39-cf47-4568-bfe9-3d2e3f3de947',
            },
            {
              group: 'right',
              id: '66fbe934-5939-4286-8151-39733dc5f818',
            },
            {
              group: 'bottom',
              id: 'cf437c38-ae1c-47f5-95e4-0a1c9c5c8625',
            },
            {
              group: 'left',
              id: '6ba2b37d-8112-4cb4-95c8-d53a1f80b5b2',
            },
          ],
        },
        id: '文档抽取',
        zIndex: 4,
      },
      {
        position: {
          x: 65,
          y: -134,
        },
        size: {
          width: 100,
          height: 40,
        },
        attrs: {
          text: {
            text: 'dify抽取',
          },
          body: {
            rx: 6,
            ry: 6,
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '62b24a39-cf47-4568-bfe9-3d2e3f3de947',
            },
            {
              group: 'right',
              id: '66fbe934-5939-4286-8151-39733dc5f818',
            },
            {
              group: 'bottom',
              id: 'cf437c38-ae1c-47f5-95e4-0a1c9c5c8625',
            },
            {
              group: 'left',
              id: '6ba2b37d-8112-4cb4-95c8-d53a1f80b5b2',
            },
          ],
        },
        id: 'dify抽取',
        zIndex: 5,
      },
      {
        position: {
          x: -110,
          y: -50,
        },
        size: {
          width: 66,
          height: 36,
        },
        attrs: {
          text: {
            text: '抽取保存',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '抽取保存',
        zIndex: 6,
      },
      {
        position: {
          x: 216,
          y: 134.00000000000006,
        },
        size: {
          width: 180,
          height: 36,
        },
        attrs: {
          text: {
            text: '候选本体/候选图谱',
          },
          body: {
            refPoints: '10,0 40,0 30,20 0,20',
          },
        },
        visible: true,
        shape: 'custom-polygon',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '05debeca-22c4-42db-bb57-dbe00b66a469',
            },
            {
              group: 'right',
              id: '263ce76d-48d2-412f-9cb2-da5b7dc1b565',
            },
            {
              group: 'bottom',
              id: '1e6bb0c9-9db0-47ee-a7a3-9768cbec5f1f',
            },
            {
              group: 'left',
              id: '3b008bc6-2fb7-4a58-bcd1-c13108d5e092',
            },
          ],
        },
        id: '候选本体/候选图谱',
        zIndex: 7,
      },
      {
        position: {
          x: -110,
          y: 36,
        },
        size: {
          width: 66,
          height: 36,
        },
        attrs: {
          text: {
            text: '候选融合',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '候选融合',
        zIndex: 9,
      },
      {
        position: {
          x: -167,
          y: 134.00000000000006,
        },
        size: {
          width: 180,
          height: 60,
        },
        attrs: {
          text: {
            text: '判断候选图谱数量',
          },
          body: {
            refPoints: '0,10 10,0 20,10 10,20',
          },
        },
        visible: true,
        shape: 'custom-polygon',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: 'e966a69a-8fea-4cc3-9760-4c2c246ac5e8',
            },
            {
              group: 'right',
              id: 'c4a8876e-d042-4c20-9e9b-36acdf3d929c',
            },
            {
              group: 'bottom',
              id: '860bb932-cf60-4033-a2f6-6e684895964f',
            },
            {
              group: 'left',
              id: 'e94cd18e-e38b-49a7-aaa4-2eeb0c03d2e5',
            },
          ],
        },
        id: '判断候选图谱数量',
        zIndex: 10,
      },
      {
        position: {
          x: -172,
          y: 268,
        },
        size: {
          width: 190,
          height: 50,
        },
        attrs: {
          text: {
            text: '融合候选图谱已质检',
          },
          body: {
            refPoints: '0,10 10,0 20,10 10,20',
          },
        },
        visible: true,
        shape: 'custom-polygon',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: 'e966a69a-8fea-4cc3-9760-4c2c246ac5e8',
            },
            {
              group: 'right',
              id: 'c4a8876e-d042-4c20-9e9b-36acdf3d929c',
            },
            {
              group: 'bottom',
              id: '860bb932-cf60-4033-a2f6-6e684895964f',
            },
            {
              group: 'left',
              id: 'e94cd18e-e38b-49a7-aaa4-2eeb0c03d2e5',
            },
          ],
        },
        id: '融合候选图谱已质检',
        zIndex: 11,
      },
      {
        position: {
          x: 50,
          y: 330,
        },
        size: {
          width: 90,
          height: 40,
        },
        attrs: {
          text: {
            text: '候选图谱质检',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '候选图谱质检',
        zIndex: 12,
      },
      {
        position: {
          x: -127,
          y: 382,
        },
        size: {
          width: 100,
          height: 40,
        },
        attrs: {
          text: {
            text: '候选本体融合',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '候选本体融合',
        zIndex: 13,
      },
      {
        position: {
          x: -132,
          y: 478,
        },
        size: {
          width: 110,
          height: 40,
        },
        attrs: {
          text: {
            text: '候选图谱融合',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '候选图谱融合',
        zIndex: 14,
      },
      {
        position: {
          x: 30,
          y: 478,
        },
        size: {
          width: 110,
          height: 40,
        },
        attrs: {
          text: {
            text: '候选融合后质检',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '候选融合后质检',
        zIndex: 15,
      },
      {
        position: {
          x: 190,
          y: 478,
        },
        size: {
          width: 100,
          height: 40,
        },
        attrs: {
          text: {
            text: '候选融合更新',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '候选融合更新',
        zIndex: 16,
      },
      {
        position: {
          x: 190,
          y: 568,
        },
        size: {
          width: 100,
          height: 40,
        },
        attrs: {
          text: {
            text: '核心融合',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '核心融合',
        zIndex: 17,
      },
      {
        position: {
          x: 350,
          y: 558,
        },
        size: {
          width: 170,
          height: 60,
        },
        attrs: {
          text: {
            text: '候选图谱是否质检',
          },
          body: {
            refPoints: '0,10 10,0 20,10 10,20',
          },
        },
        visible: true,
        shape: 'custom-polygon',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: 'e966a69a-8fea-4cc3-9760-4c2c246ac5e8',
            },
            {
              group: 'right',
              id: 'c4a8876e-d042-4c20-9e9b-36acdf3d929c',
            },
            {
              group: 'bottom',
              id: '860bb932-cf60-4033-a2f6-6e684895964f',
            },
            {
              group: 'left',
              id: 'e94cd18e-e38b-49a7-aaa4-2eeb0c03d2e5',
            },
          ],
        },
        id: '候选图谱是否质检',
        zIndex: 18,
      },
      {
        position: {
          x: 940,
          y: 370,
        },
        size: {
          width: 100,
          height: 40,
        },
        attrs: {
          text: {
            text: '核心图谱质检',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '核心图谱质检',
        zIndex: 19,
      },
      {
        position: {
          x: 760,
          y: 370,
        },
        size: {
          width: 100,
          height: 40,
        },
        attrs: {
          text: {
            text: '核心图谱融合',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '核心图谱融合',
        zIndex: 20,
      },
      {
        position: {
          x: 380,
          y: 382,
        },
        size: {
          width: 110,
          height: 40,
        },
        attrs: {
          text: {
            text: '质检候选图谱',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '质检候选图谱',
        zIndex: 21,
      },
      {
        position: {
          x: 1086,
          y: 370,
        },
        size: {
          width: 100,
          height: 40,
        },
        attrs: {
          text: {
            text: '核心图谱展示',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '核心图谱展示',
        zIndex: 22,
      },
      {
        position: {
          x: 600,
          y: 370,
        },
        size: {
          width: 90,
          height: 40,
        },
        attrs: {
          text: {
            text: '核心本体融合',
          },
        },
        visible: true,
        shape: 'custom-rect',
        ports: {
          groups: {
            top: {
              position: 'top',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            right: {
              position: 'right',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
            left: {
              position: 'left',
              attrs: {
                circle: {
                  r: 4,
                  magnet: true,
                  stroke: '#5F95FF',
                  strokeWidth: 1,
                  fill: '#fff',
                  style: {
                    visibility: 'hidden',
                  },
                },
              },
            },
          },
          items: [
            {
              group: 'top',
              id: '7ffa3354-6fc2-4c39-9371-f06bcbb4e9d9',
            },
            {
              group: 'right',
              id: 'bcb74581-ef3b-472a-a330-9a9ed74585e1',
            },
            {
              group: 'bottom',
              id: '3aea369d-6166-4ada-8d41-4e97e3a1d693',
            },
            {
              group: 'left',
              id: 'fbaaa93f-1795-4870-8375-2176a79b9edc',
            },
          ],
        },
        id: '核心本体融合',
        zIndex: 23,
      },
    ],
  })
  graph.translate(500, 300)
  graph.scale(0.8, 0.8)
  //事件
  graph.on('node:dblclick', ({ node }) => {
    handleProcess(node.id)
  })
}

async function handleProcess(nodeName: string) {
  if (store.process.current.length && !store.process.current.includes(nodeName)) {
    ElMessage.warning('请按流程顺序执行')
    return
  }
  switch (nodeName) {
    case '开始':
      const res = await saveOrUpdateGraphProcess({
        state: ProcessState.进行中,
        finished: ['开始', '知识抽取'],
        current: ['数据库抽取', '文档抽取', 'dify抽取'],
        notexecuted: [],
        next: [],
        graphId: -1,
        ontologyId: -1,
      })
      if (res.code === 200) {
        markCell(['开始', '知识抽取'], ['数据库抽取', '文档抽取', 'dify抽取'])
      }
      store.updateProcess({
        _id: res.data,
        state: ProcessState.进行中,
        finished: ['开始', '知识抽取'],
        current: ['数据库抽取', '文档抽取', 'dify抽取'],
      })
      break
    case '数据库抽取':
      router.push({
        name: 'DBKGExtract',
      })

      break
    case '文档抽取':
      router.push({
        name: 'FileExtractResult',
      })
      break
    case 'dify抽取':
      await updateProgressTemporaryTable(store.process._id!)
      router.push({
        name: 'GraphDifyExtract',
      })
      break
    case '候选融合':
      router.push({
        name: 'GraphBlend',
      })
      break
    case '判断候选图谱数量':
      const res3 = await getCadidateGraphCount()
      if (res3.code === 200) {
        if (res3.data > 1) {
          const res2 = await saveOrUpdateGraphProcess({
            _id: store.process._id,
            state: ProcessState.进行中,
            finished: [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
            ],
            current: ['融合候选图谱已质检'],
            notexecuted: [],
            next: [],
            graphId: -1,
            ontologyId: -1,
            graph: store.processGraphAndOnto?.graph,
            onto: store.processGraphAndOnto?.onto,
          })
          if (res2.code === 200) {
            markCell(
              [
                '开始',
                '知识抽取',
                '数据库抽取',
                '文档抽取',
                'dify抽取',
                '抽取保存',
                '候选融合',
                '候选本体/候选图谱',
                '判断候选图谱数量',
              ],
              ['融合候选图谱已质检']
            )

            store.updateProcess({
              state: ProcessState.进行中,
              finished: [
                '开始',
                '知识抽取',
                '数据库抽取',
                '文档抽取',
                'dify抽取',
                '抽取保存',
                '候选融合',
                '候选本体/候选图谱',
                '判断候选图谱数量',
              ],
              current: ['融合候选图谱已质检'],
            })
          }
        }
        if (res3.data === 1) {
          const res2 = await saveOrUpdateGraphProcess({
            _id: store.process._id,
            state: ProcessState.进行中,
            finished: [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
              '候选图谱质检',
              '候选本体融合',
              '候选图谱融合',
              '候选融合后质检',
              '候选融合更新',
            ],
            current: ['核心融合'],
            notexecuted: [],
            next: [],
            graphId: -1,
            ontologyId: -1,

            graph: store.processGraphAndOnto?.graph,
            onto: store.processGraphAndOnto?.onto,
          })
          if (res2.code === 200) {
            markCell(
              [
                '开始',
                '知识抽取',
                '数据库抽取',
                '文档抽取',
                'dify抽取',
                '抽取保存',
                '候选本体/候选图谱',
                '判断候选图谱数量',
                '融合候选图谱已质检',
                '候选图谱质检',
                '候选本体融合',
                '候选图谱融合',
                '候选融合后质检',
                '候选融合更新',
              ],
              ['核心融合']
            )
            store.updateProcess({
              state: ProcessState.进行中,
              finished: [
                '开始',
                '知识抽取',
                '数据库抽取',
                '文档抽取',
                'dify抽取',
                '抽取保存',
                '候选本体/候选图谱',
                '判断候选图谱数量',
                '融合候选图谱已质检',
                '候选图谱质检',
                '候选本体融合',
                '候选图谱融合',
                '候选融合后质检',
                '候选融合更新',
              ],
              current: ['核心融合'],
            })
          }
        }
      }
      break
    case '融合候选图谱已质检':
      const res7 = await isQualityCandidateKG(store.process.graphId)
      if (res7.code === 200) {
        if (res7.data) {
          await saveOrUpdateGraphProcess({
            _id: store.process._id,
            state: ProcessState.进行中,
            finished: [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
            ],
            current: ['候选本体融合'],
            notexecuted: [],
            next: [],
            graphId: -1,
            ontologyId: -1,

            graph: store.processGraphAndOnto?.graph,
            onto: store.processGraphAndOnto?.onto,
          })
          markCell(
            [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
            ],
            ['候选本体融合']
          )
          store.updateProcess({
            state: ProcessState.进行中,
            finished: [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
            ],
            current: ['候选本体融合'],
          })
        } else {
          await saveOrUpdateGraphProcess({
            _id: store.process._id,
            state: ProcessState.进行中,
            finished: [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
            ],
            current: ['候选图谱质检'],
            notexecuted: [],
            next: [],
            graphId: -1,
            ontologyId: -1,

            graph: store.processGraphAndOnto?.graph,
            onto: store.processGraphAndOnto?.onto,
          })
          markCell(
            [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
            ],
            ['候选图谱质检']
          )
          store.updateProcess({
            state: ProcessState.进行中,
            finished: [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
            ],
            current: ['候选图谱质检'],
          })
        }
      }

      break
    case '候选图谱质检':
      router.push({
        name: 'GraphQuality',
      })
      break
    case '候选本体融合':
      router.push({
        name: 'CoreOntology',
      })
      break
    case '候选图谱融合':
      router.push({
        name: 'GraphBlend',
      })
      break

    case '候选融合后质检':
      router.push({
        name: 'GraphQuality',
      })
      break
    case '候选融合更新':
      await saveOrUpdateGraphProcess({
        _id: store.process._id,
        state: ProcessState.进行中,
        finished: [
          '开始',
          '知识抽取',
          '数据库抽取',
          '文档抽取',
          'dify抽取',
          '抽取保存',
          '候选融合',
          '候选本体/候选图谱',
          '判断候选图谱数量',
          '融合候选图谱已质检',
          '候选图谱质检',
          '候选本体融合',
          '候选图谱融合',
          '候选融合后质检',
          '候选融合更新',
        ],
        current: ['核心融合'],
        notexecuted: [],
        next: [],
        graphId: -1,
        ontologyId: -1,

        graph: store.processGraphAndOnto?.graph,
        onto: store.processGraphAndOnto?.onto,
      })
      store.updateProcess({
        state: ProcessState.进行中,
        finished: [
          '开始',
          '知识抽取',
          '数据库抽取',
          '文档抽取',
          'dify抽取',
          '抽取保存',
          '候选融合',
          '候选本体/候选图谱',
          '判断候选图谱数量',
          '融合候选图谱已质检',
          '候选图谱质检',
          '候选本体融合',
          '候选图谱融合',
          '候选融合后质检',
          '候选融合更新',
        ],
        current: ['核心融合'],
      })
      markCell(
        [
          '开始',
          '知识抽取',
          '数据库抽取',
          '文档抽取',
          'dify抽取',
          '抽取保存',
          '候选融合',
          '候选本体/候选图谱',
          '判断候选图谱数量',
          '融合候选图谱已质检',
          '候选图谱质检',
          '候选本体融合',
          '候选图谱融合',
          '候选融合后质检',
          '候选融合更新',
        ],
        ['核心融合']
      )

      break
    case '核心融合':
      await saveOrUpdateGraphProcess({
        _id: store.process._id,
        state: ProcessState.进行中,
        finished: [
          '开始',
          '知识抽取',
          '数据库抽取',
          '文档抽取',
          'dify抽取',
          '抽取保存',
          '候选融合',
          '候选本体/候选图谱',
          '判断候选图谱数量',
          '融合候选图谱已质检',
          '候选图谱质检',
          '候选本体融合',
          '候选图谱融合',
          '候选融合后质检',
          '候选融合更新',
          '核心融合',
        ],
        current: ['候选图谱是否质检'],
        notexecuted: [],
        next: [],
        graphId: -1,
        ontologyId: -1,

        graph: store.processGraphAndOnto?.graph,
        onto: store.processGraphAndOnto?.onto,
      })
      store.updateProcess({
        state: ProcessState.进行中,
        finished: [
          '开始',
          '知识抽取',
          '数据库抽取',
          '文档抽取',
          'dify抽取',
          '抽取保存',
          '候选融合',
          '候选本体/候选图谱',
          '判断候选图谱数量',
          '融合候选图谱已质检',
          '候选图谱质检',
          '候选本体融合',
          '候选图谱融合',
          '候选融合后质检',
          '候选融合更新',
          '核心融合',
        ],
        current: ['候选图谱是否质检'],
      })
      markCell(
        [
          '开始',
          '知识抽取',
          '数据库抽取',
          '文档抽取',
          'dify抽取',
          '抽取保存',
          '候选融合',
          '候选本体/候选图谱',
          '判断候选图谱数量',
          '融合候选图谱已质检',
          '候选图谱质检',
          '候选本体融合',
          '候选图谱融合',
          '候选融合后质检',
          '候选融合更新',
          '核心融合',
        ],
        ['候选图谱是否质检']
      )

      break
    case '候选图谱是否质检':
      const res6 = await isQualityCandidateKG(store.process.graphId)
      if (res6.code === 200) {
        if (res6.data) {
          await saveOrUpdateGraphProcess({
            _id: store.process._id,
            state: ProcessState.进行中,
            finished: [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
              '候选图谱质检',
              '候选本体融合',
              '候选图谱融合',
              '候选融合后质检',
              '候选融合更新',
              '核心融合',
              '候选图谱是否质检',
            ],
            current: ['核心本体融合'],
            notexecuted: [],
            next: [],
            graphId: -1,
            ontologyId: -1,

            graph: store.processGraphAndOnto?.graph,
            onto: store.processGraphAndOnto?.onto,
          })
          store.updateProcess({
            state: ProcessState.进行中,
            finished: [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
              '候选图谱质检',
              '候选本体融合',
              '候选图谱融合',
              '候选融合后质检',
              '候选融合更新',
              '核心融合',
              '候选图谱是否质检',
            ],
            current: ['核心本体融合'],
          })
          markCell(
            [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
              '候选图谱质检',
              '候选本体融合',
              '候选图谱融合',
              '候选融合后质检',
              '候选融合更新',
              '核心融合',
              '候选图谱是否质检',
            ],
            ['核心本体融合']
          )
        } else {
          await saveOrUpdateGraphProcess({
            _id: store.process._id,
            state: ProcessState.进行中,
            finished: [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
              '候选图谱质检',
              '候选本体融合',
              '候选图谱融合',
              '候选融合后质检',
              '候选融合更新',
              '核心融合',
              '候选图谱是否质检',
            ],
            current: ['质检候选图谱'],
            notexecuted: [],
            next: [],
            graphId: -1,
            ontologyId: -1,

            graph: store.processGraphAndOnto?.graph,
            onto: store.processGraphAndOnto?.onto,
          })
          store.updateProcess({
            state: ProcessState.进行中,
            finished: [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
              '候选图谱质检',
              '候选本体融合',
              '候选图谱融合',
              '候选融合后质检',
              '候选融合更新',
              '核心融合',
              '候选图谱是否质检',
            ],
            current: ['质检候选图谱'],
          })
          markCell(
            [
              '开始',
              '知识抽取',
              '数据库抽取',
              '文档抽取',
              'dify抽取',
              '抽取保存',
              '候选融合',
              '候选本体/候选图谱',
              '判断候选图谱数量',
              '融合候选图谱已质检',
              '候选图谱质检',
              '候选本体融合',
              '候选图谱融合',
              '候选融合后质检',
              '候选融合更新',
              '核心融合',
              '候选图谱是否质检',
            ],
            ['质检候选图谱']
          )
        }
      }
      break
    case '质检候选图谱':
      router.push({
        name: 'GraphQuality',
      })
      break
    case '核心本体融合':
      router.push({
        name: 'CoreOntology',
      })
      break
    case '核心图谱融合':
      router.push({
        name: 'CoreKGBlendNew',
      })
      break
    case '核心图谱质检':
      router.push({
        name: 'CoreKGQuality',
      })
      break
    default:
      break
  }
}
enum ColorEnum {
  errors = '#ff0000',
  finished = '#67c23a',
  current = '#e6a23c',
}
function markCell(finished: string[], current: string[]) {
  finished.forEach((cellName) => {
    const start = graph.getCellById(cellName) // 替换为你的节点 ID
    start.attr('body/fill', ColorEnum.finished) // 修改背景色为红色
  })
  current.forEach((cellName) => {
    const start = graph.getCellById(cellName) // 替换为你的节点 ID
    start.attr('body/fill', ColorEnum.current) // 修改背景色为红色
  })
}
// #endregion

const ports = {
  groups: {
    top: {
      position: 'top',
      attrs: {
        circle: {
          r: 4,
          magnet: true,
          stroke: '#5F95FF',
          strokeWidth: 1,
          fill: '#fff',
          style: {
            visibility: 'hidden',
          },
        },
      },
    },
    right: {
      position: 'right',
      attrs: {
        circle: {
          r: 4,
          magnet: true,
          stroke: '#5F95FF',
          strokeWidth: 1,
          fill: '#fff',
          style: {
            visibility: 'hidden',
          },
        },
      },
    },
    bottom: {
      position: 'bottom',
      attrs: {
        circle: {
          r: 4,
          magnet: true,
          stroke: '#5F95FF',
          strokeWidth: 1,
          fill: '#fff',
          style: {
            visibility: 'hidden',
          },
        },
      },
    },
    left: {
      position: 'left',
      attrs: {
        circle: {
          r: 4,
          magnet: true,
          stroke: '#5F95FF',
          strokeWidth: 1,
          fill: '#fff',
          style: {
            visibility: 'hidden',
          },
        },
      },
    },
  },
  items: [
    {
      group: 'top',
    },
    {
      group: 'right',
    },
    {
      group: 'bottom',
    },
    {
      group: 'left',
    },
  ],
}

Graph.registerNode(
  'custom-rect',
  {
    inherit: 'rect',
    width: 66,
    height: 36,
    attrs: {
      body: {
        strokeWidth: 1,
        stroke: '#5F95FF',
        fill: '#EFF4FF',
      },
      text: {
        fontSize: 14,
        fill: '#262626',
      },
    },
    ports: { ...ports },
  },
  true
)

Graph.registerNode(
  'custom-polygon',
  {
    inherit: 'polygon',
    width: 66,
    height: 36,
    attrs: {
      body: {
        strokeWidth: 1,
        stroke: '#5F95FF',
        fill: '#EFF4FF',
      },
      text: {
        fontSize: 14,
        fill: '#262626',
      },
    },
    ports: {
      ...ports,
      items: [
        {
          group: 'top',
        },
        {
          group: 'bottom',
        },
      ],
    },
  },
  true
)

Graph.registerNode(
  'custom-circle',
  {
    inherit: 'circle',
    width: 45,
    height: 45,
    attrs: {
      body: {
        strokeWidth: 1,
        stroke: '#5F95FF',
        fill: '#EFF4FF',
      },
      text: {
        fontSize: 12,
        fill: '#262626',
      },
    },
    ports: { ...ports },
  },
  true
)

Graph.registerNode(
  'custom-image',
  {
    inherit: 'rect',
    width: 52,
    height: 52,
    markup: [
      {
        tagName: 'rect',
        selector: 'body',
      },
      {
        tagName: 'image',
      },
      {
        tagName: 'text',
        selector: 'label',
      },
    ],
    attrs: {
      body: {
        stroke: '#5F95FF',
        fill: '#5F95FF',
      },
      image: {
        width: 26,
        height: 26,
        refX: 13,
        refY: 16,
      },
      label: {
        refX: 3,
        refY: 2,
        textAnchor: 'left',
        textVerticalAnchor: 'top',
        fontSize: 12,
        fill: '#fff',
      },
    },
    ports: { ...ports },
  },
  true
)

async function getListProcess() {
  const res = await getGraphProcessList()
  if (res.code === 200) {
    if (res.data.length) {
      tableData.value = res.data
      if (tableData.value.length) {
        dialogVisible.value = true
      }
    }
  }
}
onMounted(() => {
  initGraph()
  if (!store.process._id) {
    getListProcess()
  } else {
    markCell(store.process.finished, store.process.current)
  }
})
</script>
<style lang="scss" scoped>
.container {
  background: #fff;
  height: calc(100vh - 80px);
  display: grid;
  grid-template-columns: 1fr 200px;

  #graph-container {
    height: 100%;
    width: 100%;
  }
  .legend {
    color: #333;
    padding: 10px;
    text-align: left;
    font-size: 14px;
    .colors {
      font-size: 12px;
      padding-top: 20px;
      .color {
        display: inline-block;
        width: 10px;
        height: 10px;
        margin-right: 5px;
      }
      .not {
        background: #5f95ff;
      }
      .curren {
        background: #e6a23c;
      }
      .finish {
        background: #67c23a;
      }
      .error {
        background: #f56c6c;
      }
    }
  }
}
</style>
