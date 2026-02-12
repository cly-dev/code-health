import { useState } from "react"
import { DependencyGraph } from "../DependencyGraph"
import { EntrySelector } from "../EntrySelector"
import type  {RenderGraph,Graph} from "../../utils/graph"
import {extractSubGraph} from "../../utils/graph"

export function GraphPage({ fullGraph }: { fullGraph: Graph }) {
    const [renderGraph, setRenderGraph] = useState<RenderGraph | null>(null)
  
    const handleSelectEntry = (entryId: string) => {
      if (!entryId) return
  
      const sub = extractSubGraph(fullGraph, [entryId]
      )
  
      setRenderGraph(sub)
    }
  
    return (
      <div>
        <EntrySelector
          entries={fullGraph.entries}
          onSelect={handleSelectEntry}
        />
  
        {renderGraph && (
          <DependencyGraph graph={renderGraph} />
        )}
      </div>
    )
  }
  