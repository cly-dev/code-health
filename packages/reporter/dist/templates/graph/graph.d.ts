import * as d3 from 'd3';
export interface Node extends d3.SimulationNodeDatum {
    id: string;
}
export interface Link extends d3.SimulationLinkDatum<Node> {
    source: string | Node;
    target: string | Node;
}
