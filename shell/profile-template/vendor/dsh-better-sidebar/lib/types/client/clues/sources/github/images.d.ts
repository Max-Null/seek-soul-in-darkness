import type { MarkdownPathImages } from '@deepseek-ai/dsh-client-ui-primitives/client';
import type { JsonValue } from '../../../../clues/types.ts';
/** Only a provider-supplied repo and immutable ref may resolve GitHub-relative media. */
export declare function githubPathImages(data: JsonValue): MarkdownPathImages | undefined;
