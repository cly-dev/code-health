"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeUnusedFiles = analyzeUnusedFiles;
const collect_files_1 = require("./scanner/collect-files");
const entry_1 = require("./scanner/entry");
const build_graph_1 = require("./scanner/build-graph");
const find_unused_1 = require("./scanner/find-unused");
const confidence_1 = require("./confidence");
const usage_score_1 = require("./utils/usage-score");
const path_1 = require("./utils/path");
const log_1 = require("@code-health/log");
const node_path_1 = __importDefault(require("node:path"));
function analyzeUnusedFiles(root, options = {}) {
    // 根据配置获取入口文件
    const entryFiles = (0, entry_1.resolveEntryFiles)(root, options.convention);
    // log(`文件入口:${entryFiles}`)
    // 根据配置收集所有源码文件
    const allFiles = (0, collect_files_1.collectSourceFiles)(root, options);
    // 构建依赖图
    const graph = (0, build_graph_1.buildDependencyGraphV2)(allFiles, options.aliases);
    // const logList:any[]=[]
    // for (const [file, deps] of graph.entries()) {
    //   for (const { dep, kind } of deps) {
    //     logList.push(`path:${file},${dep},${kind}`);
    //   }
    // }
    // log(`这是我使用的依赖情况:${logList.join('\n')}`)
    /**
     * findUnusedFiles 只负责「可达性」
     */
    const unusedFiles = (0, find_unused_1.findUnusedFilesV2)(entryFiles, graph);
    const conventionDirs = options.convention ?? [];
    const realConventionDirs = conventionDirs.length > 0 ? conventionDirs.map((pathItem) => node_path_1.default.resolve(process.cwd(), pathItem)) : [];
    // log(`我是需要排除的目录:${realConventionDirs.join('\n')}`)
    (0, log_1.log)(`未使用的文件:${unusedFiles.join('\n')}`);
    // 排除用户配置在项目中，默认使用的文件
    const filteredUnusedFiles = (0, path_1.markConventionFilesUsed)(unusedFiles, realConventionDirs);
    (0, log_1.log)(filteredUnusedFiles.join('\n'));
    /**
     * 构建反向依赖（谁 import 了我）
     */
    const importedByMap = new Map();
    for (const [from, deps] of graph.entries()) {
        for (const dep of deps) {
            if (!importedByMap.has(dep['dep'])) {
                importedByMap.set(dep['dep'], []);
            }
            importedByMap.get(dep['dep']).push(from);
        }
    }
    /**
     * analyzer：加工 scanner 的结果
     */
    const results = [];
    for (const file of filteredUnusedFiles) {
        const importers = importedByMap.get(file) ?? [];
        const confidence = (0, confidence_1.calculateConfidence)({ file, importers });
        // MVP 阶段：低置信度不报，避免误伤
        if (confidence === 'low')
            continue;
        const { score, detail } = (0, usage_score_1.calculateUsageScore)({
            file,
            importers,
            entryFiles: new Set(entryFiles),
        });
        results.push({
            file,
            score,
            confidence,
            importers,
            scoreDetail: detail,
            reason: confidence === 'high'
                ? 'Very low usage score'
                : 'Limited usage detected',
        });
    }
    return results;
}
