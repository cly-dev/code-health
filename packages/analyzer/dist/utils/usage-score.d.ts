export declare function calculateUsageScore(params: {
    file: string;
    importers: string[];
    entryFiles: Set<string>;
}): {
    score: number;
    detail: {
        total: number;
        entryReachable: boolean;
        importersCount: number;
        entryImporters: number;
        prodImporters: number;
        testImporters: number;
        penalties: string[];
    };
};
