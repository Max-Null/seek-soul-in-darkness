import type { SelectionSettings } from '../../shared/selection-settings.ts';
/** The settings document uses the same revision-guarded writer as the other groups. */
export declare function SelectionSettingsPanel({ value, sessionId, onChange }: {
    value: SelectionSettings;
    sessionId?: string;
    onChange: (value: SelectionSettings) => void;
}): import("react").JSX.Element;
