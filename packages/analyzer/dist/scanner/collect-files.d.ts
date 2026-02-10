interface CollectConfig {
    include?: string | string[];
    exclude?: string | string[];
}
export declare function collectSourceFiles(root: string, config?: CollectConfig): string[];
export {};
