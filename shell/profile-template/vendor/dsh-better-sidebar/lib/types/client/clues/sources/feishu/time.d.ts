/** The BCP-47 locale used for date/time presentation (the app's zh branch). */
export declare function appLocaleId(): string;
/** App-locale date + time; the raw value when it is not parseable. */
export declare function appDateTime(value: string | number): string;
/** App-locale date only (all-day times). */
export declare function appDate(value: string | number): string;
