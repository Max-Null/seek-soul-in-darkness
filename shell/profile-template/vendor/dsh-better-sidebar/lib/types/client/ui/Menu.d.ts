import { type ComponentProps, type ReactNode } from 'react';
import { Menu as HostMenu } from '@deepseek-ai/dsh-client-ui-primitives/client';
/** Preserve the host's placement and keyboard contracts on a plugin surface. */
export declare function Menu({ listClassName, ...props }: ComponentProps<typeof HostMenu>): ReactNode;
export declare const MenuSurface: import("react").ForwardRefExoticComponent<Omit<import("@deepseek-ai/dsh-client-ui-primitives").MenuSurfaceProps & import("react").RefAttributes<HTMLDivElement>, "ref"> & import("react").RefAttributes<HTMLDivElement>>;
