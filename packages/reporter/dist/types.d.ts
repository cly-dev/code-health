export interface GraphNode {
    id: string;
    label: string;
    path: string;
    score?: number;
}
export interface GraphEdge {
    source: string;
    target: string;
}
export interface DependencyGraph {
    nodes: GraphNode[];
    edges: GraphEdge[];
}
export interface GraphReportOptions {
    includePath?: string;
    outputDir: string;
    fileName?: string;
}
