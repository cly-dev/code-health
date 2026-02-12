import { ParsedImport } from '../types/analyzer';
/**
 * 构建项目的文件依赖图（Dependency Graph）
 *
 * 图结构说明：
 * - key   ：当前文件的绝对路径
 * - value ：该文件直接依赖的「本地文件绝对路径」集合
 *
 * 示例：
 * {
 *   '/src/a.ts' => Set(['/src/b.ts', '/src/c.ts']),
 *   '/src/b.ts' => Set(['/src/c.ts'])
 * }
 *
 * ⚠️ 只关注「文件之间的静态依赖关系」
 * - 不包含 node_modules
 * - 不处理动态 import / require
 */
export declare function buildDependencyGraph(files: string[], aliases?: Record<string, string>): Map<string, Set<string>>;
type GraphSetType = {
    dep: string;
    kind: ParsedImport['kind'];
    source: string;
};
export declare function buildDependencyGraphV2(files: string[], aliases?: Record<string, string>): Map<string, Set<GraphSetType>>;
export {};
