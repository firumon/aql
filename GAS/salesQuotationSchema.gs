function getSalesQuotationSchemaDefinitions_() {
    return [
        [
            "SALES_REQUESTS",
            "SalesRequests",
            "SRQ",
            "",
            [
                "CustomerCode",
                "ReceivedDate"
            ],
            {
                "Progress": "RECEIVED"
            },
            [
                "RECEIVED",
                "CLOSED",
                "CANCELLED"
            ],
            "Code, CustomerCode, ReceivedDate, Channel, CustomerRFQNumber, ReplyDueDate, RequiredDeliveryDate, RequestedDeliveryTerms, RequestedPaymentTerms, AttachmentLink, AssignedTo, Remarks, Progress, Status, AccessRegion",
            {}
        ],
        [
            "SALES_REQUEST_ITEMS",
            "SalesRequestItems",
            "SRQI",
            "SALES_REQUESTS",
            [
                "SalesRequestCode",
                "RequestedQuantity"
            ],
            {},
            [],
            "Code, SalesRequestCode, SKU, UOM, Description, RequestedSpecification, RequestedQuantity, Status",
            {
                "SalesRequestCode": "SalesRequests",
                "SKU": "SKUs",
                "UOM": "UOMs"
            }
        ],
        [
            "SALES_QUOTATIONS",
            "SalesQuotations",
            "SQT",
            "",
            [
                "CustomerCode",
                "Date",
                "Currency"
            ],
            {
                "Progress": "DRAFT",
                "ApprovalStatus": "NOT_REQUIRED",
                "Subtotal": 0,
                "DiscountAmount": 0,
                "TaxableAmount": 0,
                "TaxAmount": 0,
                "ExtraCharges": 0,
                "TotalAmount": 0
            },
            [
                "DRAFT",
                "SENT",
                "ACCEPTED",
                "DECLINED",
                "SUPERSEDED",
                "CANCELLED"
            ],
            "Code, SalesRequestCode, CustomerCode, Date, ValidUntilDate, Currency, PriceListCode, PromisedDeliveryDate, DeliveryTerms, PaymentTerms, Subtotal, DiscountAmount, TaxableAmount, TaxAmount, ExtraCharges, TotalAmount, SupersedesQuotationCode, ApprovalStatus, SentAt, AcceptedAt, Remarks, Progress, Status, AccessRegion",
            {
                "SalesRequestCode": "SalesRequests",
                "Currency": "Currencies",
                "PriceListCode": "PriceList",
                "SupersedesQuotationCode": "SalesQuotations"
            }
        ],
        [
            "SALES_QUOTATION_ITEMS",
            "SalesQuotationItems",
            "SQTI",
            "SALES_QUOTATIONS",
            [
                "SalesQuotationCode",
                "SKU",
                "UOM",
                "Quantity",
                "Rate"
            ],
            {
                "DiscountAmount": 0,
                "TaxableAmount": 0,
                "TaxAmount": 0,
                "LineTotal": 0
            },
            [],
            "Code, SalesQuotationCode, SalesRequestItemCode, SKU, UOM, Description, OfferedSpecification, Quantity, Rate, DiscountAmount, TaxCode, TaxRate, TaxableAmount, TaxAmount, LineTotal, DeviationNote, Status",
            {
                "SalesQuotationCode": "SalesQuotations",
                "SalesRequestItemCode": "SalesRequestItems",
                "SKU": "SKUs",
                "UOM": "UOMs",
                "TaxCode": "Taxes"
            }
        ]
    ];
}

function setup_getSalesQuotationSchemas_(auditColumns) {
    return getSalesQuotationSchemaDefinitions_().map(function (definition) {
        const [key, , , , , defaults, , columnList] = definition;
        return {
            resourceName: CONFIG.OPERATION_SHEETS[key],
            headers: columnList.split(', ').concat(auditColumns),
            statusDefault: 'Active',
            defaults: Object.assign({ Status: 'Active' }, defaults)
        };
    });
}

function getSalesQuotationResourceConfigs_() {
    const decimalFields = ['RequestedQuantity', 'Quantity', 'TaxRate'];
    const moneyFields = ['Subtotal', 'DiscountAmount', 'TaxableAmount', 'TaxAmount', 'ExtraCharges', 'TotalAmount', 'Rate', 'LineTotal'];
    const longTextFields = ['Description', 'RequestedSpecification', 'OfferedSpecification', 'DeviationNote', 'RequestedDeliveryTerms', 'RequestedPaymentTerms', 'DeliveryTerms', 'PaymentTerms', 'Remarks'];
    return getSalesQuotationSchemaDefinitions_().map(function (definition) {
        const [key, , prefix, parentKey, required, defaults, progress, columnList, relations] = definition;
        const name = CONFIG.OPERATION_SHEETS[key];
        const options = {};
        if (progress.length) options.Progress = progress;
        if (key === 'SALES_REQUESTS') options.Channel = ['RFQ', 'EMAIL', 'PHONE', 'WHATSAPP', 'OTHER'];
        if (key === 'SALES_QUOTATIONS') options.ApprovalStatus = ['NOT_REQUIRED', 'PENDING', 'APPROVED', 'REJECTED'];
        const fields = columnList.split(', ').map(function (header) {
            const type = header === 'Status' ? 'status'
                : options[header] ? 'select'
                : header.endsWith('Date') ? 'date'
                : header.endsWith('At') ? 'datetime'
                : decimalFields.indexOf(header) !== -1 ? 'number'
                : moneyFields.indexOf(header) !== -1 ? 'currency'
                : longTextFields.indexOf(header) !== -1 ? 'textarea'
                : 'text';
            const field = { header: header, label: header.replace(/([a-z])([A-Z])/g, '$1 $2'), type: type };
            if (required.indexOf(header) !== -1) field.required = true;
            return field;
        });
        return {
            Name: name,
            Scope: 'operation',
            ParentResource: parentKey ? CONFIG.OPERATION_SHEETS[parentKey] : '',
            IsActive: 'FALSE',
            SheetName: name,
            CodePrefix: prefix,
            CodeSequenceLength: parentKey ? 6 : 5,
            LastDataUpdatedAt: 0,
            Audit: 'TRUE',
            RequiredHeaders: required.join(','),
            UniqueHeaders: 'Code',
            UniqueCompositeHeaders: '',
            DefaultValues: JSON.stringify(Object.assign({ Status: 'Active' }, defaults)),
            AccessRegionSource: parentKey ? '' : JSON.stringify({ subject: [{ user: true }] }),
            OwnerUserField: 'CreatedBy',
            AdditionalActions: '',
            Menu: '[]',
            UIFields: JSON.stringify(fields),
            IncludeInAuthorizationPayload: 'FALSE',
            Functional: 'FALSE',
            PreAction: '',
            PostAction: '',
            Reports: '',
            CustomUIName: '',
            ListViews: '',
            Relations: JSON.stringify(relations),
            Options: JSON.stringify(options)
        };
    });
}
