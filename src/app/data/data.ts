import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { LayoutSchema, LayoutResponse, DataResponse, DataFetchResponse } from '../types';

const debtCaseData = {
    caseNumber: 'W/7000342',
    stage: {
        type: 'tag',
        value: 'SĄDOWY',
        color: 'danger',
    },
    stageId: 1,
    bankAccount: '41114010107107904197000342',
    serviceStart: '2016-12-08T12:22:54.0000000Z',
    serviceEnd: '2012-10-08T12:22:54.0000000Z',
    operatorId: 7,
    operatorName: 'Bakk BAKK',
    isLocked: false,
    isClosed: false,
    caseTypeId: 1,
    caseComment:
        '<b>Html formatted</b> <i>Lorem ipsum dolor sit amet</i>, consectetur adipiscing elit. In arcu tellus, pharetra non ex sit amet, porta gravida lacus. Ut augue urna, aliquam eu pharetra vitae, gravida at nulla. Suspendisse sit amet justo molestie sem tempus ultrices sit amet semper elit. Nulla quis turpis eget metus ornare posuere. Morbi molestie a metus tristique tristique. Nam malesuada quis justo sed dapibus. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Praesent gravida enim quis enim imperdiet, a sagittis tortor aliquam. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Aenean neque libero, commodo sed molestie a, aliquet id magna.',
};

const debtorInfo = {
    debtorId: 2396540,
    debtorName: 'Stefania Laskowska (Bayern Munich)',
    debtorAddress: {
        id: 9,
        street: 'ul. Poprzeczna',
        houseNo: '142',
        flatNo: '4',
        postalCode: '10-339',
        city: 'Olsztyn',
        country: 'Polska',
        string: '10-339 Olsztyn, ul. Poprzeczna 142/4, Polska',
    },
    debtorEmail: 'stefanialaskowska@testbakk.com',
    debtorNip: '9719500528',
    debtorPesel: '73110528786',
    debtorRegon: '652994033',
    debtorPhone: '+48 9 266 8434 515',
};

const accountings = {
    debtBalancesCard: {
        initialDebt: {
            capital: 9482.58,
            interestStatutory: 0.0,
            interestStatutoryCurrent: 0.0,
            interestPenatly: null,
            interestAgreemental: 0.0,
            costs: 638.38,
            costsCourtFees: 0.0,
            costsLegalRepresentation: 0.0,
            sum: 10120.96,
            caption: null,
            interestSum: 0.0,
            costsSum: 638.38,
        },
        otherDebt: {
            capital: 0.0,
            interestStatutory: 0.0,
            interestStatutoryCurrent: 13.08,
            interestPenatly: 0.0,
            interestAgreemental: 0.0,
            costs: 0.0,
            costsCourtFees: 0.0,
            costsLegalRepresentation: 0.0,
            sum: 13.08,
            caption: null,
            interestSum: 13.08,
            costsSum: 0.0,
        },
        current: {
            capital: 5609.58,
            interestStatutory: 0.0,
            interestStatutoryCurrent: 13.08,
            interestPenatly: 0.0,
            interestAgreemental: 0.0,
            costs: 0.0,
            costsCourtFees: 0.0,
            costsLegalRepresentation: 0.0,
            sum: 5622.66,
            caption: null,
            interestSum: 13.08,
            costsSum: 0.0,
        },
        paid: {
            capital: 3873.0,
            interestStatutory: 0.0,
            interestStatutoryCurrent: 0.0,
            interestPenatly: 0.0,
            interestAgreemental: 0.0,
            costs: 638.38,
            costsCourtFees: 0.0,
            costsLegalRepresentation: 0.0,
            sum: 4511.38,
            caption: null,
            interestSum: 0.0,
            costsSum: 638.38,
        },
        remissed: {
            capital: 0.0,
            interestStatutory: 0.0,
            interestStatutoryCurrent: 0.0,
            interestPenatly: 0.0,
            interestAgreemental: 0.0,
            costs: null,
            costsCourtFees: 0.0,
            costsLegalRepresentation: 0.0,
            sum: 0.0,
            caption: null,
            interestSum: 0.0,
            costsSum: 0.0,
        },
    },
    debtAccountingsCard: {
        totalAccountings: 4511.38,
        lastAccounting: 1000,
        lastAccountingDate: '2016-11-18T00:00:00.0000000Z',
        overpayment: 0,
    },
};

// Layout schema - first server response (with field keys)
const layoutSchema: LayoutSchema = {
    version: '1.0',
    rows: [
        {
            id: 'row-1',
            boxes: [
                {
                    id: 'box-case',
                    title: 'Case Information',
                    icon: 'bi bi-briefcase',
                    width: 1,
                    displayType: 'key-value',
                    fields: [
                        { key: 'Case Number', fieldId: 'case-number', dataPath: 'case.number' },
                        { key: 'Stage', fieldId: 'case-stage', dataPath: 'case.stage' },
                        { key: 'Stage ID', fieldId: 'case-stage-id', dataPath: 'case.stageId' },
                        { key: 'IBAN', fieldId: 'case-iban', dataPath: 'case.iban' },
                        { key: 'Operator', fieldId: 'case-operator', dataPath: 'case.operator' },
                        { key: 'Case Type ID', fieldId: 'case-type-id', dataPath: 'case.typeId' },
                    ],
                },
                {
                    id: 'box-debtor',
                    title: 'Main Debtor',
                    icon: 'bi bi-person',
                    width: 1,
                    displayType: 'key-value',
                    fields: [
                        { key: 'Name', fieldId: 'debtor-name', dataPath: 'debtor.name' },
                        { key: 'Address', fieldId: 'debtor-address', dataPath: 'debtor.address' },
                        { key: 'Email', fieldId: 'debtor-email', dataPath: 'debtor.email' },
                        { key: 'Phone', fieldId: 'debtor-phone', dataPath: 'debtor.phone' },
                        { key: 'NIP', fieldId: 'debtor-nip', dataPath: 'debtor.nip' },
                        { key: 'PESEL', fieldId: 'debtor-pesel', dataPath: 'debtor.pesel' },
                    ],
                },
            ],
        },
        {
            id: 'row-2',
            boxes: [
                {
                    id: 'box-comment',
                    title: 'Case Comment',
                    icon: 'bi bi-chat-left-text',
                    width: 2,
                    displayType: 'value-only',
                    fields: [{ key: 'Comment', fieldId: 'comment-text', dataPath: 'case.comment' }],
                },
            ],
        },
        {
            id: 'row-3',
            boxes: [
                {
                    id: 'box-accounting',
                    title: 'Accounting Information',
                    icon: 'bi bi-calculator',
                    width: 2,
                    displayType: 'key-value',
                    fields: [
                        {
                            key: 'Initial Capital',
                            fieldId: 'acc-init-capital',
                            dataPath: 'accounting.initial.capital',
                        },
                        {
                            key: 'Initial Costs',
                            fieldId: 'acc-init-costs',
                            dataPath: 'accounting.initial.costs',
                        },
                        {
                            key: 'Initial Sum',
                            fieldId: 'acc-init-sum',
                            dataPath: 'accounting.initial.sum',
                        },
                        {
                            key: 'Current Capital',
                            fieldId: 'acc-curr-capital',
                            dataPath: 'accounting.current.capital',
                        },
                        {
                            key: 'Current Interest',
                            fieldId: 'acc-curr-interest',
                            dataPath: 'accounting.current.interest',
                        },
                        {
                            key: 'Current Sum',
                            fieldId: 'acc-curr-sum',
                            dataPath: 'accounting.current.sum',
                        },
                        {
                            key: 'Paid Capital',
                            fieldId: 'acc-paid-capital',
                            dataPath: 'accounting.paid.capital',
                        },
                        {
                            key: 'Paid Costs',
                            fieldId: 'acc-paid-costs',
                            dataPath: 'accounting.paid.costs',
                        },
                        {
                            key: 'Total Paid',
                            fieldId: 'acc-total-paid',
                            dataPath: 'accounting.paid.total',
                        },
                    ],
                },
            ],
        },
        {
            id: 'row-4',
            boxes: [
                {
                    id: 'box-dates',
                    title: 'Important Dates',
                    icon: 'bi bi-calendar-event',
                    width: 1,
                    displayType: 'key-value',
                    fields: [
                        {
                            key: 'Service Start',
                            fieldId: 'date-service-start',
                            dataPath: 'dates.serviceStart',
                        },
                        {
                            key: 'Service End',
                            fieldId: 'date-service-end',
                            dataPath: 'dates.serviceEnd',
                        },
                        {
                            key: 'Last Update',
                            fieldId: 'date-last-update',
                            dataPath: 'dates.lastUpdate',
                        },
                        {
                            key: 'Created At',
                            fieldId: 'date-created-at',
                            dataPath: 'dates.createdAt',
                        },
                    ],
                },
                {
                    id: 'box-financial',
                    title: 'Financial Summary',
                    icon: 'bi bi-currency-dollar',
                    width: 1,
                    displayType: 'key-value',
                    fields: [
                        {
                            key: 'Total Accountings',
                            fieldId: 'fin-total-acc',
                            dataPath: 'financial.totalAccounting',
                        },
                        {
                            key: 'Last Accounting',
                            fieldId: 'fin-last-acc',
                            dataPath: 'financial.lastAccounting',
                        },
                        {
                            key: 'Last Accounting Date',
                            fieldId: 'fin-last-acc-date',
                            dataPath: 'financial.lastAccountingDate',
                        },
                        {
                            key: 'Overpayment',
                            fieldId: 'fin-overpayment',
                            dataPath: 'financial.overpayment',
                        },
                        {
                            key: 'Payment Status',
                            fieldId: 'fin-payment-status',
                            dataPath: 'financial.paymentStatus',
                        },
                    ],
                },
            ],
        },
    ],
};

// Box data - second server response (values only without keys)
const dataResponse: DataResponse = {
    boxes: [
        {
            boxId: 'box-case',
            fields: [
                { fieldId: 'case-number', value: { type: 'text', value: 'W/7000342' } },
                { fieldId: 'case-status', value: { type: 'tag', value: 'Open', color: 'success' } },
                { fieldId: 'case-stage', value: { type: 'tag', value: 'SĄDOWY', color: 'danger' } },
                {
                    fieldId: 'case-iban',
                    value: { type: 'text', value: '41114010107107904197000342' },
                },
                { fieldId: 'case-operator', value: { type: 'text', value: 'Bakk BAKK' } },
                { fieldId: 'case-type-id', value: { type: 'number', value: 1 } },
            ],
        },
        {
            boxId: 'box-debtor',
            fields: [
                { fieldId: 'debtor-name', value: { type: 'text', value: 'Stefania Laskowska' } },
                {
                    fieldId: 'debtor-address',
                    value: { type: 'text', value: '10-339 Olsztyn, ul. Poprzeczna 142/4' },
                },
                {
                    fieldId: 'debtor-email',
                    value: { type: 'text', value: 'stefanialaskowska@testbakk.com' },
                },
                { fieldId: 'debtor-phone', value: { type: 'text', value: '+48 9 266 8434 515' } },
                { fieldId: 'debtor-nip', value: { type: 'text', value: '9719500528' } },
                { fieldId: 'debtor-pesel', value: { type: 'text', value: '73110528786' } },
            ],
        },
        {
            boxId: 'box-comment',
            fields: [
                {
                    fieldId: 'comment-text',
                    value: {
                        type: 'html',
                        value: '<b>Html formatted comment</b><br><i>Lorem ipsum dolor sit amet</i>, consectetur adipiscing elit. In arcu tellus, pharetra non ex sit amet, porta gravida lacus. Ut augue urna, aliquam eu pharetra vitae, gravida at nulla. Suspendisse sit amet justo molestie sem tempus ultrices sit amet semper elit.<br><br>Nulla quis turpis eget metus ornare posuere. Morbi molestie a metus tristique tristique. Nam malesuada quis justo sed dapibus.',
                    },
                },
            ],
        },
        {
            boxId: 'box-accounting',
            fields: [
                { fieldId: 'acc-init-capital', value: { type: 'decimal', value: 9482.58 } },
                { fieldId: 'acc-init-costs', value: { type: 'decimal', value: 638.38 } },
                { fieldId: 'acc-init-sum', value: { type: 'decimal', value: 10120.96 } },
                { fieldId: 'acc-curr-capital', value: { type: 'decimal', value: 5609.58 } },
                { fieldId: 'acc-curr-interest', value: { type: 'decimal', value: 13.08 } },
                { fieldId: 'acc-curr-sum', value: { type: 'decimal', value: 5622.66 } },
                { fieldId: 'acc-paid-capital', value: { type: 'decimal', value: 3873.0 } },
                { fieldId: 'acc-paid-costs', value: { type: 'decimal', value: 638.38 } },
                { fieldId: 'acc-total-paid', value: { type: 'decimal', value: 4511.38 } },
            ],
        },
        {
            boxId: 'box-dates',
            fields: [
                { fieldId: 'date-service-start', value: { type: 'date', value: '2016-12-08' } },
                { fieldId: 'date-service-end', value: { type: 'date', value: '2024-10-08' } },
                {
                    fieldId: 'date-last-update',
                    value: { type: 'datetime', value: '2024-12-08T14:30:00' },
                },
                {
                    fieldId: 'date-created-at',
                    value: { type: 'datetime', value: '2016-11-18T10:15:00' },
                },
            ],
        },
        {
            boxId: 'box-financial',
            fields: [
                { fieldId: 'fin-total-acc', value: { type: 'decimal', value: 4511.38 } },
                { fieldId: 'fin-last-acc', value: { type: 'decimal', value: 1000.0 } },
                { fieldId: 'fin-last-acc-date', value: { type: 'date', value: '2016-11-18' } },
                { fieldId: 'fin-overpayment', value: { type: 'decimal', value: 0.0 } },
                {
                    fieldId: 'fin-payment-status',
                    value: { type: 'tag', value: 'Pending', color: 'warning' },
                },
            ],
        },
    ],
};

// Full data object for use with dataPath
const fullDataObject = {
    case: {
        number: debtCaseData.caseNumber,
        stage: debtCaseData.stage, // Tag type (danger - red)
        stageId: debtCaseData.stageId,
        iban: debtCaseData.bankAccount,
        operator: debtCaseData.operatorName,
        typeId: debtCaseData.caseTypeId,
        comment: debtCaseData.caseComment, // HTML type
        isLocked: {
            type: 'tag',
            value: debtCaseData.isLocked ? 'Locked' : 'Unlocked',
            color: debtCaseData.isLocked ? 'danger' : 'success',
        }, // Tag type with boolean logic
        isClosed: {
            type: 'tag',
            value: debtCaseData.isClosed ? 'Closed' : 'Active',
            color: debtCaseData.isClosed ? 'secondary' : 'primary',
        }, // Tag type with boolean logic
    },
    debtor: {
        id: debtorInfo.debtorId, // Number type
        name: debtorInfo.debtorName, // Text type
        address: debtorInfo.debtorAddress.string, // Text type
        email: debtorInfo.debtorEmail, // Text type
        phone: debtorInfo.debtorPhone, // Text type
        nip: debtorInfo.debtorNip, // Text type
        pesel: debtorInfo.debtorPesel, // Text type
        regon: debtorInfo.debtorRegon, // Text type
        addressDetails: {
            street: debtorInfo.debtorAddress.street,
            houseNo: debtorInfo.debtorAddress.houseNo,
            flatNo: debtorInfo.debtorAddress.flatNo,
            postalCode: debtorInfo.debtorAddress.postalCode,
            city: debtorInfo.debtorAddress.city,
            country: debtorInfo.debtorAddress.country,
        },
    },
    accounting: {
        initial: {
            capital: accountings.debtBalancesCard.initialDebt.capital, // Decimal type
            costs: accountings.debtBalancesCard.initialDebt.costs, // Decimal type
            sum: accountings.debtBalancesCard.initialDebt.sum, // Decimal type
            interestSum: accountings.debtBalancesCard.initialDebt.interestSum, // Decimal type
            costsSum: accountings.debtBalancesCard.initialDebt.costsSum, // Decimal type
        },
        current: {
            capital: accountings.debtBalancesCard.current.capital, // Decimal type
            interest: accountings.debtBalancesCard.current.interestStatutoryCurrent, // Decimal type
            sum: accountings.debtBalancesCard.current.sum, // Decimal type
            interestSum: accountings.debtBalancesCard.current.interestSum, // Decimal type
            costsSum: accountings.debtBalancesCard.current.costsSum, // Decimal type
        },
        paid: {
            capital: accountings.debtBalancesCard.paid.capital, // Decimal type
            costs: accountings.debtBalancesCard.paid.costs, // Decimal type
            total: accountings.debtBalancesCard.paid.sum, // Decimal type
            interestSum: accountings.debtBalancesCard.paid.interestSum, // Decimal type
            costsSum: accountings.debtBalancesCard.paid.costsSum, // Decimal type
        },
        other: {
            capital: accountings.debtBalancesCard.otherDebt.capital,
            interest: accountings.debtBalancesCard.otherDebt.interestStatutoryCurrent,
            sum: accountings.debtBalancesCard.otherDebt.sum,
        },
        remissed: {
            capital: accountings.debtBalancesCard.remissed.capital,
            sum: accountings.debtBalancesCard.remissed.sum,
        },
    },
    dates: {
        serviceStart: debtCaseData.serviceStart, // DateTime type (auto-detected)
        serviceEnd: debtCaseData.serviceEnd, // DateTime type (auto-detected)
        lastUpdate: '2024-12-08T14:30:00.0000000Z', // DateTime type
        createdAt: '2016-11-18T10:15:00.0000000Z', // DateTime type
    },
    financial: {
        totalAccounting: accountings.debtAccountingsCard.totalAccountings, // Decimal type
        lastAccounting: accountings.debtAccountingsCard.lastAccounting, // Decimal type
        lastAccountingDate: accountings.debtAccountingsCard.lastAccountingDate, // DateTime type
        overpayment: accountings.debtAccountingsCard.overpayment, // Decimal type
        paymentStatus: {
            type: 'tag',
            value: 'Pending',
            color: 'warning',
        }, // Tag type (warning - yellow/orange)
    },
};

@Injectable()
export class Service {
    private currentLayout: LayoutSchema = layoutSchema;

    /**
     * Get layout schema (first request)
     * Simulates HTTP request with delay
     */
    getLayout(): Observable<LayoutResponse> {
        return of({
            success: true,
            data: this.currentLayout,
        }).pipe(delay(1000));
    }

    /**
     * Save updated layout schema
     */
    saveLayout(updatedLayout: LayoutSchema): Observable<LayoutResponse> {
        this.currentLayout = updatedLayout;
        return of({
            success: true,
            data: this.currentLayout,
        }).pipe(delay(500));
    }

    /**
     * Get layout schema with error (for testing)
     */
    getLayoutWithError(): Observable<LayoutResponse> {
        return of({
            success: false,
            error: 'Failed to load layout schema from server',
        }).pipe(delay(1000));
    }

    /**
     * Get box data (second request)
     * Simulates HTTP request with delay
     * Now returns full data object instead of box array
     */
    getData(): Observable<DataFetchResponse> {
        return of({
            success: true,
            data: fullDataObject,
        }).pipe(delay(2000));
    }

    /**
     * Get data with error (for testing)
     */
    getDataWithError(): Observable<DataFetchResponse> {
        return of({
            success: false,
            error: 'Failed to load data from server',
        }).pipe(delay(2000));
    }

    /**
     * Get data with partial error (some data failed to load)
     */
    getDataWithPartialError(): Observable<DataFetchResponse> {
        const partialData: DataResponse = {
            case: fullDataObject.case,
            debtor: fullDataObject.debtor,
        };

        return of({
            success: true,
            data: partialData,
        }).pipe(delay(2000));
    }

    /**
     * Get full data object for use with dataPath
     * Returns entire data object from which values can be retrieved by any path
     */
    getFullDataObject(): any {
        return fullDataObject;
    }
}
