import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import {
    LayoutSchema,
    LayoutBox,
    LayoutField,
    BoxDataState,
    DataResponse,
    FieldValue,
} from '../types';

@Component({
    selector: 'generic-overview',
    standalone: true,
    templateUrl: './generic-overview.component.html',
    styleUrl: './generic-overview.component.css',
    imports: [CommonModule],
})
export class GenericOverview implements OnInit, OnChanges {
    @Input({ required: true }) layoutSchema: LayoutSchema | null = null;
    @Input({ required: true }) isLoadingLayout: boolean = true;
    @Input({ required: true }) layoutError: string | null = null;

    @Input({ required: true }) dataResponse: DataResponse | null = null;
    @Input({ required: true }) isLoadingData: boolean = true;
    @Input({ required: true }) dataError: string | null = null;

    // Map to store state of each box
    boxDataMap: Map<string, BoxDataState> = new Map();

    constructor(private sanitizer: DomSanitizer) {}

    ngOnInit() {
        this.updateBoxDataMap();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['dataResponse'] || changes['isLoadingData'] || changes['dataError']) {
            this.updateBoxDataMap();
        }
    }

    /**
     * Updates the data state map for each box
     */
    private updateBoxDataMap() {
        if (!this.layoutSchema) {
            return;
        }

        const newMap = new Map<string, BoxDataState>();

        // Iterate through all boxes in layout
        this.layoutSchema.rows.forEach((row) => {
            row.boxes.forEach((box) => {
                if (this.isLoadingData) {
                    newMap.set(box.id, { status: 'loading' });
                } else if (this.dataError) {
                    newMap.set(box.id, { status: 'error', message: this.dataError });
                } else if (this.dataResponse) {
                    // Create Map to store field values for this box
                    const fieldsMap = new Map<string, FieldValue>();

                    // For each field, get value by dataPath
                    box.fields.forEach((field) => {
                        if (field.dataPath) {
                            const value = this.getValueByPath(this.dataResponse, field.dataPath);
                            if (value !== undefined) {
                                // Determine value type and create FieldValue
                                const fieldValue = this.createFieldValue(value, field.dataPath);
                                if (fieldValue) {
                                    fieldsMap.set(field.fieldId, fieldValue);
                                }
                            }
                        }
                    });

                    newMap.set(box.id, { status: 'success', data: fieldsMap });
                } else {
                    // No response from server
                    newMap.set(box.id, {
                        status: 'error',
                        message: 'No data received from server',
                    });
                }
            });
        });

        this.boxDataMap = newMap;
    }

    /**
     * Get data state for a specific box
     */
    getBoxDataState(boxId: string): BoxDataState {
        return this.boxDataMap.get(boxId) || { status: 'loading' };
    }

    /**
     * Get field value by fieldId
     */
    getFieldValue(boxId: string, fieldId: string): FieldValue | null {
        const state = this.getBoxDataState(boxId);
        if (state.status === 'success') {
            return state.data.get(fieldId) || null;
        }
        return null;
    }

    /**
     * Format value for display
     */
    formatValue(fieldValue: FieldValue): string {
        switch (fieldValue.type) {
            case 'text':
                return fieldValue.value;
            case 'number':
                return fieldValue.value.toString();
            case 'decimal':
                return fieldValue.value.toFixed(2);
            case 'date':
                return this.formatDate(fieldValue.value);
            case 'datetime':
                return this.formatDateTime(fieldValue.value);
            case 'tag':
                return fieldValue.value;
            case 'html':
                return fieldValue.value;
            default:
                return '';
        }
    }

    /**
     * Format date
     */
    private formatDate(dateStr: string): string {
        const date = new Date(dateStr);
        return date.toLocaleDateString('pl-PL', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        });
    }

    /**
     * Format date and time
     */
    private formatDateTime(dateStr: string): string {
        const date = new Date(dateStr);
        return date.toLocaleString('pl-PL', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        });
    }

    /**
     * Get safe HTML
     */
    getSafeHtml(html: string): SafeHtml {
        return this.sanitizer.bypassSecurityTrustHtml(html);
    }

    /**
     * Get Bootstrap class for tag color
     */
    getTagColorClass(color: string): string {
        const colorMap: { [key: string]: string } = {
            primary: 'bg-primary',
            secondary: 'bg-secondary',
            success: 'bg-success',
            danger: 'bg-danger',
            warning: 'bg-warning',
            info: 'bg-info',
            light: 'bg-light',
            dark: 'bg-dark',
        };

        return colorMap[color] || 'bg-secondary';
    }

    /**
     * Split fields into two columns for wide boxes
     */
    splitFieldsIntoColumns(fields: LayoutField[]): [LayoutField[], LayoutField[]] {
        const half = Math.ceil(fields.length / 2);
        return [fields.slice(0, half), fields.slice(half)];
    }

    /**
     * Get error message from state
     */
    getErrorMessage(state: BoxDataState): string {
        return state.status === 'error' ? state.message : '';
    }

    /**
     * Get value from object by path (e.g., "accounting.initial.capital")
     */
    private getValueByPath(obj: any, path: string): any {
        if (!path || !obj) {
            return undefined;
        }
        return path.split('.').reduce((current, prop) => current?.[prop], obj);
    }

    /**
     * Create FieldValue from raw value, automatically determining type
     */
    private createFieldValue(value: any, dataPath: string): FieldValue {
        if (value === undefined || value === null) {
            return {
                type: 'text',
                value: '',
            };
        }

        // If object already contains type field, return as is (assumed to be in correct format)
        if (typeof value === 'object' && value.type && typeof value.type === 'string') {
            // This is already a ready FieldValue object
            return value as FieldValue;
        }

        // Determine type based on value
        if (typeof value === 'boolean') {
            return {
                type: 'tag',
                value: value ? 'Yes' : 'No',
                color: value ? 'success' : 'secondary',
            };
        }

        if (typeof value === 'number') {
            // If path contains keywords for monetary amounts
            if (
                dataPath.toLowerCase().includes('capital') ||
                dataPath.toLowerCase().includes('amount') ||
                dataPath.toLowerCase().includes('sum')
            ) {
                return {
                    type: 'decimal',
                    value: value,
                };
            }
            return {
                type: 'number',
                value: value,
            };
        }

        if (typeof value === 'string') {
            // Check if string is a date (ISO format)
            const dateRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2})?/;
            if (dateRegex.test(value)) {
                const date = new Date(value);
                if (!isNaN(date.getTime())) {
                    const hasTime = value.includes('T');
                    return {
                        type: hasTime ? 'datetime' : 'date',
                        value: value,
                    };
                }
            }

            // If string contains HTML tags
            if (/<[^>]+>/.test(value)) {
                return {
                    type: 'html',
                    value: value,
                };
            }

            // Plain text
            return {
                type: 'text',
                value: value,
            };
        }

        // For objects and arrays, convert to JSON string
        if (typeof value === 'object') {
            const jsonString = JSON.stringify(value, null, 2);
            return {
                type: 'text',
                value: jsonString,
            };
        }

        // Fallback - convert to string
        return {
            type: 'text',
            value: String(value),
        };
    }
}
