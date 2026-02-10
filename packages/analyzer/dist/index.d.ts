import type { UnusedFileResult } from './types/analyzer';
export type { UnusedFileResult } from './types/analyzer';
export interface AnalyzeOptions {
    include?: string | string[];
    exclude?: string | string[];
    aliases?: Record<string, string>;
    convention?: string[];
}
export declare function analyzeUnusedFiles(root: string, options?: AnalyzeOptions): UnusedFileResult[];
