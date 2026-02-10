"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveImport = resolveImport;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];
function resolveImport(importer, source) {
    // 只处理相对路径
    if (!source.startsWith('.'))
        return null;
    const base = path_1.default.resolve(path_1.default.dirname(importer), source);
    // 1. 精确文件
    if (fs_1.default.existsSync(base) && fs_1.default.statSync(base).isFile()) {
        return base;
    }
    // 2. 补扩展名
    for (const ext of EXTENSIONS) {
        const file = base + ext;
        if (fs_1.default.existsSync(file))
            return file;
    }
    // 3. 目录 index
    if (fs_1.default.existsSync(base) && fs_1.default.statSync(base).isDirectory()) {
        for (const ext of EXTENSIONS) {
            const indexFile = path_1.default.join(base, 'index' + ext);
            if (fs_1.default.existsSync(indexFile))
                return indexFile;
        }
    }
    return null;
}
