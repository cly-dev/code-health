"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateHtml = generateHtml;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
function generateHtml(graphData, outDir) {
    const htmlPath = path_1.default.join(outDir, 'graph.html');
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Code Health Graph</title>
<style>
  body { font-family: sans-serif; }
  svg { border: 1px solid #ccc; }
  .link { stroke: #999; stroke-opacity: 0.6; }
  .node { stroke: #fff; stroke-width: 1.5px; }
  .node circle { fill: steelblue; cursor: pointer; }
  .node text { font-size: 12px; pointer-events: none; }
</style>
</head>
<body>
<div id="graph"></div>
<script>
window.__GRAPH_DATA__ = ${JSON.stringify(graphData, null, 2)};
</script>
</body>
</html>
  `;
    if (!fs_1.default.existsSync(outDir))
        fs_1.default.mkdirSync(outDir, { recursive: true });
    fs_1.default.writeFileSync(htmlPath, htmlContent, 'utf-8');
}
