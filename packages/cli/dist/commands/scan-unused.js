"use strict";
/*
 * @Author: Carlos-Chen 2663118046@qq.com
 * @Date: 2026-02-05 13:40:10
 * @Description:
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.run = run;
const process_1 = __importDefault(require("process"));
const analyzer_1 = require("@code-health/analyzer");
const output_1 = require("../utils/output");
function run(args) {
    const command = args[0];
    if (command !== 'scan-unused') {
        printHelp();
        process_1.default.exit(1);
    }
    const cwd = process_1.default.cwd();
    console.info(cwd);
    console.info(process_1.default);
    console.info("执行目录");
    const results = (0, analyzer_1.analyzeUnusedFiles)(cwd);
    (0, output_1.printUnusedFiles)(results);
}
function printHelp() {
    console.log(`
Usage:
  code-health scan-unused

Description:
  Scan project and find unused source files.
`);
}
