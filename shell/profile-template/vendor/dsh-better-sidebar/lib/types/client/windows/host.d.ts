import type { WindowContent, WindowDocumentContent, WindowHostController, WindowHostOptions } from './types.ts';
/** Whether one content value is a structured document descriptor. */
export declare function isWindowDocumentContent(content: WindowContent): content is WindowDocumentContent;
/** The unified-layer identity of one public window. */
export declare function windowHostLayerKey(id: string): string;
/**
 * Create one window host. Constructed once per client plugin activation by
 * {@link ../service.ts}; mounted exactly once by the client half.
 */
export declare function createWindowHost(options?: WindowHostOptions): WindowHostController;
