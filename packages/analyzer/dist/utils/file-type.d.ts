/**
 * 是否是 TypeScript 类型声明文件
 * 例如：
 *  - xxx.d.ts
 *  - types.ts
 *  - *.type.ts / *.types.ts
 */
export declare function isTypeFile(file: string): boolean;
/**
 * 是否是 mock 文件
 * 常见于测试或本地调试
 */
export declare function isMockFile(file: string): boolean;
/**
 * 是否是测试文件
 */
export declare function isTestFile(file: string): boolean;
