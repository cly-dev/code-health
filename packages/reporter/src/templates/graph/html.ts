import fs from 'fs'
import path from 'path'

export function generateHtml(graphData: any, outDir: string) {
  const htmlPath = path.join(outDir, 'graph.html')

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
  `
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(htmlPath, htmlContent, 'utf-8')
}
