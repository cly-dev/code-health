import fs from 'fs'
import path from 'path'
import fastGlob from 'fast-glob'
import { AnalyzeOptions } from '../types/analyzer'
export type EntryKind = 'default' | 'convention' | 'user'
export interface EntryFile {
  path: string
  kind: EntryKind
}
const DEFAULT_ENTRIES = [
  'src/main.ts',
  'src/main.tsx',
  'src/index.ts',
  'src/index.tsx',
]

export function getEntryFiles(root: string): string[] {
  return DEFAULT_ENTRIES
    .map(p => path.resolve(root, p))
    .filter(p => fs.existsSync(p))
}

export function getConventionEntries(
  root: string,
  conventionDirs: string[] = []
): EntryFile[] {
  if (conventionDirs.length === 0) return []

  const patterns = conventionDirs.map(dir =>
    path.join(dir, '**/*.{ts,tsx,js,jsx}')
  )

  const files = fastGlob.sync(patterns, {
    cwd: root,
    absolute: true,
  })

  return files.map(file => ({
    path: file,
    kind: 'convention',
  }))
}

export function resolveEntryFiles(
  root: string,
  convention?:string[]
): string[] {
  const entries: EntryFile[] = []

  // 1️⃣ 默认入口（main / index）
  entries.push(
    ...getEntryFiles(root).map(p => ({
      path: p,
      kind: 'default' as const,
    }))
  )

  // 2️⃣ conventionDirs 入口
  if (convention?.length) {
    entries.push(
      ...getConventionEntries(root, convention)
    )
  }

  // 3️⃣ 去重（非常重要）
  const seen = new Set<string>()
  return entries.filter(e => {
    if (seen.has(e.path)) return false
    seen.add(e.path)
    return true
  }).map((item)=>item.path);
}
