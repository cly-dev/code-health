import { UnusedFileResult } from '@code-health/analyzer';
import type { DependencyGraphData } from "@code-health/analyzer";
export declare function printUnusedFilesToFile(results: UnusedFileResult[], outDir?: string, fileName?: string): string | undefined;
export declare function printDependJsonToReport(outDir: string, content: DependencyGraphData): void;
