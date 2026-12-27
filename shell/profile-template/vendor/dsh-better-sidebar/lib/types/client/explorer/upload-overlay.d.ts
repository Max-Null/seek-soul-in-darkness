import type { ReactNode } from 'react';
export declare function UploadOverlay(props: {
    /** Absolute upload directory (the session workspace or a tree directory). */
    dir: string;
    done: number;
    total: number;
    /** Relative path of the file being uploaded ('' when none is in flight). */
    current: string;
    onCancel: () => void;
    /** True while cancellation is in flight (disables the cancel button). */
    cancelling?: boolean;
}): ReactNode;
