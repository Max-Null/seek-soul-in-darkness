/**
 * Explorer row ordering: the client-side sort behind the tree header's sort
 * control.
 *
 * The host already returns every level directory-first, case-insensitively by
 * name (`fs-tree.ts`'s `compareEntries`), but {@link DEFAULT_FILE_TREE_SORT}
 * deliberately does NOT reproduce it: the client orders names number-aware
 * (`v2` before `v10`), so the default order differs from the host's as soon as a
 * name carries digits. "Type" groups by extension
 * (the part after the last dot, lowercased), the way VS Code's "Sort by Type"
 * does; a directory has no extension, so with "folders first" off it lands
 * with the extension-less files and both fall back to the name order.
 *
 * Sorting runs on a COPY: the level cache is shared per absolute path (two
 * sessions reading one directory share an entry), so a cached listing must
 * never be reordered in place.
 */
/** The two orderings the control offers ("by modified time" is a separate issue). */
export type FileTreeSortKey = 'name' | 'type';
/** One explorer sort choice: the key plus the folders-first switch. */
export interface FileTreeSort {
    key: FileTreeSortKey;
    /** Directories before files, whatever the key says. */
    dirsFirst: boolean;
}
/** The default choice — natural (number-aware) name order, NOT the host's arrival order. */
export declare const DEFAULT_FILE_TREE_SORT: FileTreeSort;
/**
 * The extension shown as a row's "type": the text after the LAST dot,
 * lowercased, `''` for a directory or a dot-less name (a leading dot is a
 * hidden file's marker, not an extension, so `.gitignore` has none).
 */
export declare function typeOf(name: string, isDir: boolean): string;
/**
 * Order one level's rows for display. The input is never mutated (the level
 * cache is shared). The default {@link DEFAULT_FILE_TREE_SORT} is a natural
 * (number-aware) name order, so it is deliberately NOT `fs-tree.ts`'s server
 * order as soon as a name carries digits — that is a client-side choice; the
 * server-side `compareEntries` is untouched.
 *
 * @param entries - the level's rows, in host order.
 * @param sort - the caller's choice (key + folders-first switch).
 * @returns a new array; the rows themselves are the same objects.
 */
export declare function sortEntries<T extends {
    name: string;
    isDir: boolean;
}>(entries: readonly T[], sort: FileTreeSort): T[];
