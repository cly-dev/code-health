import path from 'path'
import fs from 'fs'
import chalk from 'chalk'
import { UnusedFileResult } from '@code-health/analyzer'
import type {DependencyGraphData} from "@code-health/analyzer";

function colorScore(score: number) {
  if (score <= 10) return chalk.red(score.toString())
  if (score <= 25) return chalk.yellow(score.toString())
  return chalk.green(score.toString())
}

function colorConfidence(confidence: UnusedFileResult['confidence']) {
  if (confidence === 'high') return chalk.red('HIGH')
  if (confidence === 'medium') return chalk.yellow('MEDIUM')
  return chalk.gray('LOW')
}

export function printUnusedFilesToFile(
  results: UnusedFileResult[],
  outDir?: string,
  fileName = 'unused-files.txt'
) {
  const cwd = process.cwd()
  const dir = path.join(cwd, outDir ?? '.code-health')
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  const outPath = path.join(dir, fileName)

  if (results.length === 0) {
    fs.writeFileSync(outPath, '✅ No unused files found.\n')
    return
  }

  const sorted = [...results].sort((a, b) => a.score - b.score)

  let content = ''
  content += `❌ Unused files detected (${sorted.length}):\n\n`

  for (const item of sorted) {
    const relative = path.relative(cwd, item.file)

    content += `[${item.confidence.toUpperCase()}]  score: ${item.score}\n`
    content += `  ${relative}\n`

    if (item.importers.length > 0) {
      const importers = item.importers
        .map(f => path.relative(cwd, f))
        .join(', ')
      content += `  imported by: ${importers}\n`
    } else {
      content += '  imported by: none\n'
    }

    content += '\n'
  }

  content +=
    '⚠️  Files are sorted by usage score (lowest first).\n' +
    '    Red = safest to delete.\n'

  fs.writeFileSync(outPath, content, 'utf-8')
  return outPath
}


export function printDependJsonToReport(outDir:string,content:DependencyGraphData){
  fs.writeFileSync(outDir,JSON.stringify(content),'utf-8');
}