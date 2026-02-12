#!/usr/bin/env node
import { runScan } from './commands/scan'
const [, , command] = process.argv
switch (command) {
  case 'scan':
    runScan()
    break
  default:
    console.log(`
          Usage:
            code-health scan [--fix]

          Options:
            --fix   Generate removal list for safe-to-delete files
      `)
}
