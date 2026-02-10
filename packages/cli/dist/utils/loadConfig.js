"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadConfig = loadConfig;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
function loadConfig(cwd = process.cwd()) {
    const configPath = path_1.default.join(cwd, '.code-health.js');
    if (fs_1.default.existsSync(configPath)) {
        const config = require(configPath);
        // 将别名路径解析为绝对路径
        if (config.aliases) {
            for (const key in config.aliases) {
                config.aliases[key] = path_1.default.resolve(cwd, config.aliases[key]);
            }
        }
        return config;
    }
    return {
        include: ['src'],
        exclude: ['node_modules', 'dist'],
        outDir: '.code-health',
        reportFile: 'unused-files.txt',
        htmlReport: true,
        convention: [],
        aliases: {
            '@': path_1.default.resolve(cwd, 'src')
        }
    };
}
