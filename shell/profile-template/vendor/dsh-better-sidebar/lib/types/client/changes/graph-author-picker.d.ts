import type { ReactNode } from 'react';
import type { GitGraphAuthor } from '../shell/api.ts';
export interface GraphAuthorPickerProps {
    authors: readonly GitGraphAuthor[];
    /** The selected `Name <email>` identity; `''` is every author. */
    value: string;
    onChange: (author: string) => void;
}
/** The header-right author picker. */
export declare function GraphAuthorPicker(props: GraphAuthorPickerProps): ReactNode;
