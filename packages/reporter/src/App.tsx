import { useEffect, useState } from 'react';
import './App.css';
import type { AnalyzerTypes } from '@code-health/types';
import { buildGraph, } from './utils/graph';
import { DependencyGraph } from './components/DependencyGraph';
import { GraphPage } from './components/GraphPage';
function App() {
  const [graphData,setGraphData]=useState(null);
    useEffect(() => {
        fetch('/data/latest.json')
            .then(res => res.json())
            .then((res: AnalyzerTypes.DependencyGraphData) => {
                const graph = buildGraph(res);
                setGraphData(graph)
                
            });
    }, []);

    return <>
    {
       graphData && <GraphPage fullGraph={graphData}></GraphPage>
    }
         
    </>;
}

export default App;
