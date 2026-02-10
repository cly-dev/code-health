"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateConfidence = calculateConfidence;
const TEST_FILE_RE = /\.(test|spec)\.(ts|tsx|js|jsx)$/;
const STORY_FILE_RE = /\.stories\.(ts|tsx|js|jsx)$/;
const MOCK_FILE_RE = /(__tests__|__mocks__|mock)/;
function calculateConfidence(ctx) {
    const { importers } = ctx;
    // 1️⃣ 完全没有任何引用
    if (importers.length === 0) {
        return 'high';
    }
    // 2️⃣ 只被测试 / story / mock 引用
    const onlyNonProdImporters = importers.every((file) => {
        return (TEST_FILE_RE.test(file) ||
            STORY_FILE_RE.test(file) ||
            MOCK_FILE_RE.test(file));
    });
    if (onlyNonProdImporters) {
        return 'medium';
    }
    // 3️⃣ 理论上不应该走到这里（如果你前面过滤得好）
    return 'low';
}
