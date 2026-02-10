import path from 'path'

export function filterFiles(files: string[], includePath?: string) {
  if (!includePath) return files
  const normalizedInclude = path.resolve(includePath)
  return files.filter(f => f.startsWith(normalizedInclude))
}
