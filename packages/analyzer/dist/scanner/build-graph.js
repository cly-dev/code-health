"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildDependencyGraph = buildDependencyGraph;
exports.buildDependencyGraphV2 = buildDependencyGraphV2;
const parse_imports_1 = require("./parse-imports");
const path_1 = require("../utils/path");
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
function buildDependencyGraph(files, aliases) {
    /**
     * 依赖图
     * Map<文件路径, 该文件依赖的文件集合>
     */
    const graph = new Map();
    // 遍历项目中所有可分析的文件
    for (const file of files) {
        /**
         * 解析当前文件中的 import / require 语句
         * 返回的是原始模块路径字符串（如 './a', '@/utils/b'）
         */
        const imports = (0, parse_imports_1.parseImports)(file);
        /**
         * 存储当前文件解析并成功解析到的「真实文件路径」
         */
        const resolved = new Set();
        // 逐个处理 import 源
        for (const source of imports) {
            /**
             * 将 import 源解析为真实文件路径
             *
             * resolveImport 会处理：
             * - 相对路径（./ ../）
             * - alias / tsconfig paths
             * - 自动补全扩展名（.ts .tsx .js 等）
             *
             * 返回 null 表示：
             * - node_modules 依赖
             * - 或无法解析的路径
             */
            const dep = (0, path_1.resolveImport)(file, source, aliases);
            // 只收集成功解析到的本地文件依赖
            if (dep) {
                resolved.add(dep);
            }
        }
        // 将当前文件及其依赖关系加入依赖图
        graph.set(file, resolved);
    }
    // 返回完整的依赖图
    return graph;
}
function buildDependencyGraphV2(files, aliases) {
    /**
     * 依赖图
     * Map<文件路径, 该文件依赖的文件集合>
     */
    const graph = new Map();
    // 遍历项目中所有可分析的文件
    for (const file of files) {
        /**
         * 解析当前文件中的 import / require 语句
         * 返回的是原始模块路径字符串（如 './a', '@/utils/b'）
         */
        const imports = (0, parse_imports_1.parseImportsV2)(file);
        /**
         * 存储当前文件解析并成功解析到的「真实文件路径」
         */
        const resolved = new Set();
        // 逐个处理 import 源
        for (const sourceItem of imports) {
            /**
             * 将 import 源解析为真实文件路径
             *
             * resolveImport 会处理：
             * - 相对路径（./ ../）
             * - alias / tsconfig paths
             * - 自动补全扩展名（.ts .tsx .js 等）
             *
             * 返回 null 表示：
             * - node_modules 依赖
             * - 或无法解析的路径
             */
            const { source, kind } = sourceItem;
            if (source) {
                const dep = (0, path_1.resolveImport)(file, source, aliases);
                // 只收集成功解析到的本地文件依赖
                if (dep) {
                    resolved.add({
                        dep,
                        kind,
                        source,
                    });
                }
            }
        }
        // 将当前文件及其依赖关系加入依赖图
        graph.set(file, resolved);
    }
    // 返回完整的依赖图
    return graph;
}
