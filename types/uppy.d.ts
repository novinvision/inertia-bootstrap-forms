import type { FieldComponent, Locale } from '../index.js';
export declare const UppyInput: FieldComponent<{
    multiple?: boolean; useXHR?: boolean; XHRConfig?: object; url?: string; config?: object;
    errorHandler?: ((m: any) => void) | null; showRestrictionCaption?: boolean; locale?: Locale | null;
    /** Extra Uppy plugins: [{ plugin, options: { id }, dashboard?: boolean }] */
    plugins?: Array<{ plugin: any; options?: Record<string, any>; id?: string; dashboard?: boolean }>;
    /** Default export of '@uppy/vue/dashboard' — switches the UI to the Dashboard */
    dashboardComponent?: object | null;
    dashboardProps?: object;
}>;
