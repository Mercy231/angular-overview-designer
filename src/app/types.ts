// Data value types for boxes
export type DataValueType = 'text' | 'number' | 'decimal' | 'date' | 'datetime' | 'tag' | 'html';

// Box display types
export type BoxDisplayType = 'key-value' | 'value-only';

// Base interface for field value
export interface BaseFieldValue {
    type: DataValueType;
}

// Text value type
export interface TextField extends BaseFieldValue {
    type: 'text';
    value: string;
}

// Number value type
export interface NumberField extends BaseFieldValue {
    type: 'number';
    value: number;
}

// Decimal number value type
export interface DecimalField extends BaseFieldValue {
    type: 'decimal';
    value: number;
}

// Date value type
export interface DateField extends BaseFieldValue {
    type: 'date';
    value: string; // ISO date string
}

// Date and time value type
export interface DateTimeField extends BaseFieldValue {
    type: 'datetime';
    value: string; // ISO datetime string
}

// Tag value type (with color)
export interface TagField extends BaseFieldValue {
    type: 'tag';
    value: string;
    color: string; // Bootstrap color classes: primary, secondary, success, danger, warning, info, light, dark
}

// HTML value type
export interface HtmlField extends BaseFieldValue {
    type: 'html';
    value: string;
}

// Union type for all value types (without key)
export type FieldValue =
    | TextField
    | NumberField
    | DecimalField
    | DateField
    | DateTimeField
    | TagField
    | HtmlField;

// Field definition in layout (key comes with layout)
export interface LayoutField {
    key: string; // Field key (name displayed to user)
    fieldId: string; // Unique field identifier
    dataPath?: string; // Path to data in object (e.g., "debtor.name" or "case.status")
}

// Box definition in layout (comes from server first)
export interface LayoutBox {
    id: string;
    title: string;
    icon: string; // CSS class for icon (e.g., Bootstrap Icons)
    width: 1 | 2; // 1 = one column, 2 = two columns (wide)
    displayType: BoxDisplayType; // Display type: 'key-value' or 'value-only'
    fields: LayoutField[]; // List of fields with keys
}

// Row definition in layout
export interface LayoutRow {
    id: string;
    boxes: LayoutBox[];
}

// Layout schema (first server response)
export interface LayoutSchema {
    version: string;
    rows: LayoutRow[];
}

// Data for one field (comes from server second)
export interface FieldData {
    fieldId: string;
    value: FieldValue;
}

// Data for one box (comes from server second)
export interface BoxData {
    boxId: string;
    fields: FieldData[];
}

// Box data loading state
export type BoxDataState =
    | { status: 'loading' }
    | { status: 'success'; data: Map<string, FieldValue> } // Map<fieldId, value>
    | { status: 'error'; message: string };

// Full data response (second server response)
// Now this is just a data object from which values are taken by dataPath
export interface DataResponse {
    [key: string]: any; // Object with arbitrary structure
}

// Server response for layout
export interface LayoutResponse {
    success: boolean;
    data?: LayoutSchema;
    error?: string;
}

// Server response for data
export interface DataFetchResponse {
    success: boolean;
    data?: DataResponse;
    error?: string;
}
