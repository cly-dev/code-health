import path from 'path'
import { generateHtml } from './html'
import { filterFiles } from './utils'

export interface GraphNode {
  id: string
}

export interface GraphLink {
  source: string
  target: string
}

export interface GraphData {
  nodes: GraphNode[]
  links: GraphLink[]
}

export function buildGraphData(
  results: { file: string; importers: string[] }[],
  includePath?: string
): GraphData {
  const filtered = filterFiles(results.map(r => r.file), includePath)

  const nodes: GraphNode[] = filtered.map(f => ({ id: path.basename(f) }))

  const links: GraphLink[] = []

  for (const r of results) {
    const from = path.basename(r.file)
    for (const imp of r.importers) {
      if (!filtered.includes(imp)) continue
      const to = path.basename(imp)
      links.push({ source: to, target: from })
    }
  }

  return { nodes, links }
}

export function writeGraph(results: { file: string; importers: string[] }[], outDir?: string, includePath?: string) {
  const graphData = buildGraphData(results, includePath)
  if (!outDir) outDir = path.join(process.cwd(), '.code-health')
  if (!require('fs').existsSync(outDir)) require('fs').mkdirSync(outDir, { recursive: true })
  generateHtml(graphData, outDir)
}
