export interface GraphNode {
    id: string;
}
export interface GraphLink {
    source: string;
    target: string;
}
export interface GraphData {
    nodes: GraphNode[];
    links: GraphLink[];
}
export declare function buildGraphData(results: {
    file: string;
    importers: string[];
}[], includePath?: string): GraphData;
export declare function writeGraph(results: {
    file: string;
    importers: string[];
}[], outDir?: string, includePath?: string): void;
