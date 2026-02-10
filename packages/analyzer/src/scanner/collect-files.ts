
import glob from 'fast-glob'
interface CollectConfig {
  include?: string | string[]
  exclude?: string | string[]
}
export function collectSourceFiles(root: string,config: CollectConfig = {}): string[] {
  const includePatterns = Array.isArray(config.include)
    ? config.include
    : config.include
      ? [config.include]
      : ['src']

  const excludePatterns = Array.isArray(config.exclude)
    ? config.exclude
    : config.exclude
      ? ['node_modules', 'dist', '.git', '.pnpm',...config.exclude]
      : ['node_modules', 'dist', '.git', '.pnpm']
  const ignore = excludePatterns.map(p => `**/${p}/**`)

  return glob.sync(includePatterns.map(p => `${p}/**/*.{ts,tsx,js,jsx}`), {
    cwd: root,
    absolute: true,
    ignore,
  })
}
