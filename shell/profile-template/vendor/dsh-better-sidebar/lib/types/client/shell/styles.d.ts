type StyleMount = (id: string, css: string) => void;
export declare const collectStyle: StyleMount;
export declare const activeStyleMount: () => StyleMount | undefined;
export declare function mountStyles(): () => void;
export {};
