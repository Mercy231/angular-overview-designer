import {
    Component,
    Input,
    Output,
    EventEmitter,
    OnInit,
    OnChanges,
    SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';
import {
    DragDropModule,
    CdkDragDrop,
    moveItemInArray,
    transferArrayItem,
    CdkDrag,
    CdkDropList,
} from '@angular/cdk/drag-drop';
import {
    LayoutSchema,
    LayoutRow,
    LayoutBox,
    LayoutField,
    BoxDisplayType,
    DataValueType,
} from '../types';

interface BlockTemplate {
    id: string;
    displayType: BoxDisplayType;
    title: string;
    icon: string;
    description: string;
}

@Component({
    selector: 'layout-editor-modal',
    standalone: true,
    imports: [CommonModule, FormsModule, DragDropModule, ScrollingModule],
    templateUrl: './layout-editor-modal.component.html',
    styleUrl: './layout-editor-modal.component.css',
})
export class LayoutEditorModal implements OnInit, OnChanges {
    @Input() isOpen: boolean = false;
    @Input() layoutSchema: LayoutSchema | null = null;
    @Output() close = new EventEmitter<void>();
    @Output() save = new EventEmitter<LayoutSchema>();

    editableLayout: LayoutSchema | null = null;
    selectedBox: LayoutBox | null = null;

    blockTemplates: BlockTemplate[] = [
        {
            id: 'key-value-template',
            displayType: 'key-value',
            title: 'Key-Value Block',
            icon: 'bi-list-ul',
            description: 'Block with labeled fields',
        },
        {
            id: 'value-only-template',
            displayType: 'value-only',
            title: 'Value-Only Block',
            icon: 'bi-text-paragraph',
            description: 'Single value display',
        },
    ];

    availableDataTypes: DataValueType[] = [
        'text',
        'number',
        'decimal',
        'date',
        'datetime',
        'tag',
        'html',
    ];

    private boxCounter = 1;
    private fieldCounter = 1;
    private rowCounter = 1;
    private autoScrollInterval: any = null;

    addBlockAtStart(template: BlockTemplate): void {
        if (!this.editableLayout) return;

        const newBox = this.createBoxFromTemplate(template);
        const newRow: LayoutRow = {
            id: `row-${this.rowCounter++}`,
            boxes: [newBox],
        };

        this.editableLayout.rows.unshift(newRow);
        this.normalizeRows();
        this.selectedBox = newBox;
    }

    ngOnInit() {
        this.initializeLayout();
        this.setupFastAutoScroll();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['layoutSchema'] && !changes['layoutSchema'].firstChange) {
            this.initializeLayout();
        }
        if (changes['isOpen']) {
            if (this.isOpen) {
                document.body.style.overflow = 'hidden';
                document.body.style.position = 'fixed';
                document.body.style.width = '100%';
                document.body.style.height = '100%';
            } else {
                document.body.style.overflow = '';
                document.body.style.position = '';
                document.body.style.width = '';
                document.body.style.height = '';
                this.stopAutoScroll();
            }
        }
    }

    private setupFastAutoScroll() {
        // Listen for drag start/move events to trigger faster auto-scroll
        document.addEventListener('dragover', this.handleDragMove.bind(this));
        document.addEventListener('dragend', this.stopAutoScroll.bind(this));
    }

    private handleDragMove(event: DragEvent) {
        const layoutContent = document.querySelector('.layout-content') as HTMLElement;
        if (!layoutContent) return;

        const rect = layoutContent.getBoundingClientRect();
        const scrollThreshold = 100; // Distance from edge to trigger scroll
        const scrollSpeed = 15; // Pixels per frame (increased from CDK default ~2-3)

        const distanceFromTop = event.clientY - rect.top;
        const distanceFromBottom = rect.bottom - event.clientY;

        if (distanceFromTop < scrollThreshold && distanceFromTop > 0) {
            // Scroll up
            if (!this.autoScrollInterval) {
                this.autoScrollInterval = setInterval(() => {
                    layoutContent.scrollTop -= scrollSpeed;
                }, 16); // ~60fps
            }
        } else if (distanceFromBottom < scrollThreshold && distanceFromBottom > 0) {
            // Scroll down
            if (!this.autoScrollInterval) {
                this.autoScrollInterval = setInterval(() => {
                    layoutContent.scrollTop += scrollSpeed;
                }, 16); // ~60fps
            }
        } else {
            this.stopAutoScroll();
        }
    }

    private stopAutoScroll() {
        if (this.autoScrollInterval) {
            clearInterval(this.autoScrollInterval);
            this.autoScrollInterval = null;
        }
    }

    private initializeLayout() {
        if (this.layoutSchema) {
            this.editableLayout = JSON.parse(JSON.stringify(this.layoutSchema));
            this.updateCounters();
        } else {
            this.editableLayout = {
                version: '1.0',
                rows: [],
            };
        }
        this.selectedBox = null;
    }

    private updateCounters() {
        if (!this.editableLayout) return;

        let maxBoxId = 0;
        let maxFieldId = 0;
        let maxRowId = 0;

        this.editableLayout.rows.forEach((row) => {
            const rowNum = parseInt(row.id.replace('row-', ''));
            if (!isNaN(rowNum) && rowNum > maxRowId) {
                maxRowId = rowNum;
            }

            row.boxes.forEach((box) => {
                const boxNum = parseInt(box.id.replace('box-', ''));
                if (!isNaN(boxNum) && boxNum > maxBoxId) {
                    maxBoxId = boxNum;
                }

                box.fields.forEach((field) => {
                    const fieldNum = parseInt(field.fieldId.replace('field-', ''));
                    if (!isNaN(fieldNum) && fieldNum > maxFieldId) {
                        maxFieldId = fieldNum;
                    }
                });
            });
        });

        this.boxCounter = maxBoxId + 1;
        this.fieldCounter = maxFieldId + 1;
        this.rowCounter = maxRowId + 1;
    }

    onPaletteDragStart() {}

    /**
     * Drop block from palette or move within layout
     */
    onDropInRow(event: CdkDragDrop<LayoutBox[]>, rowIndex: number) {
        if (!this.editableLayout) return;

        const row = this.editableLayout.rows[rowIndex];

        if (event.previousContainer === event.container) {
            moveItemInArray(row.boxes, event.previousIndex, event.currentIndex);
        } else if (event.previousContainer.id === 'palette-list') {
            const template = event.item.data as BlockTemplate;
            const newBox = this.createBoxFromTemplate(template);
            row.boxes.splice(event.currentIndex, 0, newBox);
            this.selectedBox = newBox;
        } else {
            transferArrayItem(
                event.previousContainer.data as LayoutBox[],
                row.boxes,
                event.previousIndex,
                event.currentIndex,
            );
        }

        this.normalizeRows();
    }

    onDropBetweenRows(event: CdkDragDrop<any>, position: number) {
        if (!this.editableLayout) return;

        let newBox: LayoutBox;

        if (event.previousContainer.id === 'palette-list') {
            const template = event.item.data as BlockTemplate;
            newBox = this.createBoxFromTemplate(template);
        } else {
            const sourceRow = event.previousContainer.data as LayoutBox[];
            newBox = sourceRow[event.previousIndex];
            sourceRow.splice(event.previousIndex, 1);
        }

        const newRow: LayoutRow = {
            id: `row-${this.rowCounter++}`,
            boxes: [newBox],
        };

        this.editableLayout.rows.splice(position, 0, newRow);
        this.selectedBox = newBox;
        this.normalizeRows();
    }

    private createBoxFromTemplate(template: BlockTemplate): LayoutBox {
        const box: LayoutBox = {
            id: `box-${this.boxCounter++}`,
            title: 'New Block',
            icon: 'bi-square',
            width: 1,
            displayType: template.displayType,
            fields: [],
        };

        // Add one empty field by default
        box.fields.push(
            this.createEmptyField(template.displayType === 'key-value' ? 'Key' : 'Content'),
        );

        return box;
    }

    private createEmptyField(key: string): LayoutField {
        return {
            key: key,
            fieldId: `field-${this.fieldCounter++}`,
            dataPath: '',
        };
    }

    private normalizeRows() {
        if (!this.editableLayout) return;

        this.editableLayout.rows = this.editableLayout.rows.filter((row) => row.boxes.length > 0);

        this.editableLayout.rows.forEach((row) => {
            if (row.boxes.length === 1) {
                row.boxes[0].width = 2;
            } else if (row.boxes.length === 2) {
                row.boxes[0].width = 1;
                row.boxes[1].width = 1;
            } else if (row.boxes.length > 2) {
                const extraBoxes = row.boxes.splice(2);
                row.boxes[0].width = 1;
                row.boxes[1].width = 1;

                extraBoxes.forEach((box) => {
                    const newRow: LayoutRow = {
                        id: `row-${this.rowCounter++}`,
                        boxes: [box],
                    };
                    this.editableLayout!.rows.push(newRow);
                });
            }
        });
    }

    selectBox(box: LayoutBox) {
        this.selectedBox = box;
    }

    deleteBox(rowIndex: number, boxIndex: number) {
        if (!this.editableLayout) return;

        const row = this.editableLayout.rows[rowIndex];
        const deletedBox = row.boxes[boxIndex];

        row.boxes.splice(boxIndex, 1);

        if (this.selectedBox?.id === deletedBox.id) {
            this.selectedBox = null;
        }

        this.normalizeRows();
    }

    moveBoxUp(rowIndex: number, boxIndex: number) {
        if (!this.editableLayout) return;

        const currentRow = this.editableLayout.rows[rowIndex];

        if (boxIndex > 0) {
            [currentRow.boxes[boxIndex], currentRow.boxes[boxIndex - 1]] = [
                currentRow.boxes[boxIndex - 1],
                currentRow.boxes[boxIndex],
            ];
        } else if (rowIndex > 0) {
            const box = currentRow.boxes.splice(boxIndex, 1)[0];
            this.editableLayout.rows[rowIndex - 1].boxes.push(box);
            this.normalizeRows();
        }
    }

    moveBoxDown(rowIndex: number, boxIndex: number) {
        if (!this.editableLayout) return;

        const currentRow = this.editableLayout.rows[rowIndex];

        if (boxIndex < currentRow.boxes.length - 1) {
            [currentRow.boxes[boxIndex], currentRow.boxes[boxIndex + 1]] = [
                currentRow.boxes[boxIndex + 1],
                currentRow.boxes[boxIndex],
            ];
        } else if (rowIndex < this.editableLayout.rows.length - 1) {
            const box = currentRow.boxes.splice(boxIndex, 1)[0];
            this.editableLayout.rows[rowIndex + 1].boxes.unshift(box);
            this.normalizeRows();
        }
    }

    addFieldToSelectedBox() {
        if (!this.selectedBox) return;

        const fieldNumber = this.selectedBox.fields.length + 1;
        const newField = this.createEmptyField(`Field ${fieldNumber}`);
        this.selectedBox.fields.push(newField);
    }

    deleteField(fieldIndex: number) {
        if (!this.selectedBox) return;

        this.selectedBox.fields.splice(fieldIndex, 1);
    }

    moveFieldUp(fieldIndex: number) {
        if (!this.selectedBox || fieldIndex === 0) return;

        [this.selectedBox.fields[fieldIndex], this.selectedBox.fields[fieldIndex - 1]] = [
            this.selectedBox.fields[fieldIndex - 1],
            this.selectedBox.fields[fieldIndex],
        ];
    }

    moveFieldDown(fieldIndex: number) {
        if (!this.selectedBox || fieldIndex === this.selectedBox.fields.length - 1) return;

        [this.selectedBox.fields[fieldIndex], this.selectedBox.fields[fieldIndex + 1]] = [
            this.selectedBox.fields[fieldIndex + 1],
            this.selectedBox.fields[fieldIndex],
        ];
    }

    onSave() {
        if (this.editableLayout) {
            this.save.emit(this.editableLayout);
        }
        this.onClose();
    }

    onClose() {
        this.selectedBox = null;
        document.body.style.overflow = '';
        this.close.emit();
    }

    onBackdropClick(event: MouseEvent) {
        if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
            this.onClose();
        }
    }

    canDropIntoRow = (drag: CdkDrag, drop: CdkDropList): boolean => {
        const targetRow = drop.data as LayoutBox[];
        return targetRow.length < 2;
    };
}
