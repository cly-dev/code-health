"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getEntryFiles = getEntryFiles;
exports.getConventionEntries = getConventionEntries;
exports.resolveEntryFiles = resolveEntryFiles;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const fast_glob_1 = __importDefault(require("fast-glob"));
const DEFAULT_ENTRIES = [
    'src/main.ts',
    'src/main.tsx',
    'src/index.ts',
    'src/index.tsx',
];
function getEntryFiles(root) {
    return DEFAULT_ENTRIES
        .map(p => path_1.default.resolve(root, p))
        .filter(p => fs_1.default.existsSync(p));
}
function getConventionEntries(root, conventionDirs = []) {
    if (conventionDirs.length === 0)
        return [];
    const patterns = conventionDirs.map(dir => path_1.default.join(dir, '**/*.{ts,tsx,js,jsx}'));
    const files = fast_glob_1.default.sync(patterns, {
        cwd: root,
        absolute: true,
    });
    return files.map(file => ({
        path: file,
        kind: 'convention',
    }));
}
function resolveEntryFiles(root, convention) {
    const entries = [];
    // 1️⃣ 默认入口（main / index）
    entries.push(...getEntryFiles(root).map(p => ({
        path: p,
        kind: 'default',
    })));
    // 2️⃣ conventionDirs 入口
    if (convention?.length) {
        entries.push(...getConventionEntries(root, convention));
    }
    // 3️⃣ 去重（非常重要）
    const seen = new Set();
    return entries.filter(e => {
        if (seen.has(e.path))
            return false;
        seen.add(e.path);
        return true;
    }).map((item) => item.path);
}
