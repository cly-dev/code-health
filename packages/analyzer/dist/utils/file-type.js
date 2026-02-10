"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isTypeFile = isTypeFile;
exports.isMockFile = isMockFile;
exports.isTestFile = isTestFile;
/*
 * @Author: Carlos-Chen 2663118046@qq.com
 * @Date: 2026-02-05 15:54:40
 * @Description:
 */
const path_1 = __importDefault(require("path"));
/**
 * 是否是 TypeScript 类型声明文件
 * 例如：
 *  - xxx.d.ts
 *  - types.ts
 *  - *.type.ts / *.types.ts
 */
function isTypeFile(file) {
    const name = path_1.default.basename(file);
    return (name.endsWith('.d.ts') ||
        /\.types?\.(t|j)sx?$/.test(name) ||
        name === 'types.ts' ||
        name === 'type.ts');
}
/**
 * 是否是 mock 文件
 * 常见于测试或本地调试
 */
function isMockFile(file) {
    return /__mocks__|\.mock\.(t|j)sx?$/.test(file);
}
/**
 * 是否是测试文件
 */
function isTestFile(file) {
    return (/\.test\.(t|j)sx?$/.test(file) ||
        /\.spec\.(t|j)sx?$/.test(file) ||
        /__tests__/.test(file));
}
