import { ParsedImport } from './parse-imports';
export declare function findUnusedFiles(entryFiles: string[], graph: Map<string, Set<string>>): string[];
export declare function findUnusedFilesV2(entryFiles: string[], graph: Map<string, Set<{
    dep: string;
    kind: ParsedImport['kind'];
}>>): string[];
