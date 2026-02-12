import { analyzeUnusedFiles, generateDepend } from '@code-health/analyzer'
import { printDependJsonToReport, printUnusedFilesToFile } from '../utils/output'
import { generateFixList } from '../utils/fix'
import { loadConfig } from '../utils/loadConfig';
import path from 'node:path';

export function runScan() {
  const cwd = process.cwd()
  const args = process.argv.slice(2)
  const config = loadConfig()
  const options={
    exclude: config.exclude,
    include: config.include,
    aliases: config.aliases,
    convention:config.convention,
  }
  const results = analyzeUnusedFiles(cwd,options)
  const {edges,nodes}=  generateDepend(cwd,options)
  const outputPath = path.resolve(
    __dirname,
    '../../../reporter/public/data/latest.json'
  )
  printDependJsonToReport(outputPath,{edges,nodes})
  printUnusedFilesToFile(results,config.outDir)
  if (args.includes('--fix')) {
    generateFixList(results)
  }
}
