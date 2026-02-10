
export interface GraphNode {
    id: string          // 唯一（绝对路径或 hash）
    label: string       // 文件名
    path: string        // 相对路径（用于筛选）
    score?: number      // usage score
  }
  
  export interface GraphEdge {
    source: string
    target: string
  }
  
  export interface DependencyGraph {
    nodes: GraphNode[]
    edges: GraphEdge[]
  }
  
  export interface GraphReportOptions {
    includePath?: string
    outputDir: string   // .code-health
    fileName?: string   // graph.html
  }
  