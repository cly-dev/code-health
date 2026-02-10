"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateFixList = generateFixList;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const chalk_1 = __importDefault(require("chalk"));
const OUTPUT_DIR = '.code-health';
const REMOVE_FILE = 'remove.txt';
function generateFixList(results) {
    const candidates = results.filter(r => r.confidence === 'high' && r.score <= 10);
    if (candidates.length === 0) {
        console.log(chalk_1.default.green('\n✅ No files eligible for auto-fix.'));
        return;
    }
    const projectRoot = process.cwd();
    const outputDir = path_1.default.join(projectRoot, OUTPUT_DIR);
    const outputFile = path_1.default.join(outputDir, REMOVE_FILE);
    // 1️⃣ 确保目录存在
    fs_1.default.mkdirSync(outputDir, { recursive: true });
    // 2️⃣ 写入相对路径，方便人工确认
    const content = candidates
        .map(r => path_1.default.relative(projectRoot, r.file))
        .join('\n');
    fs_1.default.writeFileSync(outputFile, content, 'utf-8');
    console.log(chalk_1.default.yellow(`\n📝 Removal list generated: ${path_1.default.join(OUTPUT_DIR, REMOVE_FILE)}`));
}
