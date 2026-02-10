"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findUnusedFiles = findUnusedFiles;
exports.findUnusedFilesV2 = findUnusedFilesV2;
function findUnusedFiles(entryFiles, graph) {
    const visited = new Set();
    const effectiveEntries = entryFiles.length > 0
        ? entryFiles
        : [...graph.keys()];
    function dfs(file) {
        if (visited.has(file))
            return;
        visited.add(file);
        graph.get(file)?.forEach(dfs);
    }
    effectiveEntries.forEach(dfs);
    return [...graph.keys()].filter(f => !visited.has(f));
}
function findUnusedFilesV2(entryFiles, graph) {
    if (entryFiles.length === 0)
        return [];
    const visited = new Set();
    /**
     * DFS：只展开 static / dynamic
     */
    function dfs(file) {
        if (visited.has(file))
            return;
        visited.add(file);
        const deps = graph.get(file);
        if (!deps)
            return;
        for (const { dep, kind } of deps) {
            // wildcard：不可解析，不能展开
            if (kind === 'wildcard') {
                // 关键：不展开，但 file 本身已经算 used
                continue;
            }
            // static / dynamic：正常展开
            dfs(dep);
        }
    }
    // 1️⃣ 从入口文件开始遍历
    entryFiles.forEach(dfs);
    /**
     * 2️⃣ 二次兜底：
     * 只要一个文件包含 wildcard import，
     * 就强制认为它是「已使用」
     */
    for (const [file, deps] of graph.entries()) {
        for (const { kind } of deps) {
            if (kind === 'wildcard') {
                visited.add(file);
                break;
            }
        }
    }
    /**
     * 3️⃣ 未被访问到的文件才是真正 unused
     */
    return [...graph.keys()].filter(file => !visited.has(file));
}
