"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runScan = runScan;
const analyzer_1 = require("@code-health/analyzer");
const output_1 = require("../utils/output");
const fix_1 = require("../utils/fix");
const loadConfig_1 = require("../utils/loadConfig");
const node_path_1 = __importDefault(require("node:path"));
function runScan() {
    const cwd = process.cwd();
    const args = process.argv.slice(2);
    const config = (0, loadConfig_1.loadConfig)();
    const options = {
        exclude: config.exclude,
        include: config.include,
        aliases: config.aliases,
        convention: config.convention,
    };
    const results = (0, analyzer_1.analyzeUnusedFiles)(cwd, options);
    const { edges, nodes } = (0, analyzer_1.generateDepend)(cwd, options);
    const outputPath = node_path_1.default.resolve(__dirname, '../../../reporter/public/data/latest.json');
    (0, output_1.printDependJsonToReport)(outputPath, { edges, nodes });
    (0, output_1.printUnusedFilesToFile)(results, config.outDir);
    if (args.includes('--fix')) {
        (0, fix_1.generateFixList)(results);
    }
}
