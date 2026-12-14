import { type ClueSourceCatalogEntry } from './source-catalog.ts';
/** Props of the catalog body (tests inject a custom/empty catalog). */
export interface SourceCatalogBodyProps {
    /** Defaults to the shipped source-plugin catalog. */
    readonly entries?: readonly ClueSourceCatalogEntry[];
}
/**
 * Render the source-plugin catalog body.
 * @param props - optional catalog override (tests / future host catalog).
 */
export declare function SourceCatalogBody(props?: SourceCatalogBodyProps): import("react").JSX.Element;
