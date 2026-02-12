import path from 'path'
import {AnalyzerTypes} from "@code-health/types"
import { buildDependencyGraphV2 } from './build-graph'
import { collectSourceFiles } from './collect-files'
import { getEntryFiles } from './entry'

export const generateDepend = (
  root: string,
  options: AnalyzerTypes.AnalyzeOptions = {}
): AnalyzerTypes.DependencyGraphData => {
  const allFiles = collectSourceFiles(root, options)
  const graph = buildDependencyGraphV2(allFiles, options.aliases)

  const entryFiles = getEntryFiles(root)
  const conventionDirs = options.convention ?? []

  /**
   * 反向依赖索引：谁 import 了我
   */
  const importedByMap = new Map<string, string[]>()
  const edges: AnalyzerTypes.DependencyGraphData['edges'] = []

  for (const [from, deps] of graph.entries()) {
    for (const { dep, kind, source } of deps) {
      if (dep) {
        if (!importedByMap.has(dep)) {
          importedByMap.set(dep, [])
        }
        importedByMap.get(dep)!.push(from)
      }

      edges.push({
        from,
        to: dep,
        kind,
        source,
      })
    }
  }

  /**
   * 节点信息
   */
  const nodes: AnalyzerTypes.DependencyGraphData['nodes'] = []

  for (const file of graph.keys()) {
    const relativePath = path
      .relative(root, file)
      .replace(/\\/g, '/')

    const isConventionUsed = conventionDirs.some(dir =>
      relativePath === dir || relativePath.startsWith(dir + '/')
    )

    nodes.push({
      id:file,
      path: file,
      relativePath,
      isEntry: entryFiles.includes(file),
      isConventionUsed,
      importedBy: importedByMap.get(file) ?? [],
    })
  }

  return {
    nodes,
    edges,
    
  }
}