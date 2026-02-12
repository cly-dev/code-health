import { collectSourceFiles } from './collect-files'
import {  resolveEntryFiles } from './entry'
import {  buildDependencyGraphV2 } from './build-graph'
import { findUnusedFilesV2 } from './find-unused'
import { calculateConfidence } from '../confidence'
import { calculateUsageScore } from '../utils/usage-score'
import { markConventionFilesUsed } from '../utils/path'
import {AnalyzerTypes} from "@code-health/types";
import {log} from "@code-health/log";
import path from 'node:path'
import { generateDepend } from './generate-depend'




export function analyzeUnusedFiles(
  root: string,
  options: AnalyzerTypes.AnalyzeOptions = {}
): AnalyzerTypes.UnusedFileResult[] {
  // 根据配置获取入口文件
  const entryFiles = resolveEntryFiles(root,options.convention)
  
  // log(`文件入口:${entryFiles}`)
  // 根据配置收集所有源码文件
  const allFiles = collectSourceFiles(root, options)
  // 构建依赖图
  const graph=buildDependencyGraphV2(allFiles, options.aliases);
  /**
   * findUnusedFiles 只负责「可达性」
   */
  const unusedFiles = findUnusedFilesV2(entryFiles, graph)
  const conventionDirs = options.convention ?? []
  const realConventionDirs=conventionDirs.length >0?conventionDirs.map((pathItem:string)=>path.resolve(process.cwd(),pathItem)):[]
  // 排除用户配置在项目中，默认使用的文件
  const filteredUnusedFiles = markConventionFilesUsed(unusedFiles,realConventionDirs)
  log(`未使用的文件:${filteredUnusedFiles.join('\n')}`)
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
  const results: AnalyzerTypes.UnusedFileResult[] = []

  for (const file of filteredUnusedFiles) {
    const importers = importedByMap.get(file) ?? []

    const confidence = calculateConfidence({ file, importers })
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
