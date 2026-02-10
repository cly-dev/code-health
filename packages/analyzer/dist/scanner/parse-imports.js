"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseImports = parseImports;
exports.parseImportsV2 = parseImportsV2;
const fs_1 = __importDefault(require("fs"));
const parser_1 = require("@babel/parser");
const traverse_1 = __importDefault(require("@babel/traverse"));
const t = __importStar(require("@babel/types"));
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
function parseImports(file) {
    const code = fs_1.default.readFileSync(file, 'utf-8');
    /**
     * 使用 @babel/parser 将代码转换成 AST
     *
     * sourceType: 'module'
     *  - 允许使用 ES Module 语法
     * plugins:
     *  - typescript：支持 TS / TSX
     *  - jsx：支持 React JSX
     */
    const ast = (0, parser_1.parse)(code, {
        sourceType: 'module',
        plugins: ['typescript', 'jsx'],
    });
    // 用于收集所有 import / require 的模块路径
    const imports = [];
    /**
    * 遍历 AST
    */
    (0, traverse_1.default)(ast, {
        /**
         * 处理 ES Module 的 import 声明
         * 示例：
         *   import React from 'react'
         *   import './index.css'
         */
        ImportDeclaration(path) {
            imports.push(path.node.source.value);
        },
        /**
         * 处理 CommonJS 的 require 调用
         * 示例：
         *   const fs = require('fs')
         */
        CallExpression(path) {
            // 只处理 require(...) 这种形式
            if (path.node.callee.type === 'Identifier' &&
                path.node.callee.name === 'require') {
                const arg = path.node.arguments[0];
                // 只处理字符串字面量形式的 require
                // require(variable) 这种情况直接忽略
                if (arg && arg.type === 'StringLiteral') {
                    imports.push(arg.value);
                }
            }
        },
    });
    // 返回当前文件中解析到的所有依赖
    return imports;
}
function parseImportsV2(file) {
    const code = fs_1.default.readFileSync(file, 'utf-8');
    const ast = (0, parser_1.parse)(code, {
        sourceType: 'module',
        plugins: ['typescript', 'jsx'],
    });
    const imports = [];
    (0, traverse_1.default)(ast, {
        /**
         * import xxx from 'module'
         */
        ImportDeclaration(path) {
            imports.push({
                source: path.node.source.value,
                kind: 'static',
            });
        },
        /**
         * require(...)
         */
        CallExpression(path) {
            const { callee, arguments: args } = path.node;
            // require('xxx')
            if (t.isIdentifier(callee, { name: 'require' }) &&
                args.length === 1) {
                const arg = args[0];
                if (t.isStringLiteral(arg)) {
                    imports.push({
                        source: arg.value,
                        kind: 'static',
                    });
                }
                else {
                    // require(variable)
                    imports.push({
                        source: null,
                        kind: 'wildcard',
                    });
                }
                return;
            }
            /**
             * dynamic(() => import(...))
             */
            if (t.isIdentifier(callee, { name: 'dynamic' }) && args.length > 0) {
                const fn = args[0];
                if (t.isArrowFunctionExpression(fn) ||
                    t.isFunctionExpression(fn)) {
                    (0, traverse_1.default)(fn.body, {
                        Import(inner) {
                            const parent = inner.parent;
                            if (t.isCallExpression(parent) &&
                                parent.arguments.length === 1) {
                                const arg = parent.arguments[0];
                                if (t.isStringLiteral(arg)) {
                                    imports.push({
                                        source: arg.value,
                                        kind: 'dynamic',
                                    });
                                }
                                else {
                                    imports.push({
                                        source: null,
                                        kind: 'wildcard',
                                    });
                                }
                            }
                        },
                    }, path.scope, path.state, path);
                }
            }
        },
        /**
         * import(...)
         */
        Import(path) {
            const parent = path.parent;
            if (t.isCallExpression(parent) && parent.arguments.length === 1) {
                const arg = parent.arguments[0];
                if (t.isStringLiteral(arg)) {
                    imports.push({
                        source: arg.value,
                        kind: 'dynamic',
                    });
                }
                else {
                    // import(variable)
                    imports.push({
                        source: null,
                        kind: 'wildcard',
                    });
                }
            }
        },
    });
    return imports;
}
