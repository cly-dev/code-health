export type EntryKind = 'default' | 'convention' | 'user';
export interface EntryFile {
    path: string;
    kind: EntryKind;
}
export declare function getEntryFiles(root: string): string[];
export declare function getConventionEntries(root: string, conventionDirs?: string[]): EntryFile[];
export declare function resolveEntryFiles(root: string, convention?: string[]): string[];
