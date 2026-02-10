export interface AliasConfig {
    prefix: string;
    target: string;
}
export declare const defaultAliases: AliasConfig[];
/**
 * source -> absolute file path
 * @param importer 当前文件路径
 * @param source import 路径
 * @param aliases 别名对象，如 { "@": "src" }
 */
export declare function resolveImport(importer: string, source: string, aliases?: Record<string, string> | AliasConfig[]): string | null;
export declare function markConventionFilesUsed(unusedFiles: string[], conventionDirs: string[]): string[];
