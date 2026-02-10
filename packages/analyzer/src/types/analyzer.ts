/*
 * @Author: Carlos-Chen 2663118046@qq.com
 * @Date: 2026-02-05 11:22:51
 * @Description: 
 */
// packages/analyzer/src/types/analyzer.ts

export type Confidence = 'high' | 'medium' | 'low'

export interface UsageScoreDetail {
  total: number
  entryReachable: boolean
  importersCount: number
  entryImporters: number
  prodImporters: number
  testImporters: number
  penalties: string[]
}
/**
 * analyzer 对外的结果结构
 * CLI / IDE / CI 都依赖它
 */
export interface UnusedFileResult {
  file: string
  score: number
  confidence: 'high' | 'medium' | 'low'
  reason: string
  importers: string[]
  scoreDetail: UsageScoreDetail
}

/**
 * analyzer 的配置项（下一步会用到）
 */
export interface AnalyzeOptions {
  root: string
  extensions?: string[]
  entryFiles?: string[]
  ignore?: (string | RegExp)[]
  includeTests?: boolean
  convention?:string[]
}
