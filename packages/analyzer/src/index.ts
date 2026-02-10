import { collectSourceFiles } from './scanner/collect-files'
import { getEntryFiles, resolveEntryFiles } from './scanner/entry'
import {  buildDependencyGraphV2 } from './scanner/build-graph'
import { findUnusedFilesV2 } from './scanner/find-unused'
import type { UnusedFileResult } from './types/analyzer'
import { calculateConfidence } from './confidence'
import { calculateUsageScore } from './utils/usage-score'
import { markConventionFilesUsed } from './utils/path'
import {log} from "@code-health/log";
import path from 'node:path'

export type { UnusedFileResult } from './types/analyzer'


export interface AnalyzeOptions {
  include?: string | string[]
  exclude?: string | string[]
  aliases?: Record<string, string>
  convention?: string[]
}

export function analyzeUnusedFiles(
  root: string,
  options: AnalyzeOptions = {}
): UnusedFileResult[] {
  // 根据配置获取入口文件
  const entryFiles = resolveEntryFiles(root,options.convention)
  // log(`文件入口:${entryFiles}`)
  // 根据配置收集所有源码文件
  const allFiles = collectSourceFiles(root, options)

  // 构建依赖图
  const graph=buildDependencyGraphV2(allFiles, options.aliases);
  // const logList:any[]=[]
  // for (const [file, deps] of graph.entries()) {
  //   for (const { dep, kind } of deps) {
  //     logList.push(`path:${file},${dep},${kind}`);
  //   }
  // }
  // log(`这是我使用的依赖情况:${logList.join('\n')}`)

  /**
   * findUnusedFiles 只负责「可达性」
   */
  const unusedFiles = findUnusedFilesV2(entryFiles, graph)
  const conventionDirs = options.convention ?? []
  const realConventionDirs=conventionDirs.length >0?conventionDirs.map((pathItem:string)=>path.resolve(process.cwd(),pathItem)):[]
  // log(`我是需要排除的目录:${realConventionDirs.join('\n')}`)
  log(`未使用的文件:${unusedFiles.join('\n')}`)
  // 排除用户配置在项目中，默认使用的文件
  const filteredUnusedFiles = markConventionFilesUsed(unusedFiles,realConventionDirs)
  log(filteredUnusedFiles.join('\n'));
  /**
   * 构建反向依赖（谁 import 了我）
   */
  const importedByMap = new Map<string, string[]>()
  for (const [from, deps] of graph.entries()) {
    for (const dep of deps) {
      if (!importedByMap.has(dep['dep'])) {
        importedByMap.set(dep['dep'], [])
      }
      importedByMap.get(dep['dep'])!.push(from)
    }
  }

  /**
   * analyzer：加工 scanner 的结果
   */
  const results: UnusedFileResult[] = []

  for (const file of filteredUnusedFiles) {
    const importers = importedByMap.get(file) ?? []

    const confidence = calculateConfidence({ file, importers })

    // MVP 阶段：低置信度不报，避免误伤
    if (confidence === 'low') continue

    const { score, detail } = calculateUsageScore({
      file,
      importers,
      entryFiles: new Set(entryFiles),
    })

    results.push({
      file,
      score,
      confidence,
      importers,
      scoreDetail: detail,
      reason:
        confidence === 'high'
          ? 'Very low usage score'
          : 'Limited usage detected',
    })
  }

  return results
}
