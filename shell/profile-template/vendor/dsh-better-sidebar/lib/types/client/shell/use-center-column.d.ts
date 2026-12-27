export declare function useCenterColumn(
/** The bottom panel element: measureCenter writes its edges directly. */
bottomRef: {
    readonly current: HTMLDivElement | null;
}, 
/**
 * Opening the bottom panel measures immediately without tearing down or
 *  recreating the observers; a closed panel skips layout measurements.
 */
bottomOpen: boolean | undefined): {
    centerColRef: import("react").MutableRefObject<HTMLElement | null>;
    centerRectRef: import("react").MutableRefObject<{
        left: number;
        right: number;
    }>;
    centerMeasured: boolean;
    measureCenter: () => void;
    draggingRef: import("react").MutableRefObject<boolean>;
};
