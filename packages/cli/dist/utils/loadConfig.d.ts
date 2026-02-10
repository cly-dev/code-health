interface CodeHealthConfig {
    include?: string | string[];
    exclude?: string | string[];
    outDir?: string;
    reportFile?: string;
    htmlReport?: boolean;
    htmlIncludePath?: string;
    aliases?: Record<string, string>;
    convention?: string[];
}
export declare function loadConfig(cwd?: string): CodeHealthConfig;
export {};
