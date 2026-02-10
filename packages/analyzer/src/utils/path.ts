// utils/path.ts
import path from 'path'
import fs from 'fs'

export interface AliasConfig {
  prefix: string
  target: string
}

export const defaultAliases: AliasConfig[] = [
  {
    prefix: '@/',
    target: 'src/',
  },
]

const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.json']

function tryResolveFile(filePath: string): string | null {
  // 1. 精确命中
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    return filePath
  }

  // 2. 自动补后缀
  for (const ext of EXTENSIONS) {
    const full = filePath + ext
    if (fs.existsSync(full)) return full
  }

  // 3. index 文件
  for (const ext of EXTENSIONS) {
    const full = path.join(filePath, `index${ext}`)
    if (fs.existsSync(full)) return full
  }

  return null
}

/**
 * source -> absolute file path
 * @param importer 当前文件路径
 * @param source import 路径
 * @param aliases 别名对象，如 { "@": "src" }
 */
export function resolveImport(
  importer: string,
  source: string,
  aliases?: Record<string, string> | AliasConfig[]
): string | null {
  // 1️⃣ 相对路径
  if (source.startsWith('.')) {
    const base = path.dirname(importer)
    return tryResolveFile(path.resolve(base, source))
  }

  // 2️⃣ alias 路径
  let aliasList: AliasConfig[] = []

  if (Array.isArray(aliases)) {
    // 已经是 AliasConfig[]
    aliasList = aliases
  } else if (aliases && typeof aliases === 'object') {
    // 对象形式转换成 AliasConfig[]
    aliasList = Object.entries(aliases).map(([prefix, target]) => {
      // 确保 prefix 以 / 结尾
      const key = prefix.endsWith('/') ? prefix : prefix + '/'
      // 确保 target 以 / 结尾
      const val = target.endsWith('/') ? target : target + '/'
      return { prefix: key, target: val }
    })
  } else {
    aliasList = defaultAliases
  }

  for (const alias of aliasList) {
    if (source.startsWith(alias.prefix)) {
      const relative = source.replace(alias.prefix, alias.target)
      const absolute = path.resolve(process.cwd(), relative)
      return tryResolveFile(absolute)
    }
  }

  // 3️⃣ node_modules / 外部依赖（忽略）
  return null
}

export function markConventionFilesUsed(
  unusedFiles: string[],
  conventionDirs: string[]
) {
  return unusedFiles.filter(file => {
    // 如果文件在约定目录下，则标记为已使用，不返回到 unusedFiles
    for (const dir of conventionDirs) {
      if (file.startsWith(dir)) {
        return false
      }
    }
    return true
  })
}