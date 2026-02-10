/*
 * @Author: Carlos-Chen 2663118046@qq.com
 * @Date: 2026-02-05 15:54:40
 * @Description: 
 */
import path from 'path'

/**
 * 是否是 TypeScript 类型声明文件
 * 例如：
 *  - xxx.d.ts
 *  - types.ts
 *  - *.type.ts / *.types.ts
 */
export function isTypeFile(file: string): boolean {
  const name = path.basename(file)

  return (
    name.endsWith('.d.ts') ||
    /\.types?\.(t|j)sx?$/.test(name) ||
    name === 'types.ts' ||
    name === 'type.ts'
  )
}

/**
 * 是否是 mock 文件
 * 常见于测试或本地调试
 */
export function isMockFile(file: string): boolean {
  return /__mocks__|\.mock\.(t|j)sx?$/.test(file)
}

/**
 * 是否是测试文件
 */
export function isTestFile(file: string): boolean {
  return (
    /\.test\.(t|j)sx?$/.test(file) ||
    /\.spec\.(t|j)sx?$/.test(file) ||
    /__tests__/.test(file)
  )
}
