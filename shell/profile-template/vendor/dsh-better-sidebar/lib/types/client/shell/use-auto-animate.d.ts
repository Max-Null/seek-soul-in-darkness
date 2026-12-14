/** Flow-list motion. Canvas nodes use their own coordinate-space tween. */
import { type AutoAnimationPlugin } from '@formkit/auto-animate';
import { type RefObject } from 'react';
/** The library passes the previous box first, then the current box for a move. */
export declare const tasksFlowAnimation: AutoAnimationPlugin;
/** Attach only while both the native surface and the document are visible. */
export declare function useAutoAnimateRef<T extends HTMLElement>(ref: RefObject<T | null>, visible?: boolean): void;
