import type { AnalyzerTypes } from '@code-health/types'

export interface Graph {
    nodes: Map<string, AnalyzerTypes.DependencyGraphData['nodes'][number]>
    forward: Map<string, string[]>
    reverse: Map<string, string[]>
    inDegree: Map<string, number>
    outDegree: Map<string, number>
    entries: string[]
}

export function buildGraph(data: AnalyzerTypes.DependencyGraphData): Graph {
    const nodesMap = new Map<string, AnalyzerTypes.DependencyGraphData['nodes'][number]>()

    const forward = new Map<string, string[]>()
    const reverse = new Map<string, string[]>()

    const inDegree = new Map<string, number>()
    const outDegree = new Map<string, number>()

    const entries: string[] = []

    // ----------------------------
    // 初始化节点
    // ----------------------------
    for (const node of data.nodes) {
        nodesMap.set(node.id, node)

        forward.set(node.id, [])
        reverse.set(node.id, [])

        inDegree.set(node.id, 0)
        outDegree.set(node.id, 0)

        if (node.isEntry || node.isConventionUsed) {
            entries.push(node.id)
        }
    }

    // ----------------------------
    // 构建邻接表
    // ----------------------------
    for (const edge of data.edges) {
        const { from, to } = edge
        if (to) {
            // 防御：跳过非法边
            if (!nodesMap.has(from) || !nodesMap.has(to)) {
                continue
            }

            forward.get(from)!.push(to)
            reverse.get(to)!.push(from)

            outDegree.set(from, outDegree.get(from)! + 1)
            inDegree.set(to, inDegree.get(to)! + 1)
        }
    }

    return {
        nodes: nodesMap,
        forward,
        reverse,
        inDegree,
        outDegree,
        entries
    }
}

export interface RenderGraph {
    meta: RenderGraphMeta
    nodes: RenderNode[]
    edges: RenderEdge[]
  }
  
  export interface RenderGraphMeta {
    totalNodes: number
    totalEdges: number
    maxDepth: number
    generatedAt: number
  }
  
  export interface RenderNode {
    // 唯一标识
    id: string
  
    // 展示信息
    label: string
    relativePath: string
    absolutePath?: string
  
    // 结构属性
    depth: number
    inDegree: number
    outDegree: number
    isEntry: boolean
    isLeaf: boolean
  
    // 分析属性
    isCircular?: boolean
    circularGroupId?: string
    impactCount?: number
  
    // UI 状态
    isFocused?: boolean
    isHighlighted?: boolean
    isDimmed?: boolean
  }
  
  export interface RenderEdge {
    id: string
  
    source: string
    target: string
  
    // 结构属性
    kind?: 'static' | 'dynamic'
    depth: number
  
    // 分析属性
    isCircular?: boolean
  
    // UI 状态
    isHighlighted?: boolean
  }
  export function extractSubGraph(
    graph: Graph,
    entryIds?:string[]
  ): RenderGraph {
  
  
    const visited = new Set<string>()
    const edgeSet = new Set<string>()
  
    const resultNodes: RenderNode[] = []
    const resultEdges: RenderEdge[] = []
  
    const entries = entryIds?.length
      ? entryIds
      : graph.entries
  
    const queue: { id: string; depth: number }[] = []
  
    for (const entry of entries) {
      queue.push({ id: entry, depth: 0 })
    }
  
    let currentMaxDepth = 0
  
    while (queue.length) {
      const { id, depth } = queue.shift()!
  
      if (visited.has(id)) continue
    //   if (visited.size >= maxNodes) break
    //   if (depth > maxDepth) continue
  
      const node = graph.nodes.get(id)
      if (!node) continue
  
      visited.add(id)
  
      currentMaxDepth = Math.max(currentMaxDepth, depth)
  
      const neighbors = graph.forward.get(id) || []
  
      const outDegree = graph.outDegree.get(id) || 0
      const inDegree = graph.inDegree.get(id) || 0
  
      resultNodes.push({
        id,
        label: node.relativePath || id,
        relativePath: node.relativePath,
        absolutePath: node.path,
  
        depth,
        inDegree,
        outDegree,
  
        isEntry: !!(node.isEntry || node.isConventionUsed),
        isLeaf: outDegree === 0,
  
        // 预留字段
        isCircular: false,
        impactCount: 0,
  
        isFocused: false,
        isHighlighted: false,
        isDimmed: false
      })
  
      // 不再展开下一层
    //   if (depth === maxDepth) continue
  
      for (const next of neighbors) {
        const edgeId = `${id}→${next}`
  
        if (!edgeSet.has(edgeId)) {
          edgeSet.add(edgeId)
  
          resultEdges.push({
            id: edgeId,
            source: id,
            target: next,
            depth: depth + 1,
            kind: 'static',
            isCircular: false,
            isHighlighted: false
          })
        }
  
        if (!visited.has(next)) {
          queue.push({
            id: next,
            depth: depth + 1
          })
        }
      }
    }
  
    return {
      meta: {
        totalNodes: resultNodes.length,
        totalEdges: resultEdges.length,
        maxDepth: currentMaxDepth,
        generatedAt: Date.now()
      },
      nodes: resultNodes,
      edges: resultEdges
    }
  }