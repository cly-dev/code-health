import { useEffect, useRef } from 'react'
import cytoscape from 'cytoscape'
import dagre from 'cytoscape-dagre'
import { writeCytoscapeElements } from "@/utils/engine";
import type  {RenderGraph} from "@/utils/graph"

cytoscape.use(dagre)

export function DependencyGraph({ graph }: { graph: RenderGraph }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const cy = cytoscape({
      container: containerRef.current,

      elements: writeCytoscapeElements(graph),

      style: [
        {
          selector: 'node',
          style: {
            label: 'data(label)',
            'font-size': 10,
            'text-wrap': 'wrap',
            'text-max-width': 150,
            'background-color': '#3b82f6',
            width: 30,
            height: 30
          }
        },
        {
          selector: 'node[isEntry]',
          style: {
            'background-color': '#ef4444'
          }
        },
        {
          selector: 'edge',
          style: {
            width: 1,
            'line-color': '#ccc',
            'target-arrow-color': '#ccc',
            'target-arrow-shape': 'triangle'
          }
        }
      ],

      layout: {
        name: 'dagre',
        rankDir: 'LR', // 从左到右
        nodeSep: 30,
        rankSep: 80
      }
    })

    return () => {
      cy.destroy()
    }
  }, [graph])

  return (
    <div
      ref={containerRef}
      style={{ width: '100vw', height: '100vh' }}
    />
  )
}
