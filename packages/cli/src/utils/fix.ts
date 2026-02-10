import fs from 'fs'
import path from 'path'
import chalk from 'chalk'
import { UnusedFileResult } from '@code-health/analyzer'

const OUTPUT_DIR = '.code-health'
const REMOVE_FILE = 'remove.txt'

export function generateFixList(results: UnusedFileResult[]) {
  const candidates = results.filter(
    r => r.confidence === 'high' && r.score <= 10
  )

  if (candidates.length === 0) {
    console.log(chalk.green('\n✅ No files eligible for auto-fix.'))
    return
  }

  const projectRoot = process.cwd()
  const outputDir = path.join(projectRoot, OUTPUT_DIR)
  const outputFile = path.join(outputDir, REMOVE_FILE)

  // 1️⃣ 确保目录存在
  fs.mkdirSync(outputDir, { recursive: true })

  // 2️⃣ 写入相对路径，方便人工确认
  const content = candidates
    .map(r => path.relative(projectRoot, r.file))
    .join('\n')

  fs.writeFileSync(outputFile, content, 'utf-8')

  console.log(
    chalk.yellow(
      `\n📝 Removal list generated: ${path.join(OUTPUT_DIR, REMOVE_FILE)}`
    )
  )
}
