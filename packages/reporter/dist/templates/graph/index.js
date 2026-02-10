"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildGraphData = buildGraphData;
exports.writeGraph = writeGraph;
const path_1 = __importDefault(require("path"));
const html_1 = require("./html");
const utils_1 = require("./utils");
function buildGraphData(results, includePath) {
    const filtered = (0, utils_1.filterFiles)(results.map(r => r.file), includePath);
    const nodes = filtered.map(f => ({ id: path_1.default.basename(f) }));
    const links = [];
    for (const r of results) {
        const from = path_1.default.basename(r.file);
        for (const imp of r.importers) {
            if (!filtered.includes(imp))
                continue;
            const to = path_1.default.basename(imp);
            links.push({ source: to, target: from });
        }
    }
    return { nodes, links };
}
function writeGraph(results, outDir, includePath) {
    const graphData = buildGraphData(results, includePath);
    if (!outDir)
        outDir = path_1.default.join(process.cwd(), '.code-health');
    if (!require('fs').existsSync(outDir))
        require('fs').mkdirSync(outDir, { recursive: true });
    (0, html_1.generateHtml)(graphData, outDir);
}
