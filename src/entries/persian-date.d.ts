import type { FieldComponent, Locale } from '../index';

export declare const PersianDatePickerInput: FieldComponent<{
    calendar?: 'date' | 'datetime' | 'time' | 'year-month' | 'month' | string;
    view?: string;
    min?: string | null;
    max?: string | null;
    range?: boolean;
    locale?: Locale;
    format?: string;
    inputFormat?: string | null;
    editable?: boolean;
    simple?: boolean;
    placeholder?: string | null;
    inputClass?: string;
    pickerOptions?: Record<string, any>;
}>;

export default PersianDatePickerInput;