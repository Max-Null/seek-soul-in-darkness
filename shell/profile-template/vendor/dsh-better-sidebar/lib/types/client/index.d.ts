import type { Context } from '../shared/context-types.ts';
import './shell/layout.css';
/**
 * Services required before mounting (provided by the client runtime; the
 *  locale service backs the sidebar's copy — see locales.ts). `modules`
 *  (rc.8+) is the client module system the chunk loader resolves its
 *  externals through; `connection` (0.1.2-alpha.2+) is the Remote transport's
 *  recovery lifecycle the side chat's disconnect banner reads — Cordis guards
 *  service access without inject.
 *
 *  `remote` (0.1.7) is the Host Remote transport the "open in app" adapter
 *  reaches through; the adapter resolves the `remote.desktopFiles` namespace
 *  service by its full name with an unchecked read, so this entry alone is
 *  declared. Requiring the nested namespace here would gate the whole panel on
 *  one optional capability existing.
 */
export declare const inject: string[];
/**
 * Error boundary over the sidebar tree (root scope): a render error in the
 * sidebar SHELL itself must never blank the page silently — the shared
 * RenderBoundary shows a dismissible error strip and logs the stack. The
 * per-tab scope (sidebar.tsx) catches viewer/editor crashes first; this root
 * boundary stays as the last resort for Workbench/shell errors.
 */
/**
 * Client plugin body.
 * @param ctx - the client cordis context (slots, sessions).
 */
export declare function apply(ctx: Context): void;
