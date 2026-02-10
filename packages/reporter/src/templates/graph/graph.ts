import * as d3 from 'd3'

export interface Node extends d3.SimulationNodeDatum {
  id: string
}

export interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node
  target: string | Node
}

// @ts-ignore
const graphData: { nodes: Node[]; links: Link[] } = (window as any).__GRAPH_DATA__

const width = 1200
const height = 800

const svg = d3.select('#graph')
  .append('svg')
  .attr('width', width)
  .attr('height', height)

// 1️⃣ forceSimulation 泛型
const simulation = d3.forceSimulation<Node>(graphData.nodes)
  .force('link', d3.forceLink<Node, Link>(graphData.links)
    .id(d => d.id)
    .distance(150)
  )
  .force('charge', d3.forceManyBody().strength(-500))
  .force('center', d3.forceCenter(width / 2, height / 2))

// 2️⃣ 绘制链接
const link = svg.append('g')
  .attr('stroke', '#999')
  .attr('stroke-opacity', 0.6)
  .selectAll('line')
  .data(graphData.links)
  .join('line')
  .attr('stroke-width', 2)

// 3️⃣ 绘制节点
const node = svg.append('g')
  .selectAll<SVGGElement, Node>('g')
  .data(graphData.nodes)
  .join('g')
  // ✅ drag 泛型，第二个是 Node，第三个是 Subject 类型，直接用 Node
  .call(d3.drag<SVGGElement, Node, Node>()
    .on('start', dragstarted)
    .on('drag', dragged)
    .on('end', dragended)
  )

node.append('circle')
  .attr('r', 20)
  .attr('fill', 'steelblue')

node.append('text')
  .text(d => d.id)
  .attr('x', 25)
  .attr('y', 5)

// 4️⃣ tick 更新位置
simulation.on('tick', () => {
  link
    .attr('x1', d => (d.source as Node).x!)
    .attr('y1', d => (d.source as Node).y!)
    .attr('x2', d => (d.target as Node).x!)
    .attr('y2', d => (d.target as Node).y!)

  node.attr('transform', d => `translate(${d.x},${d.y})`)
})

// 5️⃣ drag 回调
function dragstarted(event: d3.D3DragEvent<SVGGElement, Node, Node>, d: Node) {
  if (!event.active) simulation.alphaTarget(0.3).restart()
  d.fx = d.x
  d.fy = d.y
}

function dragged(event: d3.D3DragEvent<SVGGElement, Node, Node>, d: Node) {
  d.fx = event.x
  d.fy = event.y
}

function dragended(event: d3.D3DragEvent<SVGGElement, Node, Node>, d: Node) {
  if (!event.active) simulation.alphaTarget(0)
  d.fx = null
  d.fy = null
}
