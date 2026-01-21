import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Service } from './data/data';
import { GenericOverview } from './generic-overview/generic-overview.component';
import { LayoutEditorModal } from './layout-editor-modal/layout-editor-modal.component';
import { LayoutSchema, DataResponse } from './types';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [CommonModule, GenericOverview, LayoutEditorModal],
    providers: [Service],
    templateUrl: './app.component.html',
    styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
    title = 'Angular Overview Designer';

    // Layout loading state
    isLoadingLayout: boolean = false;
    layoutSchema: LayoutSchema | null = null;
    layoutError: string | null = null;

    // Data loading state
    isLoadingData: boolean = false;
    dataResponse: DataResponse | null = null;
    dataError: string | null = null;

    // Testing flags
    simulateLayoutError: boolean = false;
    simulateDataError: boolean = false;

    // Layout editor modal state
    isEditorModalOpen: boolean = false;

    constructor(private service: Service) {}

    ngOnInit() {
        this.loadLayoutAndData();
    }

    /**
     * Load layout and data (simulates real scenario)
     */
    loadLayoutAndData() {
        // Reset state
        this.resetState();

        // Load layout first
        this.isLoadingLayout = true;

        const layoutObservable = this.simulateLayoutError
            ? this.service.getLayoutWithError()
            : this.service.getLayout();

        layoutObservable.subscribe({
            next: (response) => {
                this.isLoadingLayout = false;
                if (response.success && response.data) {
                    this.layoutSchema = response.data;
                    this.layoutError = null;

                    // After successful layout loading, start loading data
                    this.loadData();
                } else {
                    this.layoutError = response.error || 'Failed to load layout';
                }
            },
            error: (error) => {
                this.isLoadingLayout = false;
                this.layoutError = 'Network error while loading layout';
                console.error('Layout loading error:', error);
            },
        });
    }

    /**
     * Load only data
     */
    loadData() {
        this.isLoadingData = true;
        this.dataError = null;
        this.dataResponse = null;

        const dataObservable = this.simulateDataError
            ? this.service.getDataWithError()
            : this.service.getData();

        dataObservable.subscribe({
            next: (response) => {
                this.isLoadingData = false;
                if (response.success && response.data) {
                    this.dataResponse = response.data;
                    this.dataError = null;
                } else {
                    this.dataError = response.error || 'Failed to load data';
                }
            },
            error: (error) => {
                this.isLoadingData = false;
                this.dataError = 'Network error while loading data';
                console.error('Data loading error:', error);
            },
        });
    }

    /**
     * Reset state
     */
    private resetState() {
        this.layoutSchema = null;
        this.layoutError = null;
        this.dataResponse = null;
        this.dataError = null;
        this.isLoadingLayout = false;
        this.isLoadingData = false;
    }

    /**
     * Toggle layout error simulation
     */
    toggleLayoutError() {
        this.simulateLayoutError = !this.simulateLayoutError;
        console.log('Simulate layout error:', this.simulateLayoutError);
    }

    /**
     * Toggle data error simulation
     */
    toggleDataError() {
        this.simulateDataError = !this.simulateDataError;
        console.log('Simulate data error:', this.simulateDataError);
    }

    /**
     * Reload only data
     */
    reloadData() {
        if (this.layoutSchema) {
            this.loadData();
        }
    }

    /**
     * Open layout editor modal
     */
    openLayoutEditor() {
        this.isEditorModalOpen = true;
    }

    /**
     * Close layout editor modal
     */
    closeLayoutEditor() {
        this.isEditorModalOpen = false;
    }

    /**
     * Save layout changes
     */
    saveLayoutChanges(updatedLayout: LayoutSchema) {
        console.log('Saving layout:', updatedLayout);

        // Save layout to service
        this.service.saveLayout(updatedLayout).subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.layoutSchema = response.data;
                    this.isEditorModalOpen = false;

                    // Reload data after layout change
                    this.loadData();

                    console.log('Layout saved successfully');
                } else {
                    console.error('Failed to save layout');
                }
            },
            error: (error) => {
                console.error('Error saving layout:', error);
            },
        });
    }
}
