"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runScan = runScan;
const analyzer_1 = require("@code-health/analyzer");
const output_1 = require("../utils/output");
const fix_1 = require("../utils/fix");
const loadConfig_1 = require("../utils/loadConfig");
function runScan() {
    const cwd = process.cwd();
    const args = process.argv.slice(2);
    const config = (0, loadConfig_1.loadConfig)();
    const results = (0, analyzer_1.analyzeUnusedFiles)(cwd, {
        exclude: config.exclude,
        include: config.include,
        aliases: config.aliases,
        convention: config.convention,
    });
    (0, output_1.printUnusedFilesToFile)(results, config.outDir);
    if (args.includes('--fix')) {
        (0, fix_1.generateFixList)(results);
    }
}
