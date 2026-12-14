import { type FocusEvent, type KeyboardEvent, type MouseEvent } from 'react';
/**
 * One title Tab entry in a native list; other controls keep their native Tab order.
 * Pass stable item keys in DOM order, mark each title with data-list-primary,
 * and spread the handlers/ref onto the list. No roles or observers are added.
 */
export declare function useListNavigation<T extends HTMLElement = HTMLUListElement>(itemKeys: readonly string[]): {
    ref: import("react").RefObject<T>;
    onKeyDown: (event: KeyboardEvent<T>) => void;
    onFocusCapture: (event: FocusEvent<T>) => void;
    onClickCapture: (event: MouseEvent<T>) => void;
    itemTabIndex: (index: number) => 0 | -1;
};
