import {AnalyzerTypes} from "@code-health/types"

export function findUnusedFiles(
  entryFiles: string[],
  graph: Map<string, Set<string>>
): string[] {
  const visited = new Set<string>()
  const effectiveEntries =
  entryFiles.length > 0
    ? entryFiles
    : [...graph.keys()]
  function dfs(file: string) {
    if (visited.has(file)) return
    visited.add(file)
    graph.get(file)?.forEach(dfs)
  }

  effectiveEntries.forEach(dfs)

  return [...graph.keys()].filter(f => !visited.has(f))
}

export function findUnusedFilesV2(
  entryFiles: string[],
  graph: Map<
    string,
    Set<{ dep: string; kind: AnalyzerTypes.ParsedImport['kind'] }>
  >
): string[] {
  if(entryFiles.length===0)return[]
  const visited = new Set<string>()
  /**
   * DFS：只展开 static / dynamic
   */
  
  function dfs(file: string) {
    if (visited.has(file)) return
    visited.add(file)

    const deps = graph.get(file)
    if (!deps) return

    for (const { dep, kind } of deps) {
      if (kind === 'wildcard') continue
      dfs(dep)
    }
  }

  // 1️⃣ 从入口文件开始遍历
  entryFiles.forEach(dfs)
  /**
   * 2️⃣ 二次兜底：
   * 只要一个文件包含 wildcard import，
   * 就强制认为它是「已使用」
   */
  for (const [file, deps] of graph.entries()) {
    for (const { kind } of deps) {
      if (kind === 'wildcard') {
        visited.add(file)
        break
      }
    }
  }

  /**
   * 3️⃣ 未被访问到的文件才是真正 unused
   */
  return [...graph.keys()].filter(file => !visited.has(file))
}