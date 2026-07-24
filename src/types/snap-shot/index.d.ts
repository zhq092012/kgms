import type { INode, IEdge, ICombo, NodeConfig, EdgeConfig, ComboConfig } from "@antv/g6"


/**
 * 快照类型
 */
export interface Isnapshot {
  id?: number
  name: string
  thumbnail: string
  create_time?: string
  update_time?: string
  data: {
    nodes?: Partial<NodeConfig>[]
    edges?: Partial<EdgeConfig>[]
    combos?: Partial<ComboConfig>[]
  }
}

