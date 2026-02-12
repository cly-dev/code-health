"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.printUnusedFilesToFile = printUnusedFilesToFile;
exports.printDependJsonToReport = printDependJsonToReport;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const chalk_1 = __importDefault(require("chalk"));
function colorScore(score) {
    if (score <= 10)
        return chalk_1.default.red(score.toString());
    if (score <= 25)
        return chalk_1.default.yellow(score.toString());
    return chalk_1.default.green(score.toString());
}
function colorConfidence(confidence) {
    if (confidence === 'high')
        return chalk_1.default.red('HIGH');
    if (confidence === 'medium')
        return chalk_1.default.yellow('MEDIUM');
    return chalk_1.default.gray('LOW');
}
function printUnusedFilesToFile(results, outDir, fileName = 'unused-files.txt') {
    const cwd = process.cwd();
    const dir = path_1.default.join(cwd, outDir ?? '.code-health');
    if (!fs_1.default.existsSync(dir))
        fs_1.default.mkdirSync(dir, { recursive: true });
    const outPath = path_1.default.join(dir, fileName);
    if (results.length === 0) {
        fs_1.default.writeFileSync(outPath, '✅ No unused files found.\n');
        return;
    }
    const sorted = [...results].sort((a, b) => a.score - b.score);
    let content = '';
    content += `❌ Unused files detected (${sorted.length}):\n\n`;
    for (const item of sorted) {
        const relative = path_1.default.relative(cwd, item.file);
        content += `[${item.confidence.toUpperCase()}]  score: ${item.score}\n`;
        content += `  ${relative}\n`;
        if (item.importers.length > 0) {
            const importers = item.importers
                .map(f => path_1.default.relative(cwd, f))
                .join(', ');
            content += `  imported by: ${importers}\n`;
        }
        else {
            content += '  imported by: none\n';
        }
        content += '\n';
    }
    content +=
        '⚠️  Files are sorted by usage score (lowest first).\n' +
            '    Red = safest to delete.\n';
    fs_1.default.writeFileSync(outPath, content, 'utf-8');
    return outPath;
}
function printDependJsonToReport(outDir, content) {
    fs_1.default.writeFileSync(outDir, JSON.stringify(content), 'utf-8');
}
