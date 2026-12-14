/** Source kind stamped on a one-shot request's synthetic user message. */
export declare const LLM_REQUEST_SOURCE_KIND = "plugin:dsh-better-sidebar:llm";
declare module '@deepseek-ai/dsh-llm' {
    interface MessageSourceMap {
        'dsh-better-sidebar-llm-request': {
            readonly kind: typeof LLM_REQUEST_SOURCE_KIND;
            readonly form: 'catalog';
        };
    }
}
