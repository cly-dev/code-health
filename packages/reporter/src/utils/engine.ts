import type { RenderGraph } from "./graph"
export function writeCytoscapeElements(graph: RenderGraph) {
    const nodes = graph.nodes.map(node => ({
      data: {
        id: node.id,
        label: node.label,
        depth: node.depth,
        inDegree: node.inDegree,
        outDegree: node.outDegree,
        isEntry: node.isEntry
      }
    }))
  
    const edges = graph.edges.map(edge => ({
      data: {
        id: edge.id,
        source: edge.source,
        target: edge.target
      }
    }))
  
    return [...nodes, ...edges]
  }
  