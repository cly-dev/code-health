import path from 'path'
import fs from 'fs'
import {CliTypes} from "@code-health/types";

export function loadConfig(cwd: string = process.cwd()): CliTypes.CodeHealthConfig {
  const configPath = path.join(cwd, '.code-health.js')
  if (fs.existsSync(configPath)) {
    const config = require(configPath)
    // 将别名路径解析为绝对路径
    if (config.aliases) {
      for (const key in config.aliases) {
        config.aliases[key] = path.resolve(cwd, config.aliases[key])
      }
    }
    return config
  }

  return {
    include: ['src'],
    exclude: ['node_modules', 'dist'],
    outDir: '.code-health',
    reportFile: 'unused-files.txt',
    htmlReport: true,
    convention:[],
    aliases: {
      '@': path.resolve(cwd, 'src')
    }
  }
}
