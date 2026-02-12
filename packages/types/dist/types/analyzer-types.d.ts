export type Confidence = 'high' | 'medium' | 'low';
export interface UsageScoreDetail {
    total: number;
    entryReachable: boolean;
    importersCount: number;
    entryImporters: number;
    prodImporters: number;
    testImporters: number;
    penalties: string[];
}
/**
 * analyzer 对外的结果结构
 * CLI / IDE / CI 都依赖它
 */
export interface UnusedFileResult {
    file: string;
    score: number;
    confidence: 'high' | 'medium' | 'low';
    reason: string;
    importers: string[];
    scoreDetail: UsageScoreDetail;
}
/**
 * analyzer 的配置项（下一步会用到）
 */
export interface AnalyzeOptions {
    include?: string | string[];
    exclude?: string | string[];
    aliases?: Record<string, string>;
    convention?: string[];
}
export interface ParsedImport {
    source: string | null;
    kind: 'static' | 'dynamic' | 'wildcard';
}
export interface DependencyEdge {
    from: string;
    to: string | null;
    kind: ParsedImport['kind'];
    source: string | null;
}
export interface DependencyNode {
    id: string;
    path: string;
    relativePath: string;
    isEntry: boolean;
    isConventionUsed: boolean;
    importedBy: string[];
}
export interface DependencyGraphData {
    nodes: DependencyNode[];
    edges: DependencyEdge[];
}
