"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateDepend = exports.analyzeUnusedFiles = void 0;
var analyze_1 = require("./scanner/analyze");
Object.defineProperty(exports, "analyzeUnusedFiles", { enumerable: true, get: function () { return analyze_1.analyzeUnusedFiles; } });
var generate_depend_1 = require("./scanner/generate-depend");
Object.defineProperty(exports, "generateDepend", { enumerable: true, get: function () { return generate_depend_1.generateDepend; } });
