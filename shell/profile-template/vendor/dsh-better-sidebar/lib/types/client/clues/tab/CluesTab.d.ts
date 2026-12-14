import type { ReactNode } from 'react';
import type { TabComponentProps } from '../../service.ts';
/** The subset of the tab component props the clue page consumes. */
type CluesTabProps = Pick<TabComponentProps, 'ctx' | 'store' | 'scope' | 'visible'>;
/** The tab body. */
export declare function CluesTab({ ctx, store, scope, visible }: CluesTabProps): ReactNode;
export {};
