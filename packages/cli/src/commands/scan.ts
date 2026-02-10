import { analyzeUnusedFiles } from '@code-health/analyzer'
import { printUnusedFilesToFile } from '../utils/output'
import { generateFixList } from '../utils/fix'
import { loadConfig } from '../utils/loadConfig';
export function runScan() {
  const cwd = process.cwd()
  const args = process.argv.slice(2)
  const config = loadConfig()
  const results = analyzeUnusedFiles(cwd, {
    exclude: config.exclude,
    include: config.include,
    aliases: config.aliases,
    convention:config.convention,
  })
  printUnusedFilesToFile(results,config.outDir)
  if (args.includes('--fix')) {
    generateFixList(results)
  }
}
