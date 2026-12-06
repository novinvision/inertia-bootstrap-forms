import type { FieldComponent, Locale } from '../index.js';
import type { DefineComponent } from 'vue';
import type { FieldProps } from '../index.js';
import type { UppyInput } from './uppy.js';
export declare const UppyDashboardInput: DefineComponent<
    FieldProps & {
        webcam?: boolean | Record<string, any>;
        audio?: boolean | Record<string, any>;
        dashboardProps?: object;
        multiple?: boolean; url?: string; config?: object; XHRConfig?: object; locale?: Locale | null;
    }
>;
