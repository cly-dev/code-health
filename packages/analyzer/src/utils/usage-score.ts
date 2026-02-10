/*
 * @Author: Carlos-Chen 2663118046@qq.com
 * @Date: 2026-02-05 15:53:11
 * @Description: 
 */
import { isMockFile, isTestFile, isTypeFile } from "./file-type"

export function calculateUsageScore(params: {
    file: string
    importers: string[]
    entryFiles: Set<string>
  }) {
    const { file, importers, entryFiles } = params
  
    let score = 0
    const detail = {
      total: 0,
      entryReachable: false,
      importersCount: importers.length,
      entryImporters: 0,
      prodImporters: 0,
      testImporters: 0,
      penalties: [] as string[],
    }
  
    if (entryFiles.has(file)) {
      score += 50
      detail.entryReachable = true
    }
  
    for (const importer of importers) {
      if (entryFiles.has(importer)) {
        score += 30
        detail.entryImporters++
      } else if (isTestFile(importer)) {
        score += 2
        detail.testImporters++
      } else {
        score += 10
        detail.prodImporters++
      }
    }
  
    if (isTypeFile(file)) {
      score -= 20
      detail.penalties.push('type-file')
    }
  
    if (isMockFile(file)) {
      score -= 10
      detail.penalties.push('mock-file')
    }
  
    detail.total = score
  
    return { score, detail }
  }
  