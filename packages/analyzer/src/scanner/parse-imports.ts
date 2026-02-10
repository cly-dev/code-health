
import fs from 'fs'
import { parse } from '@babel/parser'
import traverse from '@babel/traverse'
import * as t from '@babel/types'
/**
 * 从指定文件中解析所有「静态依赖声明」
 * 
 * 支持：
 * 1. ES Module import 语法
 *    import xxx from 'module'
 * 2. CommonJS require 语法
 *    const xxx = require('module')
 *
 * ❌ 不处理动态 import / require（例如 require(variable)）
 *
 * @param file 需要分析的文件绝对路径
 * @returns 该文件中引用到的模块路径数组（原始字符串）
 */
export function parseImports(file: string): string[] {
  const code = fs.readFileSync(file, 'utf-8')

  /**
   * 使用 @babel/parser 将代码转换成 AST
   * 
   * sourceType: 'module'
   *  - 允许使用 ES Module 语法
   * plugins:
   *  - typescript：支持 TS / TSX
   *  - jsx：支持 React JSX
   */
  const ast = parse(code, {
    sourceType: 'module',
    plugins: ['typescript', 'jsx'],
  })
 // 用于收集所有 import / require 的模块路径
  const imports: string[] = []

   /**
   * 遍历 AST
   */
   traverse(ast, {
    /**
     * 处理 ES Module 的 import 声明
     * 示例：
     *   import React from 'react'
     *   import './index.css'
     */
    ImportDeclaration(path) {
      imports.push(path.node.source.value)
    },

    /**
     * 处理 CommonJS 的 require 调用
     * 示例：
     *   const fs = require('fs')
     */
    CallExpression(path) {
      // 只处理 require(...) 这种形式
      if (
        path.node.callee.type === 'Identifier' &&
        path.node.callee.name === 'require'
      ) {
        const arg = path.node.arguments[0]

        // 只处理字符串字面量形式的 require
        // require(variable) 这种情况直接忽略
        if (arg && arg.type === 'StringLiteral') {
          imports.push(arg.value)
        }
      }
    },
  })

  // 返回当前文件中解析到的所有依赖
  return imports
}


export interface ParsedImport {
  source: string | null
  kind: 'static' | 'dynamic' | 'wildcard'
}

export function parseImportsV2(file: string): ParsedImport[] {
  const code = fs.readFileSync(file, 'utf-8')

  const ast = parse(code, {
    sourceType: 'module',
    plugins: ['typescript', 'jsx'],
  })

  const imports: ParsedImport[] = []

  traverse(ast, {
    /**
     * import xxx from 'module'
     */
    ImportDeclaration(path) {
      imports.push({
        source: path.node.source.value,
        kind: 'static',
      })
    },

    /**
     * require(...)
     */
    CallExpression(path) {
      const { callee, arguments: args } = path.node

      // require('xxx')
      if (
        t.isIdentifier(callee, { name: 'require' }) &&
        args.length === 1
      ) {
        const arg = args[0]

        if (t.isStringLiteral(arg)) {
          imports.push({
            source: arg.value,
            kind: 'static',
          })
        } else {
          // require(variable)
          imports.push({
            source: null,
            kind: 'wildcard',
          })
        }
        return
      }

      /**
       * dynamic(() => import(...))
       */
      if (t.isIdentifier(callee, { name: 'dynamic' }) && args.length > 0) {
        const fn = args[0]
        if (
          t.isArrowFunctionExpression(fn) ||
          t.isFunctionExpression(fn)
        ) {
          traverse(
            fn.body,
            {
              Import(inner) {
                const parent = inner.parent
                if (
                  t.isCallExpression(parent) &&
                  parent.arguments.length === 1
                ) {
                  const arg = parent.arguments[0]
                  if (t.isStringLiteral(arg)) {
                    imports.push({
                      source: arg.value,
                      kind: 'dynamic',
                    })
                  } else {
                    imports.push({
                      source: null,
                      kind: 'wildcard',
                    })
                  }
                }
              },
            },
            path.scope,
            path.state,
            path
          )
        }
      }
    },

    /**
     * import(...)
     */
    Import(path) {
      const parent = path.parent
      if (t.isCallExpression(parent) && parent.arguments.length === 1) {
        const arg = parent.arguments[0]
        if (t.isStringLiteral(arg)) {
          imports.push({
            source: arg.value,
            kind: 'dynamic',
          })
        } else {
          // import(variable)
          imports.push({
            source: null,
            kind: 'wildcard',
          })
        }
      }
    },
  })

  return imports
}
