"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.filterFiles = filterFiles;
const path_1 = __importDefault(require("path"));
function filterFiles(files, includePath) {
    if (!includePath)
        return files;
    const normalizedInclude = path_1.default.resolve(includePath);
    return files.filter(f => f.startsWith(normalizedInclude));
}
