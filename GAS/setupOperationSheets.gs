
var OPERATION_HEADER_COLOR = '#2E7D32';
var OPERATION_ALT_ROW_COLOR = '#f0f7f1';

function setup_getOperationSchemas() {
    const commonAuditColumns = ['CreatedAt', 'UpdatedAt', 'Revision', 'CreatedBy', 'UpdatedBy'];

    return [
        {
            resourceName: CONFIG.OPERATION_SHEETS.SALES_QUOTATIONS,
            headers: ['Code', 'CustomerCode', 'ReceivedDate', 'Channel', 'CustomerRFQNumber', 'ReplyDueDate',
                'AttachmentLink', 'AssignedTo', 'RequestRemarks', 'DuplicatedFromQuotationCode',
                'RequirementFulfillments', 'QuoteDate', 'ValidUntilDate', 'Currency', 'PriceListCode',
                'Subtotal', 'DiscountAmount', 'TaxableAmount', 'TaxAmount', 'ExtraCharges', 'TotalAmount',
                'OfferRemarks', 'Progress', 'ProgressRequestedAt', 'ProgressRequestedBy',
                'ProgressRequestedComment', 'ProgressDraftAt', 'ProgressDraftBy', 'ProgressDraftComment',
                'ProgressQuotationPreparedAt', 'ProgressQuotationPreparedBy', 'ProgressQuotationPreparedComment',
                'ProgressPendingApprovalAt', 'ProgressPendingApprovalBy', 'ProgressPendingApprovalComment',
                'ProgressInternallyApprovedAt', 'ProgressInternallyApprovedBy',
                'ProgressInternallyApprovedComment', 'ProgressChangesRequestedAt', 'ProgressChangesRequestedBy',
                'ProgressChangesRequestedComment', 'ProgressSentAt', 'ProgressSentBy', 'ProgressSentComment',
                'ProgressAcceptedAt', 'ProgressAcceptedBy', 'ProgressAcceptedComment', 'ProgressDeclinedAt',
                'ProgressDeclinedBy', 'ProgressDeclinedComment', 'ProgressCancelledAt', 'ProgressCancelledBy',
                'ProgressCancelledComment', 'ProgressExpiredAt', 'ProgressExpiredBy', 'ProgressExpiredComment',
                'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Progress: 'REQUESTED', RequirementFulfillments: '{}', Subtotal: 0, DiscountAmount: 0, TaxableAmount: 0, TaxAmount: 0, ExtraCharges: 0, TotalAmount: 0 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.SALES_QUOTATION_ITEMS,
            headers: ['Code', 'SalesQuotationCode', 'RequestedSKU', 'RequestedUOM', 'RequestedDescription',
                'RequestedSpecification', 'RequestedQuantity', 'QuotedSKU', 'QuotedUOM', 'OfferedDescription',
                'OfferedSpecification', 'QuotedQuantity', 'Rate', 'DiscountAmount', 'TaxCode', 'TaxRate',
                'TaxableAmount', 'TaxAmount', 'LineTotal', 'DeviationNote', 'Status'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', DiscountAmount: 0, TaxableAmount: 0, TaxAmount: 0, LineTotal: 0 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.PROCUREMENTS,
            headers: ['Code', 'Progress', 'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment',
                'InitiatedDate', 'CreatedUser', 'CreatedRole', 'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Progress: 'INITIATED' },
            columnWidths: { Code: 150, Progress: 180, ProgressCancelledAt: 160, ProgressCancelledBy: 170,
                ProgressCancelledComment: 300, InitiatedDate: 150, CreatedUser: 150, CreatedRole: 150, Status: 100, AccessRegion: 130 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.PURCHASE_REQUISITIONS,
            headers: ['Code', 'PRDate', 'RequiredDate', 'Username', 'Remarks', 'Progress',
                'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment', 'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Progress: 'Open' },
            columnWidths: {
                Code: 150, PRDate: 130, RequiredDate: 130, Username: 170, Remarks: 300, Progress: 160,
                ProgressCancelledAt: 160, ProgressCancelledBy: 170, ProgressCancelledComment: 300, Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.PURCHASE_REQUISITION_ITEMS,
            headers: ['Code', 'PurchaseRequisitionCode', 'SKU', 'Quantity', 'QuotedQuantity', 'RFQCodes', 'Progress', 'Status'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Quantity: 1, QuotedQuantity: 0, RFQCodes: '', Progress: 'Open' },
            columnWidths: {
                Code: 150, PurchaseRequisitionCode: 200, SKU: 150, Quantity: 100,
                QuotedQuantity: 130, RFQCodes: 240, Progress: 160, Status: 100
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.RFQS,
            headers: [
                'Code', 'ProcurementCode', 'PurchaseRequisitionCodes', 'RFQDate', 'QuotationSubmissionDeadline',
                'RequiredBy',
                'WarehouseCode', 'Type', 'TypeReferenceCode', 'Priority', 'Username', 'Remarks', 'Progress',
                'ProgressClosedComment', 'ProgressClosedAt', 'ProgressClosedBy', 'ProgressCancelledAt',
                'ProgressCancelledBy', 'ProgressCancelledComment', 'RequirementPrice', 'RequirementPackaging',
                'RequirementPaymentTerms', 'RequirementCreditPeriod', 'RequirementShippingTerms', 'RequirementLeadTime',
                'RequirementQuotationValidity', 'RequirementShipmentGrouping', 'RequirementExtraCharges',
                'RequirementRefundableTaxAmount', 'RequirementItemAvailability', 'RequirementPartialOrderAcceptance', 'RequirementQuality',
                'Status', 'AccessRegion'
            ].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Progress: 'DRAFT', Type: 'STOCK', Priority: 'Medium' },
            columnWidths: {
                Code: 150, ProcurementCode: 150, PurchaseRequisitionCodes: 200, RFQDate: 120,
                QuotationSubmissionDeadline: 200, RequiredBy: 130, WarehouseCode: 150, Type: 120, TypeReferenceCode: 160, Priority: 120,
                Username: 170, Remarks: 300, Progress: 120, ProgressClosedComment: 220, ProgressClosedAt: 160,
                ProgressClosedBy: 150, ProgressCancelledAt: 160, ProgressCancelledBy: 170, ProgressCancelledComment: 300,
                RequirementPrice: 200, RequirementPackaging: 200, RequirementPaymentTerms: 200,
                RequirementCreditPeriod: 200, RequirementShippingTerms: 200, RequirementLeadTime: 200,
                RequirementQuotationValidity: 200, RequirementShipmentGrouping: 200, RequirementExtraCharges: 200,
                RequirementRefundableTaxAmount: 220, RequirementItemAvailability: 220,
                RequirementPartialOrderAcceptance: 220, RequirementQuality: 200, Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.RFQ_ITEMS,
            headers: [
                'Code', 'RFQCode', 'PurchaseRequisitionItemCodes', 'SKU', 'Quantity', 'UOM', 'Description', 'Allocations',
                'Status'
            ].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Quantity: 1 },
            columnWidths: {
                Code: 150, RFQCode: 150, PurchaseRequisitionItemCodes: 240, SKU: 150, Quantity: 100, UOM: 100,
                Description: 260, Allocations: 260, Status: 100
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.RFQ_SUPPLIERS,
            headers: ['Code', 'ProcurementCode', 'RFQCode', 'SupplierCode', 'SentDate', 'ProgressSentAt', 'ProgressSentBy', 'ProgressSentComment',
                'ProgressRespondedAt', 'ProgressRespondedBy', 'ProgressRespondedComment',
                'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment', 'Progress', 'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Progress: 'ASSIGNED' },
            columnWidths: { Code: 150, ProcurementCode: 150, RFQCode: 150, SupplierCode: 150, SentDate: 150, ProgressSentAt: 170, ProgressSentBy: 150, ProgressSentComment: 220,
            ProgressRespondedAt: 170, ProgressRespondedBy: 150, ProgressRespondedComment: 220,
            ProgressCancelledAt: 170, ProgressCancelledBy: 150, ProgressCancelledComment: 220,
            Progress: 150, Status: 100, AccessRegion: 130 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.SUPPLIER_QUOTATIONS,
            headers: [
              'Code', 'ProcurementCode', 'RFQCode', 'RFQSupplierCode', 'SupplierCode', 'Date', 'ValidUntilDate',
              'SupplierQuotationReference', 'Username', 'Remarks', 'PartialQuoting', 'ItemFulfillment', 'QuantityFulfillment',
              'DeliveryFulfillment', 'QualityFulfillment', 'Currency', 'SubtotalAmount', 'DiscountAmount', 'TaxAmount',
              'RecoverableTaxAmount', 'ExtraCharges', 'ExtraChargesBreakup', 'TotalAmount', 'RequirementFulfillment',
              'Progress', 'ProgressVerifiedAt', 'ProgressVerifiedBy', 'ProgressVerifiedComment',
              'ProgressSelectedAt', 'ProgressSelectedBy', 'ProgressSelectedComment',
              'ProgressRejectedAt', 'ProgressRejectedBy', 'ProgressRejectedComment', 'ProgressCancelledAt', 'ProgressCancelledBy',
              'ProgressCancelledComment', 'ProgressClosedAt', 'ProgressClosedBy', 'ProgressClosedComment', 'Status',
              'AccessRegion'
            ].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: {
              Status: 'Active', Progress: 'RECEIVED', PartialQuoting: 'No', SubtotalAmount: 0, DiscountAmount: 0, TaxAmount: 0,
              RecoverableTaxAmount: 0, ExtraCharges: 0, TotalAmount: 0, Currency: 'AED',
              ExtraChargesBreakup: '{"freight":0,"commission":0,"handling":0,"other":0}'
            },
            columnWidths: {
              Code: 150, ProcurementCode: 150, RFQCode: 150, RFQSupplierCode: 150, SupplierCode: 150, Date: 130,
              ValidUntilDate: 130, SupplierQuotationReference: 210, Username: 150, Remarks: 240, PartialQuoting: 140,
              ItemFulfillment: 165, QuantityFulfillment: 165, DeliveryFulfillment: 165, QualityFulfillment: 165, Currency: 100,
              SubtotalAmount: 145, DiscountAmount: 145, TaxAmount: 145, RecoverableTaxAmount: 190, ExtraCharges: 145,
              ExtraChargesBreakup: 260, TotalAmount: 145, RequirementFulfillment: 280, Progress: 135,
              ProgressVerifiedAt: 170, ProgressVerifiedBy: 165, ProgressVerifiedComment: 250,
              ProgressSelectedAt: 170, ProgressSelectedBy: 165, ProgressSelectedComment: 250, ProgressRejectedAt: 170,
              ProgressRejectedBy: 165, ProgressRejectedComment: 250, ProgressCancelledAt: 170, ProgressCancelledBy: 165,
              ProgressCancelledComment: 250, ProgressClosedAt: 170, ProgressClosedBy: 165, ProgressClosedComment: 250,
              Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.SUPPLIER_QUOTATION_ITEMS,
            headers: [
              'Code', 'SupplierQuotationCode', 'RFQItemCode', 'SKU', 'SupplierItemCode', 'TaxCode', 'UOM', 'Description', 'Quantity', 'Rate', 'MOQ',
              'QualityFulfillment', 'DeliveryFulfillment', 'Avoided', 'Remarks', 'Status'
            ].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: {
              Status: 'Active', Quantity: 0, Rate: 0, MOQ: 0, Avoided: '', TaxCode: ''
            },
            columnWidths: {
              Code: 150, SupplierQuotationCode: 180, RFQItemCode: 150, SKU: 150, SupplierItemCode: 150, TaxCode: 120, UOM: 100,
              Description: 240, Quantity: 100, Rate: 100, MOQ: 100, QualityFulfillment: 165, DeliveryFulfillment: 165,
              Avoided: 100, Remarks: 220, Status: 100
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.PURCHASE_ORDERS,
            headers: [
              'Code', 'SupplierCode', 'ProcurementCodes', 'SupplierQuotationCodes', 'PODate', 'ExpectedDeliveryDate',
              'ShipToWarehouseCode', 'Username', 'Currency', 'SubtotalAmount', 'DiscountAmount', 'TaxAmount', 'RecoverableTaxAmount',
              'ExtraCharges', 'ExtraChargesBreakup', 'TotalAmount', 'Requirements', 'Remarks', 'InternalNotes', 'Progress',
              'ProgressApprovedAt', 'ProgressApprovedBy', 'ProgressSentAt', 'ProgressSentBy',
              'ProgressAcknowledgedAt', 'ProgressAcknowledgedBy', 'ProgressSupplierConfirmedAt', 'ProgressSupplierConfirmedBy',
              'ProgressSupplierConfirmedComment', 'ProgressReceivedAt', 'ProgressReceivedBy',
              'ProgressClosedAt', 'ProgressClosedBy', 'ProgressClosedComment',
              'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment', 'Status', 'AccessRegion'
            ].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: {
              Status: 'Active', Progress: 'CREATED', Currency: 'AED', SubtotalAmount: 0, DiscountAmount: 0, TaxAmount: 0,
              RecoverableTaxAmount: 0, ExtraCharges: 0, TotalAmount: 0,
              ExtraChargesBreakup: '{"freight":0,"commission":0,"handling":0,"other":0}', Requirements: '{}'
            },
            columnWidths: {
              Code: 150, SupplierCode: 150, ProcurementCodes: 210, SupplierQuotationCodes: 230, PODate: 130, ExpectedDeliveryDate: 160,
              ShipToWarehouseCode: 160, Username: 150, Currency: 100, SubtotalAmount: 130, DiscountAmount: 130, TaxAmount: 130,
              RecoverableTaxAmount: 160, ExtraCharges: 130, ExtraChargesBreakup: 260, TotalAmount: 130, Requirements: 260,
              Remarks: 240, InternalNotes: 280, Progress: 180, ProgressApprovedAt: 160, ProgressApprovedBy: 150,
              ProgressSentAt: 160, ProgressSentBy: 150, ProgressAcknowledgedAt: 180, ProgressAcknowledgedBy: 180,
              ProgressSupplierConfirmedAt: 200, ProgressSupplierConfirmedBy: 200, ProgressSupplierConfirmedComment: 240,
              ProgressReceivedAt: 160, ProgressReceivedBy: 150, ProgressClosedAt: 160, ProgressClosedBy: 150, ProgressClosedComment: 240,
              ProgressCancelledAt: 160, ProgressCancelledBy: 150, ProgressCancelledComment: 240, Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.PURCHASE_ORDER_ITEMS,
            headers: [
              'Code', 'PurchaseOrderCode', 'SupplierQuotationItemCodes', 'SKU', 'UOM', 'SupplierItemCode',
              'Description', 'Quantity', 'Rate', 'TaxCode', 'Remarks', 'Status'
            ].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Quantity: 0, Rate: 0 },
            columnWidths: {
              Code: 150, PurchaseOrderCode: 150, SupplierQuotationItemCodes: 210, SKU: 150, UOM: 100, SupplierItemCode: 150,
              Description: 240, Quantity: 100, Rate: 100, TaxCode: 120, Remarks: 220, Status: 100
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.PO_RECEIVINGS,
            headers: ['Code', 'ProcurementCodes', 'PurchaseOrderCode', 'SupplierCode', 'WarehouseCode', 'Date',
                      'SupplierReference', 'Username', 'Remarks', 'Progress', 'ProgressConfirmedAt', 'ProgressConfirmedBy',
                      'ProgressConfirmedComment', 'ProgressCompletedAt', 'ProgressCompletedBy', 'ProgressCancelledAt',
                      'ProgressCancelledBy', 'ProgressCancelledComment', 'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Progress: 'DRAFT' },
            columnWidths: { Code: 150, ProcurementCodes: 180, PurchaseOrderCode: 150, SupplierCode: 150, WarehouseCode: 150, Date: 130,
                            SupplierReference: 180, Username: 150, Remarks: 240, Progress: 150, ProgressConfirmedAt: 160,
                            ProgressConfirmedBy: 150, ProgressConfirmedComment: 220, ProgressCompletedAt: 160, ProgressCompletedBy: 150,
                            ProgressCancelledAt: 160, ProgressCancelledBy: 150, ProgressCancelledComment: 220, Status: 100,
                            AccessRegion: 130 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.PO_RECEIVING_ITEMS,
            headers: ['Code', 'POReceivingCode', 'PurchaseOrderItemCode', 'SKU', 'UOM', 'Quantity', 'Type', 'Resolution',
                      'Progress', 'Comment', 'ProgressInProgressAt', 'ProgressInProgressBy', 'ProgressInProgressComment',
                      'ProgressCompletedAt', 'ProgressCompletedBy', 'ProgressCompletedComment', 'Status'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Quantity: 0, Progress: 'PENDING' },
            columnWidths: { Code: 150, POReceivingCode: 150, PurchaseOrderItemCode: 180, SKU: 150, UOM: 100, Quantity: 120, Type: 120,
                            Resolution: 130, Progress: 150, Comment: 240,
                            ProgressInProgressAt: 160, ProgressInProgressBy: 150, ProgressInProgressComment: 220,
                            ProgressCompletedAt: 160, ProgressCompletedBy: 150, ProgressCompletedComment: 220, Status: 100 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.PURCHASES,
            headers: [
              'Code', 'Date', 'SupplierCode', 'SupplierName', 'WarehouseCode', 'SupplierInvoiceNo', 'Currency',
              'TaxInclusive', 'Username', 'SubtotalAmount', 'DiscountAmount', 'TotalTaxableAmount', 'TaxAmount',
              'TaxDetails', 'ExtraCharges', 'ExtraChargesBreakup', 'RoundOffAmount',
              'Remarks', 'Progress', 'ProgressConfirmedAt', 'ProgressConfirmedBy',
              'ProgressConfirmedComment', 'ProgressCompletedAt', 'ProgressCompletedBy', 'ProgressCancelledAt',
              'ProgressCancelledBy', 'ProgressCancelledComment', 'Status', 'AccessRegion'
            ].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: {
              Status: 'Active', Progress: 'DRAFT',
              Currency: 'AED', TaxInclusive: 'FALSE', SubtotalAmount: 0, DiscountAmount: 0, TotalTaxableAmount: 0,
              TaxAmount: 0, TaxDetails: '[]', ExtraCharges: 0,
              ExtraChargesBreakup: '{"freight":0,"commission":0,"handling":0,"other":0}',
              RoundOffAmount: 0
            },
            columnWidths: {
              Code: 150, Date: 130, SupplierCode: 150, SupplierName: 200, WarehouseCode: 150, SupplierInvoiceNo: 180,
              Currency: 100, TaxInclusive: 120, Username: 150, SubtotalAmount: 130, DiscountAmount: 130,
              TotalTaxableAmount: 160, TaxAmount: 120, TaxDetails: 250, ExtraCharges: 130, ExtraChargesBreakup: 260,
              RoundOffAmount: 140, Remarks: 240, Progress: 140,
              ProgressConfirmedAt: 170, ProgressConfirmedBy: 160, ProgressConfirmedComment: 240,
              ProgressCompletedAt: 170, ProgressCompletedBy: 160, ProgressCancelledAt: 170, ProgressCancelledBy: 160,
              ProgressCancelledComment: 240, Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.PURCHASE_ITEMS,
            headers: [
              'Code', 'PurchaseCode', 'SKU', 'Quantity', 'StockedQuantity', 'Rate', 'DiscountAmount',
              'TaxCode', 'TaxableAmount', 'TaxAmount', 'LineTotal', 'Remarks', 'Progress', 'Status'
            ].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: {
              Status: 'Active', Quantity: 0, StockedQuantity: 0, Rate: 0, DiscountAmount: 0, TaxCode: '',
              TaxableAmount: 0, TaxAmount: 0, LineTotal: 0, Progress: 'PENDING'
            },
            columnWidths: {
              Code: 150, PurchaseCode: 150, SKU: 150, Quantity: 110, StockedQuantity: 140,
              Rate: 110, DiscountAmount: 130, TaxCode: 120, TaxableAmount: 140, TaxAmount: 120,
              LineTotal: 120, Remarks: 220, Progress: 130, Status: 100
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.PURCHASE_PAYMENTS,
            headers: [
              'Code', 'PurchaseCode', 'Date', 'Amount', 'Mode', 'Reference', 'Remarks', 'Username', 'Status', 'AccessRegion'
            ].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Amount: 0 },
            columnWidths: {
              Code: 150, PurchaseCode: 150, Date: 130, Amount: 120, Mode: 150, Reference: 180, Remarks: 220,
              Username: 150, Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.GOODS_RECEIPTS,
            headers: ['Code', 'ProcurementCode', 'PurchaseOrderCode', 'POReceivingCode', 'Date', 'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active' },
            columnWidths: { Code: 150, ProcurementCode: 150, PurchaseOrderCode: 150, POReceivingCode: 150, Date: 130, Status: 100, AccessRegion: 130, CreatedAt: 170, UpdatedAt: 170, Revision: 100, CreatedBy: 140, UpdatedBy: 140 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.GOODS_RECEIPT_ITEMS,
            headers: ['Code', 'GoodsReceiptCode', 'POReceivingItemCode', 'SKU', 'Qty', 'Status'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active' },
            columnWidths: { Code: 150, GoodsReceiptCode: 160, POReceivingItemCode: 180, SKU: 150, Qty: 120, Status: 100, CreatedAt: 170, UpdatedAt: 170, Revision: 100, CreatedBy: 140, UpdatedBy: 140 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.STOCK_MOVEMENTS,
            headers: ['Code', 'WarehouseCode', 'StorageName', 'SKU', 'QtyChange', 'ReferenceType', 'ReferenceCode',
                'ReferenceItemCode', 'Notes', 'MovementDate', 'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', StorageName: '_default', QtyChange: 0, Notes: '' },
            columnWidths: {
                Code: 150, WarehouseCode: 140, StorageName: 150, SKU: 150, QtyChange: 120, ReferenceType: 150,
                ReferenceCode: 160, ReferenceItemCode: 170, Notes: 250, MovementDate: 130, Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.WAREHOUSE_STORAGES,
            headers: ['Code', 'WarehouseCode', 'StorageName', 'SKU', 'Quantity'].concat(commonAuditColumns),
            defaults: { Quantity: 0 },
            columnWidths: { Code: 150, WarehouseCode: 150, StorageName: 200, SKU: 150, Quantity: 120, CreatedAt: 170, UpdatedAt: 170, Revision: 100, CreatedBy: 140, UpdatedBy: 140 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_VISITS,
            headers: ['Code', 'OutletCode', 'Date', 'RespondDate', 'Progress',
                'ProgressPlannedAt', 'ProgressPlannedBy', 'ProgressPlannedComment',
                'ProgressCompletedAt', 'ProgressCompletedBy', 'ProgressCompletedComment',
                'ProgressPostponedAt', 'ProgressPostponedBy', 'ProgressPostponedComment',
                'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment',
                'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active', defaults: { Status: 'Active', Progress: 'PLANNED' },
            columnWidths: { Code: 150, OutletCode: 140, Date: 130, RespondDate: 170, Progress: 140,
                ProgressPlannedAt: 160, ProgressPlannedBy: 150, ProgressPlannedComment: 220,
                ProgressCompletedAt: 160, ProgressCompletedBy: 150, ProgressCompletedComment: 220,
                ProgressPostponedAt: 160, ProgressPostponedBy: 150, ProgressPostponedComment: 220,
                ProgressCancelledAt: 160, ProgressCancelledBy: 150, ProgressCancelledComment: 220,
                Status: 100, AccessRegion: 130 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_RESTOCKS,
            headers: ['Code', 'Date', 'OutletCode', 'OutletConsumptionCode', 'RequestedUser', 'ApprovedUser', 'Progress',
                'ProgressSubmittedAt', 'ProgressSubmittedBy', 'ProgressSubmittedComment',
                'ProgressRevisionRequiredAt', 'ProgressRevisionRequiredBy', 'ProgressRevisionRequiredComment',
                'ProgressApprovedAt', 'ProgressApprovedBy', 'ProgressApprovedComment',
                'ProgressRejectedAt', 'ProgressRejectedBy', 'ProgressRejectedComment',
                'ProgressDeliveredAt', 'ProgressDeliveredBy', 'ProgressDeliveredComment',
                'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment',
                'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active', defaults: { Status: 'Active', Progress: 'DRAFT' },
            columnWidths: { Code: 150, Date: 130, OutletCode: 140, OutletConsumptionCode: 180, RequestedUser: 180, ApprovedUser: 180, Progress: 180,
                ProgressSubmittedAt: 160, ProgressSubmittedBy: 150, ProgressSubmittedComment: 220,
                ProgressRevisionRequiredAt: 170, ProgressRevisionRequiredBy: 170, ProgressRevisionRequiredComment: 240,
                ProgressApprovedAt: 160, ProgressApprovedBy: 150, ProgressApprovedComment: 220,
                ProgressRejectedAt: 160, ProgressRejectedBy: 150, ProgressRejectedComment: 220,
                ProgressDeliveredAt: 170, ProgressDeliveredBy: 170, ProgressDeliveredComment: 220,
                ProgressCancelledAt: 170, ProgressCancelledBy: 170, ProgressCancelledComment: 220,
                Status: 100, AccessRegion: 130 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_RESTOCK_ITEMS,
            headers: ['Code', 'OutletRestockCode', 'WarehouseCode', 'SKU', 'StorageName', 'Quantity', 'Progress',
                'ProgressAllocatedAt', 'ProgressAllocatedBy', 'ProgressAllocatedComment',
                'ProgressDeliveredAt', 'ProgressDeliveredBy', 'ProgressDeliveredComment',
                'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment',
                'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active', defaults: { Status: 'Active', Quantity: 0, Progress: 'PENDING' },
            columnWidths: { Code: 150, OutletRestockCode: 170, WarehouseCode: 150, SKU: 150, StorageName: 170, Quantity: 130, Progress: 140,
                ProgressAllocatedAt: 170, ProgressAllocatedBy: 170, ProgressAllocatedComment: 220,
                ProgressDeliveredAt: 170, ProgressDeliveredBy: 170, ProgressDeliveredComment: 220,
                ProgressCancelledAt: 170, ProgressCancelledBy: 170, ProgressCancelledComment: 220,
                Status: 100, AccessRegion: 130 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_DELIVERIES,
            headers: [
                'Code', 'Date', 'UserName', 'Progress', 'OutletRestockItemCodes',
                'ProgressInTransitAt', 'ProgressInTransitBy', 'ProgressInTransitComment',
                'ProgressCompletedAt', 'ProgressCompletedBy', 'ProgressCompletedComment',
                'CancelledAt', 'CancelledBy', 'CancelledComment',
                'Status', 'AccessRegion'
            ].concat(commonAuditColumns),
            statusDefault: 'Active', defaults: { Status: 'Active', Progress: 'DRAFT' },
            columnWidths: { Code: 150, Date: 130, UserName: 180, Progress: 140, OutletRestockItemCodes: 300,
                ProgressInTransitAt: 170, ProgressInTransitBy: 170, ProgressInTransitComment: 240,
                ProgressCompletedAt: 170, ProgressCompletedBy: 170, ProgressCompletedComment: 240,
                CancelledAt: 170, CancelledBy: 170, CancelledComment: 240, Status: 100, AccessRegion: 130 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_RETURNS,
            headers: [
                'Code', 'OutletCode', 'Date', 'Username', 'SKU', 'Qty', 'Price', 'Reason', 'ReasonComment',
                'InvoiceAdjustmentRequired', 'InvoiceAdjustmentDone', 'ConsumptionInvoiceCode',
                // The bill it was SOLD on — `ConsumptionInvoiceCode` is the one that SETTLES it.
                'SourceInvoiceCode',
                'WarehouseActionRequired', 'WarehouseActionCompleted', 'WarehouseCode',
                'WarehouseAction', 'WarehouseActionDisposedReason',
                'WarehouseActionDisposedAt', 'WarehouseActionDisposedBy',
                'WarehouseActionStockedAt', 'WarehouseActionStockedBy',
                'Progress', 'Status', 'AccessRegion'
            ].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Qty: 0, Price: 0, Progress: 'SUBMITTED', InvoiceAdjustmentRequired: 'FALSE', InvoiceAdjustmentDone: 'FALSE', WarehouseActionRequired: 'FALSE', WarehouseActionCompleted: 'FALSE', WarehouseAction: '', WarehouseActionDisposedReason: '', ConsumptionInvoiceCode: '', SourceInvoiceCode: '' },
            columnWidths: {
                Code: 150, OutletCode: 140, Date: 130, Username: 170, SKU: 150, Qty: 100, Price: 120,
                Reason: 140, ReasonComment: 200,
                InvoiceAdjustmentRequired: 160, InvoiceAdjustmentDone: 150, ConsumptionInvoiceCode: 200,
                SourceInvoiceCode: 200,
                WarehouseActionRequired: 160, WarehouseActionCompleted: 150,
                WarehouseCode: 140, WarehouseAction: 150, WarehouseActionDisposedReason: 200,
                WarehouseActionDisposedAt: 160, WarehouseActionDisposedBy: 150,
                WarehouseActionStockedAt: 160, WarehouseActionStockedBy: 150,
                Progress: 140, Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTIONS,
            headers: ['Code', 'OutletCode', 'Date', 'Username', 'OutletVisitCode', 'Progress', 'EditHistory',
                'ProgressPendingInvoiceGenerationAt', 'ProgressPendingInvoiceGenerationBy', 'ProgressPendingInvoiceGenerationComment',
                'ProgressInvoiceGeneratedAt', 'ProgressInvoiceGeneratedBy', 'ProgressInvoiceGeneratedComment',
                'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment',
                'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active', defaults: { Status: 'Active', Progress: 'PENDING_INVOICE_GENERATION', EditHistory: '' },
            columnWidths: {
                Code: 150, OutletCode: 140, Date: 140, Username: 170, OutletVisitCode: 170, Progress: 180, EditHistory: 250,
                ProgressPendingInvoiceGenerationAt: 190, ProgressPendingInvoiceGenerationBy: 190,
                ProgressPendingInvoiceGenerationComment: 240, ProgressInvoiceGeneratedAt: 170, ProgressInvoiceGeneratedBy: 170,
                ProgressInvoiceGeneratedComment: 220, ProgressCancelledAt: 160, ProgressCancelledBy: 160,
                ProgressCancelledComment: 220, Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTION_ITEMS,
            headers: ['Code', 'OutletConsumptionCode', 'SKU', 'Qty', 'Status'].concat(commonAuditColumns),
            statusDefault: 'Active', defaults: { Status: 'Active', Qty: 0 },
            columnWidths: { Code: 150, OutletConsumptionCode: 190, SKU: 150, Qty: 130, Status: 100 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTION_INVOICES,
            headers: ['Code', 'OutletConsumptionCode', 'Date', 'DueDate', 'OutletCode', 'Username', 'PriceListCode', 'Subtotal', 'Discount', 'TotalTaxableAmount', 'TotalTaxAmount', 'TaxDetails', 'OutletReturnCodes', 'ReturnDeductionTotal', 'SettlementMismatchAmount', 'SettlementReason', 'Progress',
                'ProgressPendingPaymentAt', 'ProgressPendingPaymentBy', 'ProgressPendingPaymentComment',
                'ProgressPartiallyPaidAt', 'ProgressPartiallyPaidBy', 'ProgressPartiallyPaidComment',
                'ProgressPaidAt', 'ProgressPaidBy', 'ProgressPaidComment',
                'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment',
                'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active', defaults: { Status: 'Active', Subtotal: 0, Discount: 0, TotalTaxableAmount: 0, TotalTaxAmount: 0, TaxDetails: '[]', OutletReturnCodes: '', ReturnDeductionTotal: 0, SettlementMismatchAmount: 0, SettlementReason: '', Progress: 'PENDING_PAYMENT' },
            // OutletConsumptionCode holds a COMMA-SEPARATED list when several
            // consumptions are bundled onto one invoice, so it is sized for 3-4 codes.
            columnWidths: { Code: 150, OutletConsumptionCode: 320, Date: 140, DueDate: 140, OutletCode: 140, Username: 170, PriceListCode: 170, Subtotal: 120, Discount: 120, TotalTaxableAmount: 150, TotalTaxAmount: 120, TaxDetails: 250, OutletReturnCodes: 180, ReturnDeductionTotal: 150, SettlementMismatchAmount: 190, SettlementReason: 180, Progress: 170, ProgressPendingPaymentAt: 180, ProgressPendingPaymentBy: 180, ProgressPendingPaymentComment: 230, ProgressPartiallyPaidAt: 180, ProgressPartiallyPaidBy: 180, ProgressPartiallyPaidComment: 230, ProgressPaidAt: 160, ProgressPaidBy: 160, ProgressPaidComment: 210, ProgressCancelledAt: 170, ProgressCancelledBy: 170, ProgressCancelledComment: 220, Status: 100, AccessRegion: 130 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTION_INVOICE_ITEMS,
            headers: ['Code', 'OutletConsumptionInvoiceCode', 'SKU', 'Qty', 'Price', 'Total', 'Discount', 'TaxableAmount', 'TaxAmount', 'TaxCode', 'Status'].concat(commonAuditColumns),
            statusDefault: 'Active', defaults: { Status: 'Active', Qty: 0, Price: 0, Total: 0, Discount: 0, TaxableAmount: 0, TaxAmount: 0, TaxCode: '' },
            columnWidths: { Code: 150, OutletConsumptionInvoiceCode: 220, SKU: 150, Qty: 120, Price: 120, Total: 120, Discount: 120, TaxableAmount: 140, TaxAmount: 120, TaxCode: 130, Status: 100 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_PAYMENTS,
            headers: ['Code', 'Date', 'OutletCode', 'OutletConsumptionInvoiceCode', 'Allocation', 'Amount', 'Mode', 'Reference', 'Username', 'Progress',
                      'ProgressSubmittedAt', 'ProgressSubmittedBy', 'ProgressSubmittedComment',
                      'ProgressApprovedAt', 'ProgressApprovedBy', 'ProgressApprovedComment',
                      'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment',
                      'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Amount: 0, Progress: 'SUBMITTED', Allocation: '' },
            columnWidths: {
                Code: 150, Date: 130, OutletCode: 140, OutletConsumptionInvoiceCode: 220, Allocation: 200, Amount: 120, Mode: 130, Reference: 180, Username: 170, Progress: 140,
                ProgressSubmittedAt: 160, ProgressSubmittedBy: 150, ProgressSubmittedComment: 200,
                ProgressApprovedAt: 160, ProgressApprovedBy: 150, ProgressApprovedComment: 200,
                ProgressCancelledAt: 160, ProgressCancelledBy: 150, ProgressCancelledComment: 200,
                Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_MOVEMENTS,
            headers: ['Code', 'OutletCode', 'StorageName', 'SKU', 'QtyChange', 'ReferenceType', 'ReferenceCode',
                'ReferenceItemCode', 'Notes', 'MovementDate', 'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active', defaults: { Status: 'Active', StorageName: '_default', QtyChange: 0, Notes: '' },
            columnWidths: {
                Code: 150, OutletCode: 140, StorageName: 150, SKU: 150, QtyChange: 120, ReferenceType: 150,
                ReferenceCode: 160, ReferenceItemCode: 170, Notes: 250, MovementDate: 130, Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.OUTLET_STORAGES,
            headers: ['Code', 'OutletCode', 'SKU', 'Quantity', 'UpdatedAt', 'Revision'],
            defaults: { Quantity: 0 },
            columnWidths: { Code: 150, OutletCode: 140, SKU: 150, Quantity: 120, UpdatedAt: 170, Revision: 100 }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.WAREHOUSE_TRANSFERS,
            headers: ['Code', 'SourceWarehouseCode', 'DestinationWarehouseCode', 'Date', 'Username', 'Reference', 'IsInstant', 'Progress',
                      'ProgressPendingApprovalAt', 'ProgressPendingApprovalBy', 'ProgressPendingApprovalComment',
                      'ProgressApprovedAt', 'ProgressApprovedBy', 'ProgressApprovedComment',
                      'ProgressCompletedAt', 'ProgressCompletedBy', 'ProgressCompletedComment',
                      'ProgressRejectedAt', 'ProgressRejectedBy', 'ProgressRejectedComment',
                      'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Progress: 'DRAFT', IsInstant: 'FALSE' },
            columnWidths: {
                Code: 150, SourceWarehouseCode: 150, DestinationWarehouseCode: 180, Date: 130, Username: 150, Reference: 150, IsInstant: 100, Progress: 150,
                ProgressPendingApprovalAt: 170, ProgressPendingApprovalBy: 160, ProgressPendingApprovalComment: 200,
                ProgressApprovedAt: 160, ProgressApprovedBy: 150, ProgressApprovedComment: 200,
                ProgressCompletedAt: 170, ProgressCompletedBy: 160, ProgressCompletedComment: 200,
                ProgressRejectedAt: 160, ProgressRejectedBy: 150, ProgressRejectedComment: 200,
                Status: 100, AccessRegion: 130
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.WAREHOUSE_TRANSFER_ITEMS,
            headers: ['Code', 'WarehouseTransferCode', 'SKUCode', 'Quantity', 'SourceStorageName', 'DestinationStorageName', 'Progress',
                      'ProgressTransferredAt', 'ProgressTransferredBy', 'ProgressTransferredComment',
                      'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment',
                      'Status'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Quantity: 0, Progress: 'PENDING', SourceStorageName: '_default', DestinationStorageName: '_default' },
            columnWidths: {
                Code: 150, WarehouseTransferCode: 180, SKUCode: 150, Quantity: 100, SourceStorageName: 160, DestinationStorageName: 200, Progress: 130,
                ProgressTransferredAt: 170, ProgressTransferredBy: 160, ProgressTransferredComment: 200,
                ProgressCancelledAt: 160, ProgressCancelledBy: 150, ProgressCancelledComment: 200,
                Status: 100
            }
        },
        {
            resourceName: CONFIG.OPERATION_SHEETS.LEAD_FOLLOW_UPS,
            headers: ['Code', 'LeadCode', 'Date', 'RespondDate', 'Username', 'Purpose', 'PurposeDetail', 'Outcome', 'Progress',
                'ProgressCompletedAt', 'ProgressCompletedBy', 'ProgressCompletedComment',
                'ProgressPostponedAt', 'ProgressPostponedBy', 'ProgressPostponedComment',
                'ProgressCancelledAt', 'ProgressCancelledBy', 'ProgressCancelledComment',
                'Status', 'AccessRegion'].concat(commonAuditColumns),
            statusDefault: 'Active',
            defaults: { Status: 'Active', Progress: 'Awaiting' },
            columnWidths: {
                Code: 150, LeadCode: 140, Date: 130, RespondDate: 170, Username: 170,
                Purpose: 170, PurposeDetail: 260, Outcome: 260, Progress: 140,
                ProgressCompletedAt: 160, ProgressCompletedBy: 150, ProgressCompletedComment: 220,
                ProgressPostponedAt: 160, ProgressPostponedBy: 150, ProgressPostponedComment: 220,
                ProgressCancelledAt: 160, ProgressCancelledBy: 150, ProgressCancelledComment: 220,
                Status: 100, AccessRegion: 130
            }
        }
    ];
}

function setupOperationSheets(options) {
    options = options || {};
    if (typeof clearAllAppCaches === 'function') clearAllAppCaches();
    resetLogSheet_();

    logToSheet_('Starting Setup All Operation');

    const schemaByResource = setup_getOperationSchemas();
    const selectedResources = options.selectedResources;
    const decisions = options.decisions || {};

    const schemasToProcess = (selectedResources && selectedResources.length > 0)
        ? schemaByResource.filter(function (s) { return selectedResources.indexOf(s.resourceName) !== -1; })
        : schemaByResource;

    const results = [];

    schemasToProcess.forEach(function (schema) {
        try {
            const outcome = setup_refactorResourceSheet(schema, {
                decisions: decisions,
                allSchemas: schemaByResource,
                headerColor: OPERATION_HEADER_COLOR,
                altColor: OPERATION_ALT_ROW_COLOR
            });
            const prefix = outcome.isNewSheet ? 'Created: ' : 'Updated: ';
            results.push(prefix + schema.resourceName + (outcome.changed ? ' (' + outcome.message + ')' : ' (no change)'));
        } catch (err) {
            results.push('Error for ' + schema.resourceName + ': ' + err.message);
        }
    });

    logToSheet_('Setup All Operation completed');

    const summary = 'OPERATION setup (Resources driven) complete.\n\n' + results.join('\n');

    // Clear all caches after setup
    if (typeof clearAllAppCaches === 'function') clearAllAppCaches();

    Logger.log(summary);
    if (!options.dialog) {
        try {
            SpreadsheetApp.getUi().alert(summary);
        } catch (e) {
            // Non-UI context
        }
    }
    return summary;
}
