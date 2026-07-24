import { getProjectById, getProjectLayout, getProjectList } from '@/api/graph-manage'
import type {
  IProjectDetail,
  IProject,
  IProjectLayout,
  ThemeGraphQuestionRecord,
  GraphProcess,
} from '@/types/graph-apply'
import { defineStore } from 'pinia'

interface State {
  project_id: number
  project: IProjectDetail | null
  projectList: IProject[]
  projectLayout: IProjectLayout | null
  page: number
  page_size: number
  total: number
  taskId?: number
  themeGraphQuestionRecord: ThemeGraphQuestionRecord[]
  equipment: {
    id: string
    name: string
  }
  // process
  process: GraphProcess
  processGraphAndOnto: {
    graph: {
      id: number
      graphName: string
    }
    onto: {
      id: number
      ontoName: string
    }
  } | null
}
export const useGraphApplyStore = defineStore('graph-apply', {
  state: (): State => {
    return {
      project_id: -1,
      page: 1,
      page_size: 10,
      total: 0,
      project: null,
      projectList: [],
      projectLayout: null,
      taskId: 0,
      themeGraphQuestionRecord: [],
      equipment: {
        id: '',
        name: '',
      },
      process: {
        get_id: '',
        _id: '',
        state: 0,
        finished: [],
        current: [],
        notexecuted: [],
        next: [],
        graphId: -1,
        ontologyId: -1,
      },
      processGraphAndOnto: null,
    }
  },
  getters: {
    hasOntology(): boolean {
      if (this.project?.ontology_list && this.project?.ontology_list.length > 0) {
        return true
      }
      return false
    },
  },
  actions: {
    updateProcess(process: Partial<GraphProcess>) {
      this.process = Object.assign(this.process, process)
    },
    //获取项目详情
    async getProjectById(id: number) {
      const _project = await getProjectById({ project_id: id })
      if (_project) {
        this.project = _project.data
      }
    },
    // 获取项目列表
    async getProjectList(query: { name: string }) {
      const _projectList = await getProjectList(query, this.page, this.page_size)
      if (_projectList) {
        this.total = _projectList.count ?? 0
        this.projectList = _projectList.data
      }
    },
    // 获取项目布局
    async getProjectLayout(query: { project_id: number }) {
      const _layout = await getProjectLayout(query)
      if (_layout) {
        this.projectLayout = _layout.data
      }
    },
    // 设置当前项目Id
    async setCurrentProjectId(project_id: number) {
      this.project_id = project_id
    },
    // 设置任务Id
    async setCurrentTaskId(taskId: number) {
      this.taskId = taskId
    },
    // 保存主题图谱问答记录
    async saveThemeGraphQuestionRecord(record: ThemeGraphQuestionRecord) {
      this.themeGraphQuestionRecord.push(record)
    },
    // 保存选择的飞机信息
    async saveEquipment(planeData: { id: string; name: string }) {
      this.equipment = planeData
    },
    // 保存图谱和本体数据
    saveGraphAndOntology(
      graphAndOnto: {
        graph: {
          id: number
          graphName: string
        }
        onto: {
          id: number
          ontoName: string
        }
      } | null
    ) {
      this.processGraphAndOnto = graphAndOnto
    },
  },
  persist: {
    storage: localStorage,
    pick: [
      'project',
      'project_id',
      'taskId',
      'themeGraphQuestionRecord',
      'inferencedSixtuples',
      'equipment',
      'processGraphAndOnto',
    ],
  },
})
