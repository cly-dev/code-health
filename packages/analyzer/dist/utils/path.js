"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultAliases = void 0;
exports.resolveImport = resolveImport;
exports.markConventionFilesUsed = markConventionFilesUsed;
// utils/path.ts
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
exports.defaultAliases = [
    {
        prefix: '@/',
        target: 'src/',
    },
];
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.json'];
function tryResolveFile(filePath) {
    // 1. 精确命中
    if (fs_1.default.existsSync(filePath) && fs_1.default.statSync(filePath).isFile()) {
        return filePath;
    }
    // 2. 自动补后缀
    for (const ext of EXTENSIONS) {
        const full = filePath + ext;
        if (fs_1.default.existsSync(full))
            return full;
    }
    // 3. index 文件
    for (const ext of EXTENSIONS) {
        const full = path_1.default.join(filePath, `index${ext}`);
        if (fs_1.default.existsSync(full))
            return full;
    }
    return null;
}
/**
 * source -> absolute file path
 * @param importer 当前文件路径
 * @param source import 路径
 * @param aliases 别名对象，如 { "@": "src" }
 */
function resolveImport(importer, source, aliases) {
    // 1️⃣ 相对路径
    if (source.startsWith('.')) {
        const base = path_1.default.dirname(importer);
        return tryResolveFile(path_1.default.resolve(base, source));
    }
    // 2️⃣ alias 路径
    let aliasList = [];
    if (Array.isArray(aliases)) {
        // 已经是 AliasConfig[]
        aliasList = aliases;
    }
    else if (aliases && typeof aliases === 'object') {
        // 对象形式转换成 AliasConfig[]
        aliasList = Object.entries(aliases).map(([prefix, target]) => {
            // 确保 prefix 以 / 结尾
            const key = prefix.endsWith('/') ? prefix : prefix + '/';
            // 确保 target 以 / 结尾
            const val = target.endsWith('/') ? target : target + '/';
            return { prefix: key, target: val };
        });
    }
    else {
        aliasList = exports.defaultAliases;
    }
    for (const alias of aliasList) {
        if (source.startsWith(alias.prefix)) {
            const relative = source.replace(alias.prefix, alias.target);
            const absolute = path_1.default.resolve(process.cwd(), relative);
            return tryResolveFile(absolute);
        }
    }
    // 3️⃣ node_modules / 外部依赖（忽略）
    return null;
}
function markConventionFilesUsed(unusedFiles, conventionDirs) {
    return unusedFiles.filter(file => {
        // 如果文件在约定目录下，则标记为已使用，不返回到 unusedFiles
        for (const dir of conventionDirs) {
            if (file.startsWith(dir)) {
                return false;
            }
        }
        return true;
    });
}
