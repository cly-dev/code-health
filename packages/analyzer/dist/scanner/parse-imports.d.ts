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
export declare function parseImports(file: string): string[];
export interface ParsedImport {
    source: string | null;
    kind: 'static' | 'dynamic' | 'wildcard';
}
export declare function parseImportsV2(file: string): ParsedImport[];
