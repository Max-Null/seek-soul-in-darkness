/** One source-declared filter surface for tab browsing and pack member browsing. */
import { type ReactNode } from 'react';
import type { ClueSourceDescriptor, JsonObject, JsonValue } from '../../clues/types.ts';
/** The displayed filters and their least restrictive scope, preserving resource identity. */
export declare function resourceFilterState(source: ClueSourceDescriptor, value: JsonValue | undefined, mode: 'list' | 'search'): {
    filters: import("../../clues/types.ts").ClueSourceFilter[];
    scope: JsonObject;
    active: boolean;
    clearedScope: {
        [x: string]: JsonValue;
    } | undefined;
};
export declare function ResourceFilters(props: {
    readonly source: ClueSourceDescriptor;
    readonly scope: JsonValue | undefined;
    readonly mode: 'list' | 'search';
    onChange(scope: JsonValue | undefined): void;
}): ReactNode;
