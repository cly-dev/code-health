"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.collectSourceFiles = collectSourceFiles;
const fast_glob_1 = __importDefault(require("fast-glob"));
function collectSourceFiles(root, config = {}) {
    const includePatterns = Array.isArray(config.include)
        ? config.include
        : config.include
            ? [config.include]
            : ['src'];
    const excludePatterns = Array.isArray(config.exclude)
        ? config.exclude
        : config.exclude
            ? ['node_modules', 'dist', '.git', '.pnpm', ...config.exclude]
            : ['node_modules', 'dist', '.git', '.pnpm'];
    const ignore = excludePatterns.map(p => `**/${p}/**`);
    return fast_glob_1.default.sync(includePatterns.map(p => `${p}/**/*.{ts,tsx,js,jsx}`), {
        cwd: root,
        absolute: true,
        ignore,
    });
}
