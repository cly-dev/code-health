"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateDepend = void 0;
const path_1 = __importDefault(require("path"));
const build_graph_1 = require("./build-graph");
const collect_files_1 = require("./collect-files");
const entry_1 = require("./entry");
const generateDepend = (root, options = {}) => {
    const allFiles = (0, collect_files_1.collectSourceFiles)(root, options);
    const graph = (0, build_graph_1.buildDependencyGraphV2)(allFiles, options.aliases);
    const entryFiles = (0, entry_1.getEntryFiles)(root);
    const conventionDirs = options.convention ?? [];
    /**
     * 反向依赖索引：谁 import 了我
     */
    const importedByMap = new Map();
    const edges = [];
    for (const [from, deps] of graph.entries()) {
        for (const { dep, kind, source } of deps) {
            if (dep) {
                if (!importedByMap.has(dep)) {
                    importedByMap.set(dep, []);
                }
                importedByMap.get(dep).push(from);
            }
            edges.push({
                from,
                to: dep,
                kind,
                source,
            });
        }
    }
    /**
     * 节点信息
     */
    const nodes = [];
    for (const file of graph.keys()) {
        const relativePath = path_1.default
            .relative(root, file)
            .replace(/\\/g, '/');
        const isConventionUsed = conventionDirs.some(dir => relativePath === dir || relativePath.startsWith(dir + '/'));
        nodes.push({
            id: file,
            path: file,
            relativePath,
            isEntry: entryFiles.includes(file),
            isConventionUsed,
            importedBy: importedByMap.get(file) ?? [],
        });
    }
    return {
        nodes,
        edges,
    };
};
exports.generateDepend = generateDepend;
