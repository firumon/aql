var APP_RESOURCES_CODE_CONFIG = null;

function initAppResourcesCodeConfig() {
    if (APP_RESOURCES_CODE_CONFIG) return;
    APP_RESOURCES_CODE_CONFIG = [
    // --- MASTER RESOURCES ---
    {
        Name: CONFIG.MASTER_SHEETS.PRODUCTS,
        Scope: 'master',
        IsActive: 'TRUE',
        SheetName: CONFIG.MASTER_SHEETS.PRODUCTS,
        CodePrefix: 'PRD',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Name,Status',
        UniqueHeaders: 'Name',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([{"group":["Product"],"order":1,"label":"Manage","icon":"inventory_2","route":"/master/products","pageTitle":"Products","pageDescription":"Manage product master records (parent models)","show":true,"menuAccess":{"require":"canWrite"}}]),
        UIFields: JSON.stringify([
            { header: 'Name', label: 'Name', type: 'text', required: true },
            { header: 'VariantTypes', label: 'Variant Types', type: 'text', hint: 'CSV e.g. Size,Color,Material' },
            { header: 'Status', label: 'Status', type: 'status', required: true }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: JSON.stringify([
            {"id":"rep_1774663957785","name":"product-list","label":"Product List","templateSheet":"ProductList","isRecordLevel":false,"inputs":[],"pdfOptions":{}},
            {"id":"rep_1776000000001","name":"product-return-history","label":"Product Return History","templateSheet":"ProductReturnHistory","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000002","name":"product-stock-detail","label":"Product Stock Detail","templateSheet":"ProductStockDetail","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}}
        ]),
        CustomUIName: '',
        ListViews: ''
    },
    {
        Name: CONFIG.MASTER_SHEETS.SKUS,
        Scope: 'master',
        ParentResource: CONFIG.MASTER_SHEETS.PRODUCTS,
        IsActive: 'TRUE',
        SheetName: CONFIG.MASTER_SHEETS.SKUS,
        CodePrefix: 'SKU',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'ProductCode,UOM,Status',
        UniqueHeaders: 'Code',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Barcode":""}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([{"group":["Product"],"order":2,"label":"SKUs","icon":"style","route":"/master/skus","pageTitle":"SKUs","pageDescription":"Manage sellable SKUs (child variants of a product)","show":true}]),
        UIFields: JSON.stringify([
            { header: 'ProductCode', label: 'Product Code', type: 'text', required: true },
            { header: 'Variant1', label: 'Variant 1', type: 'text' },
            { header: 'Variant2', label: 'Variant 2', type: 'text' },
            { header: 'Variant3', label: 'Variant 3', type: 'text' },
            { header: 'Variant4', label: 'Variant 4', type: 'text' },
            { header: 'Variant5', label: 'Variant 5', type: 'text' },
            { header: 'UOM', label: 'Unit of Measure', type: 'text', required: true },
            { header: 'TaxCode', label: 'Tax Code', type: 'text' },
            { header: 'Barcode', label: 'Barcode', type: 'text' },
            { header: 'Status', label: 'Status', type: 'status', required: true }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            ProductCode: CONFIG.MASTER_SHEETS.PRODUCTS,
            UOM: CONFIG.MASTER_SHEETS.UOMS,
            TaxCode: CONFIG.MASTER_SHEETS.TAXES
        })
    },
         {
             Name: CONFIG.MASTER_SHEETS.UOMS,
             Scope: 'master',
             IsActive: 'TRUE',
             SheetName: CONFIG.MASTER_SHEETS.UOMS,
             CodePrefix: '',
             CodeSequenceLength: 0,
             LastDataUpdatedAt: 0,
             Audit: 'TRUE',
             RequiredHeaders: 'Code,Name',
             UniqueHeaders: 'Code',
             UniqueCompositeHeaders: '',
             DefaultValues: '{"Status":"Active"}',
        AccessRegionSource: '',
             OwnerUserField: 'CreatedBy',
             AdditionalActions: '',
             Menu: JSON.stringify([{"group":["Product"],"order":3,"label":"UOMs","icon":"straighten","route":"/master/uoms","pageTitle":"Units of Measure","pageDescription":"Manage units of measure","show":true}]),
             UIFields: JSON.stringify([
                 { header: 'Code', label: 'Code', type: 'text', required: true },
                 { header: 'Name', label: 'Name', type: 'text', required: true },
                 { header: 'BaseUOM', label: 'Base UOM', type: 'text' },
                 { header: 'ConversionFactor', label: 'Conversion Factor', type: 'number' },
                 { header: 'Status', label: 'Status', type: 'status', required: true }
             ]),
             IncludeInAuthorizationPayload: 'TRUE',
             Functional: 'FALSE',
             PreAction: '',
             PostAction: '',
             Reports: '',
             CustomUIName: '',
             ListViews: ''
         },
    {
      Name: CONFIG.MASTER_SHEETS.CURRENCIES,
      Scope: 'master',
      IsActive: 'TRUE',
      SheetName: CONFIG.MASTER_SHEETS.CURRENCIES,
      CodePrefix: '',
      CodeSequenceLength: 0,
      LastDataUpdatedAt: 0,
      Audit: 'TRUE',
      RequiredHeaders: 'Code,Name,Symbol',
      UniqueHeaders: 'Code',
      UniqueCompositeHeaders: '',
      DefaultValues: '{"Status":"Active","Decimals":2,"RoundingInterval":0.01,"BaseCurrency":"FALSE","ConversionFactor":1}',
        AccessRegionSource: '',
      OwnerUserField: 'CreatedBy',
      AdditionalActions: '',
      Menu: JSON.stringify([{"group":["Masters"],"order":1,"label":"Currencies","icon":"attach_money","route":"/master/currencies","pageTitle":"Currencies","pageDescription":"Manage currency master records","show":true}]),
      UIFields: JSON.stringify([
          { header: 'Code', label: 'Code', type: 'text', required: true, hint: 'e.g. AED, INR, USD' },
          { header: 'Name', label: 'Name', type: 'text', required: true },
          { header: 'Symbol', label: 'Symbol', type: 'text', required: true },
          { header: 'Subunit', label: 'Subunit', type: 'text', hint: 'e.g. Fils, Paise, Cent' },
          { header: 'Decimals', label: 'Decimals', type: 'number' },
          { header: 'RoundingInterval', label: 'Rounding Interval', type: 'number', hint: 'e.g. 0.01, 0.25, 0.50, 1.00' },
          { header: 'BaseCurrency', label: 'Base Currency', type: 'dropdown', options: ['TRUE', 'FALSE'] },
          { header: 'ConversionFactor', label: 'Conversion Factor', type: 'number' },
          { header: 'Status', label: 'Status', type: 'status', required: true }
      ]),
      IncludeInAuthorizationPayload: 'TRUE',
      Functional: 'FALSE',
      PreAction: '',
      PostAction: '',
      Reports: '',
      CustomUIName: '',
      ListViews: '',
      Options: JSON.stringify({ Code: ['AED', 'INR', 'USD', 'EUR', 'GBP'] })
    },
    {
      Name: CONFIG.MASTER_SHEETS.PRICE_LIST,
      Scope: 'master',
      IsActive: 'TRUE',
      SheetName: CONFIG.MASTER_SHEETS.PRICE_LIST,
      CodePrefix: 'PLC',
      CodeSequenceLength: 5,
      LastDataUpdatedAt: 0,
      Audit: 'TRUE',
      RequiredHeaders: 'Name,Currency,Status',
      UniqueHeaders: 'Name',
      UniqueCompositeHeaders: '',
      DefaultValues: '{"Status":"Active","IsDefault":"FALSE","TaxInclusive":"FALSE","DiscountTaxPolicy":"POST_TAX"}',
        AccessRegionSource: '',
      OwnerUserField: 'CreatedBy',
      AdditionalActions: '',
      Menu: JSON.stringify([{"group":["Product"],"order":5,"label":"Price Lists","icon":"sell","route":"/master/price-lists","pageTitle":"Price Lists","pageDescription":"Manage product price lists","show":true}]),
      UIFields: JSON.stringify([
          { header: 'Name', label: 'Name', type: 'text', required: true },
          { header: 'Description', label: 'Description', type: 'textarea' },
          { header: 'Currency', label: 'Currency', type: 'text', required: true, hint: 'Currency code e.g. AED' },
          { header: 'IsDefault', label: 'Is Default', type: 'dropdown', options: ['TRUE','FALSE'] },
          { header: 'SKUPrices', label: 'SKU Prices (JSON)', type: 'textarea', hint: '{ "SKUCode": price }' },
          { header: 'TaxInclusive', label: 'Tax Inclusive', type: 'dropdown', options: ['TRUE','FALSE'] },
          { header: 'DiscountTaxPolicy', label: 'Discount Tax Policy', type: 'dropdown', options: ['PRE_TAX','POST_TAX'] },
          { header: 'Status', label: 'Status', type: 'status', required: true }
      ]),
      IncludeInAuthorizationPayload: 'TRUE',
      Functional: 'FALSE',
      PreAction: '',
      PostAction: '',
      Reports: '',
      CustomUIName: '',
      ListViews: '',
      Relations: JSON.stringify({
        Currency: CONFIG.MASTER_SHEETS.CURRENCIES
      })
    },
    {
      Name: CONFIG.MASTER_SHEETS.PRICE_LIST_ITEMS,
      Scope: 'master',
      ParentResource: CONFIG.MASTER_SHEETS.PRICE_LIST,
      IsActive: 'TRUE',
      SheetName: CONFIG.MASTER_SHEETS.PRICE_LIST_ITEMS,
      CodePrefix: 'PCI',
      CodeSequenceLength: 6,
      LastDataUpdatedAt: 0,
      Audit: 'TRUE',
      RequiredHeaders: 'PriceListCode,SKUCode,Price,Status',
      UniqueHeaders: '',
      UniqueCompositeHeaders: 'PriceListCode,SKUCode',
      DefaultValues: '{"Status":"Active","Price":0,"RSP":0}',
        AccessRegionSource: '',
      OwnerUserField: 'CreatedBy',
      AdditionalActions: '',
      Menu: JSON.stringify([]),
      UIFields: JSON.stringify([
          { header: 'PriceListCode', label: 'Price List Code', type: 'text', required: true },
          { header: 'SKUCode', label: 'SKU Code', type: 'text', required: true },
          { header: 'Price', label: 'Price', type: 'currency', required: true },
          { header: 'RSP', label: 'Retail Sale Price (RSP)', type: 'currency' },
          { header: 'Status', label: 'Status', type: 'status', required: true }
      ]),
      IncludeInAuthorizationPayload: 'TRUE',
      Functional: 'FALSE',
      PreAction: '',
      PostAction: '',
      Reports: '',
      CustomUIName: '',
      ListViews: '',
      Relations: JSON.stringify({
        PriceListCode: CONFIG.MASTER_SHEETS.PRICE_LIST,
        SKUCode: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' }
      })
    },
    {
        Name: CONFIG.MASTER_SHEETS.SUPPLIERS,
        Scope: 'master',
        IsActive: 'TRUE',
        SheetName: CONFIG.MASTER_SHEETS.SUPPLIERS,
        CodePrefix: 'SUP',
        CodeSequenceLength: 4,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Name,Status',
        UniqueHeaders: 'Name',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","TaxRegistrationNumber":"","TaxRegistrationName":""}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([{"group":["Purchase"],"order":1,"label":"Suppliers","icon":"business","route":"/master/suppliers","pageTitle":"Suppliers","pageDescription":"Manage supplier master records","show":true}]),
        UIFields: JSON.stringify([
            { header: 'Name', label: 'Name', type: 'text', required: true },
            { header: 'Country', label: 'Country', type: 'openselect', source: 'Existing' },
            { header: 'Province', label: 'Province', type: 'openselect', source: 'Existing' },
            { header: 'City', label: 'City', type: 'openselect', source: 'Existing' },
            { header: 'CommunicationAddress', label: 'Communication Address', type: 'textarea' },
            { header: 'ContactPerson', label: 'Contact Person', type: 'text' },
            { header: 'Phone', label: 'Phone', type: 'tel' },
            { header: 'Email', label: 'Email', type: 'text' },
            { header: 'TaxRegistrationNumber', label: 'Tax Registration Number', type: 'text' },
            { header: 'TaxRegistrationName', label: 'Tax Registration Name', type: 'text' },
            { header: 'Status', label: 'Status', type: 'status', required: true }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: ''
    },
    {
        Name: CONFIG.MASTER_SHEETS.WAREHOUSES,
        Scope: 'master',
        IsActive: 'TRUE',
        SheetName: CONFIG.MASTER_SHEETS.WAREHOUSES,
        CodePrefix: 'WH',
        CodeSequenceLength: 3,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Name,Status',
        UniqueHeaders: 'Name',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Country":"UAE","Type":"Main","TaxRegistrationNumber":"","TaxRegistrationName":""}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {"action":"ViewStock","label":"View Stock","icon":"inventory","color":"primary","kind":"navigate","confirm":false,"navigate":{"target":"record","pageSlug":"stock"}}
        ]),
        Menu: JSON.stringify([
            {"group":["Warehouse"],"order":1,"label":"Manage","icon":"warehouse","route":"/master/warehouses","pageTitle":"Warehouses","pageDescription":"Manage warehouse master records","show":true},
            {"group":["Warehouse"],"order":2,"label":"Stock List","icon":"inventory_2","route":"/master/warehouses/stock-list","pageTitle":"Warehouse Stock List","pageDescription":"Select a warehouse and view current stock","show":true}
        ]),
        UIFields: JSON.stringify([
            { header: 'Name', label: 'Name', type: 'text', required: true },
            { header: 'Country', label: 'Country', type: 'openselect', source: 'Existing' },
            { header: 'Province', label: 'Province', type: 'openselect', source: 'Existing' },
            { header: 'City', label: 'City', type: 'openselect', source: 'Existing' },
            { header: 'Area', label: 'Area', type: 'openselect', source: 'Existing' },
            { header: 'Type', label: 'Type', type: 'text' },
            { header: 'Licence', label: 'Licence', type: 'file' },
            { header: 'TaxRegistrationNumber', label: 'Tax Registration Number', type: 'text' },
            { header: 'TaxRegistrationName', label: 'Tax Registration Name', type: 'text' },
            { header: 'Status', label: 'Status', type: 'status', required: true }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: JSON.stringify([
            {"id":"rep_1775978359788","name":"warehouse-stock-report-storage-wise","label":"Stock Report (Storage Wise)","templateSheet":"WarehouseStockReportStorageWise","isRecordLevel":true,"inputs":[{"targetCell":"AD10","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000003","name":"warehouse-stock-report-product-wise","label":"Stock Report (Product Wise)","templateSheet":"WarehouseStockReportProductWise","isRecordLevel":true,"inputs":[{"targetCell":"AD10","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000004","name":"restock-deliveries-worklist","label":"Delivery Worklist","templateSheet":"RestockDeliveriesWorklist","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}}
        ]),
        CustomUIName: '',
        ListViews: ''
    },
    {
        Name: CONFIG.MASTER_SHEETS.OUTLETS,
        Scope: 'master',
        IsActive: 'TRUE',
        SheetName: CONFIG.MASTER_SHEETS.OUTLETS,
        CodePrefix: 'OUT',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Name',
        UniqueHeaders: 'Name',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Country":"UAE","TaxRegistrationNumber":"","TaxRegistrationName":"","ParentOutletCode":""}',
        AccessRegionSource: '{"self":{"column":"Country","resolve":true},"subject":[{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        // The four operational entry points an outlet's View page offers, as FAB items.
        //
        // All four are `navigate` actions: they collect nothing here, they open the target
        // resource's own Add flow, which already owns that workflow's validation. Declaring
        // them here rather than as buttons inside the View cards is what keeps eligibility in
        // ONE place — the Action subsystem gates each on the target resource's permissions
        // and on `visibleWhen` (UI_ACTION_SYSTEM.md §7).
        //
        // Each carries a `_ui` click handler (`components/Master/Outlets/View/
        // ResourceAction<Name>.js`) that adds `?outletCode=` so the target wizard opens with
        // this outlet already chosen. The `navigate` block below is the fallback if that
        // handler is ever removed: the user still lands on the right Add page, just without
        // the preselection.
        AdditionalActions: JSON.stringify([
            {"action":"NewRestock","label":"New Restock","icon":"inventory_2","color":"teal-7","kind":"navigate","confirm":false,"navigate":{"target":"add","scope":"operation","resourceSlug":"outlet-restocks"},"visibleWhen":{"column":"Status","op":"eq","value":"Active"}},
            {"action":"NewConsumption","label":"New Consumption","icon":"point_of_sale","color":"deep-orange","kind":"navigate","confirm":false,"navigate":{"target":"add","scope":"operation","resourceSlug":"outlet-consumptions"},"visibleWhen":{"column":"Status","op":"eq","value":"Active"}},
            {"action":"NewInvoice","label":"New Invoice","icon":"receipt_long","color":"primary","kind":"navigate","confirm":false,"navigate":{"target":"add","scope":"operation","resourceSlug":"outlet-consumption-invoices"},"visibleWhen":{"column":"Status","op":"eq","value":"Active"}},
            {"action":"NewPayment","label":"New Payment","icon":"payments","color":"positive","kind":"navigate","confirm":false,"navigate":{"target":"add","scope":"operation","resourceSlug":"outlet-payments"},"visibleWhen":{"column":"Status","op":"eq","value":"Active"}}
        ]),
        Menu: JSON.stringify([
            {"group":["Outlet Operations"],"order":1,"label":"Outlets","icon":"storefront","route":"/master/outlets","pageTitle":"Outlets","pageDescription":"Manage outlet master records","show":true},
            {"group":["Field Sales"],"order":1,"label":"Outlet Hub","icon":"hub","route":"/master/outlets/operation-hub","pageTitle":"Outlet Hub","pageDescription":"Outlet-centric view of visits, restocks, returns, invoices, and payments","show":true}
        ]),
        UIFields: JSON.stringify([
            { header: 'Name', label: 'Name', type: 'text', required: true },
            { header: 'ParentOutletCode', label: 'Parent Outlet', type: 'select', source: { resource: 'Outlets', value: 'Code', label: 'Name' }, required: false },
            { header: 'ContactPerson', label: 'Contact Person', type: 'text' },
            { header: 'Phone', label: 'Phone', type: 'tel' },
            { header: 'Email', label: 'Email', type: 'text' },
            { header: 'Country', label: 'Country', type: 'openselect', source: 'Existing' },
            { header: 'Province', label: 'Province', type: 'openselect', source: 'Existing' },
            { header: 'Area', label: 'Area', type: 'openselect', source: 'Existing' },
            { header: 'City', label: 'City', type: 'openselect', source: 'Existing' },
            { header: 'CommunicationAddress', label: 'Communication Address', type: 'textarea' },
            { header: 'ShippingAddress', label: 'Shipping Address', type: 'textarea' },
            { header: 'BillingAddress', label: 'Billing Address', type: 'textarea' },
            { header: 'MapLocationLink', label: 'Map Location Link', type: 'link' },
            { header: 'Picture', label: 'Picture', type: 'file', accept: 'image/*' },
            { header: 'Picture2', label: 'Picture 2', type: 'file', accept: 'image/*' },
            { header: 'Picture3', label: 'Picture 3', type: 'file', accept: 'image/*' },
            { header: 'Licence', label: 'Licence', type: 'file' },
            { header: 'TaxRegistrationNumber', label: 'Tax Registration Number', type: 'text' },
            { header: 'TaxRegistrationName', label: 'Tax Registration Name', type: 'text' },
            { header: 'Status', label: 'Status', type: 'status', required: true }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: JSON.stringify([
            {"id":"rep_1776000000005","name":"outlet-visit-history","label":"Visit History","templateSheet":"OutletVisitHistory","isRecordLevel":true,"inputs":[{"targetCell":"H11","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000006","name":"outlet-restock-history","label":"Restock History","templateSheet":"OutletRestockHistory","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000007","name":"outlet-consumption-history","label":"Consumption History","templateSheet":"OutletConsumptionHistory","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000008","name":"outlet-invoice-history","label":"Invoice History","templateSheet":"OutletInvoiceHistory","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000009","name":"outlet-payment-history","label":"Payment History","templateSheet":"OutletPaymentHistory","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000010","name":"outlet-return-history","label":"Return History","templateSheet":"OutletReturnHistory","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000011","name":"outlet-stock-detail","label":"Stock Detail","templateSheet":"OutletStockDetail","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}}
        ]),
        CustomUIName: '',
        ListViews: JSON.stringify([
            {"name":"Recent","icon":"history","order":[{"column":"lastActivityAt","order":"desc","type":"date"},{"column":"name","type":"text"}],"item":{"layout":"label,caption","labels":["{displayName}"],"captions":["{displayLocation}"],"metaLabel":"{displayActivityLabel}","metaCaption":"{displayActivityStream}","metaColor":"displayActivityColor"},"actions":{"exclude":["NewRestock","NewConsumption","NewInvoice","NewPayment"]}},
            {"name":"AllOutlets","label":"All Outlets","icon":"storefront","order":[{"column":"name","type":"text"}],"item":{"layout":"label,caption","labels":["{displayName}"],"captions":["{displayLocation}"],"metaLabel":"{displayActivityLabel}","metaCaption":"{displayActivityStream}","metaColor":"displayActivityColor"},"actions":{"exclude":["NewRestock","NewConsumption","NewInvoice","NewPayment"]}},
            {"name":"NoUpdates","label":"No Updates","icon":"running_with_errors","color":"negative","item":{"layout":"label,caption","labels":["{displayName}"],"captions":["{displayLocation}"],"metaChip":"{displayActivityLabel}","chipColor":"displayActivityColor","chipOutline":true},"actions":{"exclude":["NewRestock","NewConsumption","NewInvoice","NewPayment"]}},
            {"name":"RecentlyRestocked","label":"Restocked","icon":"inventory_2","color":"teal-7","order":[{"column":"restockAt","order":"desc","type":"date"},{"column":"name","type":"text"}],"item":{"layout":"label,caption","labels":["{displayName}"],"captions":["{displayLocation}"],"metaChip":"{displayRestockAge}","chipColor":"displayRestockColor","chipOutline":true},"actions":{"exclude":["NewRestock","NewConsumption","NewInvoice","NewPayment"]}},
            {"name":"RecentlyConsumed","label":"Consumed","icon":"point_of_sale","color":"deep-orange","order":[{"column":"consumptionAt","order":"desc","type":"date"},{"column":"name","type":"text"}],"item":{"layout":"label,caption","labels":["{displayName}"],"captions":["{displayLocation}"],"metaChip":"{displayConsumptionAge}","chipColor":"displayConsumptionColor","chipOutline":true},"actions":{"exclude":["NewRestock","NewConsumption","NewInvoice","NewPayment"]}},
            {"name":"RecentlyPaid","label":"Paid","icon":"payments","color":"positive","order":[{"column":"paymentAt","order":"desc","type":"date"},{"column":"name","type":"text"}],"item":{"layout":"label,caption","labels":["{displayName}"],"captions":["{displayLocation}"],"metaChip":"{displayPaymentAge}","chipColor":"displayPaymentColor","chipOutline":true},"actions":{"exclude":["NewRestock","NewConsumption","NewInvoice","NewPayment"]}},
            {"name":"RecentlyVisited","label":"Visited","icon":"event_available","color":"info","order":[{"column":"visitAt","order":"desc","type":"date"},{"column":"name","type":"text"}],"item":{"layout":"label,caption","labels":["{displayName}"],"captions":["{displayLocation}"],"metaChip":"{displayVisitAge}","chipColor":"displayVisitColor","chipOutline":true},"actions":{"exclude":["NewRestock","NewConsumption","NewInvoice","NewPayment"]}}
        ]),
        Relations: JSON.stringify({
            ParentOutletCode: { resource: CONFIG.MASTER_SHEETS.OUTLETS, targetHeader: 'Code', labelHeader: 'Name' }
        }),
        Dashboard: JSON.stringify([
            { "name": "topMotherCompaniesInvoiced" },
            { "name": "topMotherCompaniesOutstanding" }
        ])
    },
    {
        Name: CONFIG.MASTER_SHEETS.OUTLET_OPERATING_RULES,
        Scope: 'master',
        ParentResource: CONFIG.MASTER_SHEETS.OUTLETS,
        IsActive: 'TRUE',
        SheetName: CONFIG.MASTER_SHEETS.OUTLET_OPERATING_RULES,
        CodePrefix: 'OOR',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'OutletCode,PriceListCode',
        UniqueHeaders: '',
        UniqueCompositeHeaders: 'OutletCode',
        DefaultValues: '{"Status":"Active","MaxStockValueLimit":0,"VisitFrequencyDays":14,"CreditLimit":0,"InvoiceDueDays":30}',
        AccessRegionSource: '{"subject":[{"column":"OutletCode","resource":"Outlets","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([{"group":["Outlet Operations"],"order":2,"label":"Operating Rules","icon":"rule","route":"/master/outlet-operating-rules","pageTitle":"Outlet Operating Rules","pageDescription":"Manage outlet operating rules","show":true}]),
        UIFields: JSON.stringify([
            { header: 'OutletCode', label: 'Outlet Code', type: 'text', required: true },
            { header: 'PriceListCode', label: 'Price List Code', type: 'text', hint: 'Optional. Falls back to IsDefault price list.' },
            { header: 'MaxStockValueLimit', label: 'Max Stock Value Limit', type: 'currency' },
            { header: 'VisitFrequencyDays', label: 'Visit Frequency Days', type: 'number' },
            { header: 'InvoiceDueDays', label: 'Invoice Due Days', type: 'number', hint: 'Days after invoice date before payment falls due.' },
            { header: 'CreditLimit', label: 'Credit Limit', type: 'currency' },
            { header: 'Status', label: 'Status', type: 'status', required: true }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            OutletCode: CONFIG.MASTER_SHEETS.OUTLETS,
            PriceListCode: CONFIG.MASTER_SHEETS.PRICE_LIST
        })
    },
    {
        Name: CONFIG.MASTER_SHEETS.TAXES,
        Scope: 'master',
        IsActive: 'TRUE',
        SheetName: CONFIG.MASTER_SHEETS.TAXES,
        CodePrefix: 'TAX',
        CodeSequenceLength: 4,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Code,Name',
        UniqueHeaders: 'Code',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","PercentageTransaction":0,"FlatUnit":0,"CalculationOrder":1}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([{"group":["Masters"],"order":2,"label":"Taxes","icon":"percent","route":"/master/taxes","pageTitle":"Taxes","pageDescription":"Manage master tax categories and child sub-taxes","show":true}]),
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text', required: true },
            { header: 'Name', label: 'Name', type: 'text', required: true },
            { header: 'ParentCode', label: 'Parent Code', type: 'text', hint: 'Optional. Links to parent tax group.' },
            { header: 'PercentageTransaction', label: 'Percentage Transaction (%)', type: 'number' },
            { header: 'FlatUnit', label: 'Flat Unit Rate', type: 'number' },
            { header: 'CalculationOrder', label: 'Calculation Order', type: 'number' },
            { header: 'CompoundOn', label: 'Compound On', type: 'text', hint: 'Optional. blank, PREVIOUS, or [TaxCode]' },
            { header: 'Description', label: 'Description', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status', required: true }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            ParentCode: CONFIG.MASTER_SHEETS.TAXES
        })
    },
    {
        Name: CONFIG.MASTER_SHEETS.LEADS,
        Scope: 'master',
        IsActive: 'TRUE',
        SheetName: CONFIG.MASTER_SHEETS.LEADS,
        CodePrefix: 'LED',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Name,Type,Progress,Status',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Progress":"Draft"}',
        AccessRegionSource: '{"self":{"column":"Country","resolve":true},"subject":[{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {"action": "Approve", "label": "Approve Lead", "title": "Approve Lead", "subtitle": "{Name}", "icon": "verified", "color": "positive", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "Approved", "columnValueOptions": [], "fields": [{"name": "Comment", "label": "Approval Comment", "type": "textarea", "required": true}], "visibleWhen": {"column": "Progress", "op": "eq", "value": "Processing"}},
            {"action": "Reject", "label": "Reject Lead", "title": "Reject Lead", "subtitle": "{Name}", "icon": "cancel", "color": "negative", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "Rejected", "columnValueOptions": [], "fields": [{"name": "Comment", "label": "Rejection Reason", "type": "textarea", "required": true}], "visibleWhen": {"column": "Progress", "op": "eq", "value": "Processing"}},
            {"action": "Later", "label": "Mark for Later", "title": "Mark for Later", "subtitle": "{Name}", "icon": "schedule", "color": "warning", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "Later", "columnValueOptions": [], "fields": [{"name": "Comment", "label": "Reason for Later", "type": "textarea", "required": true}], "visibleWhen": {"column": "Progress", "op": "eq", "value": "Processing"}},
            {"action": "ResumeLead", "label": "Resume Lead", "title": "Resume Lead", "subtitle": "{Name}", "icon": "autorenew", "color": "primary", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "Processing", "columnValueOptions": [], "fields": [{"name": "ContactPerson1", "label": "Contact Person 1", "type": "text", "from": "$record.ContactPerson1"}, {"name": "Phone1", "label": "Phone 1", "type": "tel", "from": "$record.Phone1"}, {"name": "ContactPerson2", "label": "Contact Person 2", "type": "text", "from": "$record.ContactPerson2"}, {"name": "Phone2", "label": "Phone 2", "type": "tel", "from": "$record.Phone2"}, {"name": "ProgressProcessingComment", "value": "Resuming from Later on ${$today} by ${$userName}"}, {"name": "ProgressProcessingAt", "value": "$dateTime"}, {"name": "ProgressProcessingBy", "value": "$userName"}], "visibleWhen": {"column": "Progress", "op": "eq", "value": "Later"}}
        ]),
        Menu: JSON.stringify([{"group":["Leads"],"order":1,"label":"Leads","icon":"person_search","route":"/master/leads","pageTitle":"Leads","pageDescription":"Manage possible future outlets, suppliers, customers and partners","show":true}]),
        UIFields: JSON.stringify([
            { header: 'Name', label: 'Name', type: 'text', required: true },
            { header: 'ContactPerson1', label: 'Contact Person 1', type: 'text' },
            { header: 'ContactPerson2', label: 'Contact Person 2', type: 'text' },
            { header: 'Phone1', label: 'Phone 1', type: 'tel' },
            { header: 'Phone2', label: 'Phone 2', type: 'tel' },
            { header: 'Type', label: 'Type', type: 'openselect', required: true, hint: 'Pick a type, or add a new one.' },
            { header: 'Progress', label: 'Progress', type: 'select' },
            { header: 'ProgressProcessingAt', label: 'Processing At', type: 'datetime' },
            { header: 'ProgressProcessingBy', label: 'Processing By', type: 'text' },
            { header: 'ProgressProcessingComment', label: 'Processing Comment', type: 'textarea' },
            { header: 'ProgressLaterAt', label: 'Later At', type: 'datetime' },
            { header: 'ProgressLaterBy', label: 'Later By', type: 'text' },
            { header: 'ProgressLaterComment', label: 'Later Comment', type: 'textarea' },
            { header: 'ProgressRejectedAt', label: 'Rejected At', type: 'datetime' },
            { header: 'ProgressRejectedBy', label: 'Rejected By', type: 'text' },
            { header: 'ProgressRejectedComment', label: 'Rejected Comment', type: 'textarea' },
            { header: 'ProgressApprovedAt', label: 'Approved At', type: 'datetime' },
            { header: 'ProgressApprovedBy', label: 'Approved By', type: 'text' },
            { header: 'ProgressApprovedComment', label: 'Approved Comment', type: 'textarea' },
            { header: 'Country', label: 'Country', type: 'openselect', source: 'Existing' },
            { header: 'Province', label: 'Province', type: 'openselect', source: 'Existing' },
            { header: 'City', label: 'City', type: 'openselect', source: 'Existing' },
            { header: 'Area', label: 'Area', type: 'openselect', source: 'Existing' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' },
            { header: 'Status', label: 'Status', type: 'status', required: true }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: JSON.stringify([
            {"name":"RecentlyFollowedUp","label":"Recently Followed Up","icon":"history","actions":{"exclude":["Approve","Reject","Later","ResumeLead"]},"item":{"layout":"label,caption","labels":["{displayLeadName}"],"captions":["{displayLeadPlace}"],"chipOutline":true,"metaChip":"{displayLeadResponseAge}"}},
            {"name":"Draft","icon":"edit_note","color":"grey-7","item":{"layout":"label,caption","labels":["{displayLeadName}"],"captions":["{displayLeadPlace}"],"metaCaption":"{displayLeadContact}"}},
            {"name":"Processing","icon":"autorenew","actions":{"exclude":["Approve","Reject","Later","ResumeLead"]},"item":{"layout":"label,caption,caption","labels":["{displayLeadName}"],"captions":["{displayLeadPlace}","{displayLeadPhones}"],"metaLabel":"{displayLeadContact}"}},
            {"name":"OldLeads","label":"Old Leads","icon":"schedule","color":"amber-8","actions":{"exclude":["Approve","Reject","Later","ResumeLead"]},"item":{"layout":"label,caption","labels":["{displayLeadName}"],"captions":["{displayLeadPlace}"],"chipOutline":true,"metaChip":"{displayLeadAge}","chipColor":"displayLeadAgeColor"}},
            {"name":"Rejected","icon":"cancel","color":"negative","item":{"layout":"label,caption,caption","labels":["{displayLeadName}"],"captions":["{displayLeadPlace}","{ProgressRejectedComment}"],"metaCaption":"{displayLeadContact}"}},
            {"name":"Later","icon":"schedule","color":"warning","actions":{"exclude":["Approve","Reject","Later","ResumeLead"]},"item":{"layout":"label,caption,caption","labels":["{displayLeadName}"],"captions":["{displayLeadPlace}","{ProgressLaterComment}"],"metaCaption":"{displayLeadContact}"}},
            {"name":"Approved","icon":"verified","color":"positive","item":{"layout":"label,caption,caption","labels":["{displayLeadName}"],"captions":["{displayLeadPlace}","{ProgressApprovedComment}"],"metaCaption":"{displayLeadContact}"}}
        ]),
        Dashboard: JSON.stringify([
            { "name": "openLeads" },
            { "name": "newLeads" },
            { "name": "sleepingLeads" },
            { "name": "approvedThisMonth" },
            { "name": "conversionRate" },
            { "name": "progressMix" },
            { "name": "monthOutcomes" },
            { "name": "processingAgeing" },
            { "name": "leadsByType" },
            { "name": "leadsByPlace" },
            { "name": "wakeUpDue", "hideOnEmpty": true },
            { "name": "staleProcessing", "hideOnEmpty": true },
            { "name": "recentApprovals", "hideOnEmpty": true },
            { "name": "leadsPerDay" }
        ]),
        Options: JSON.stringify({
            Type: ['Outlet', 'Warehouse', 'Supplier', 'Customer', 'Distributor', 'Agent', 'Partner'],
            Progress: ['Draft', 'Processing', 'Later', 'Rejected', 'Approved']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.PROCUREMENTS,
        Scope: 'operation',
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.PROCUREMENTS,
        CodePrefix: 'PRC',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'CreatedUser,CreatedRole',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Progress":"INITIATED"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([{"group":["Procurement"],"order":0,"label":"Procurements","icon":"shopping_cart","route":"/operation/procurements","pageTitle":"Procurements","pageDescription":"Central tracked procurement request","show":false}]),
        UIFields: JSON.stringify([
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'InitiatedDate', label: 'Initiated Date', type: 'date' },
            { header: 'CreatedUser', label: 'Created User', type: 'text' },
            { header: 'CreatedRole', label: 'Created Role', type: 'text' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: JSON.stringify([
            {"name":"InFlight","label":"In Flight","icon":"sync","item":{"layout":"caption,label,caption","labels":["{Code}"],"metaLabel":"{Progress}","captions":["{InitiatedDate}","{CreatedUser}"],"metaCaption":"{CreatedRole}","metaColor":{"column":"Progress","default":"grey-6","map":{"INITIATED":"grey-7","PR_CREATED":"blue-grey","PR_APPROVED":"primary","RFQ_GENERATED":"indigo","RFQ_SENT_TO_SUPPLIERS":"info","QUOTATIONS_RECEIVED":"teal","PO_ISSUED":"purple","GOODS_RECEIVING":"orange","GRN_GENERATED":"deep-purple","COMPLETED":"positive","CANCELLED":"negative"}}}},
            {"name":"Completed","icon":"task_alt","color":"positive","item":{"layout":"caption,label,caption","labels":["{Code}"],"captions":["{InitiatedDate}","{CreatedUser}"],"metaChip":"{CreatedRole}","chipColor":"positive"}},
            {"name":"Cancelled","icon":"block","color":"negative","item":{"layout":"caption,label,caption","labels":["{Code}"],"captions":["{InitiatedDate}","{CreatedUser}"],"metaChip":"{CreatedRole}","chipColor":"negative"}}
        ]),
        Options: JSON.stringify({
            Progress: ['INITIATED', 'PR_CREATED', 'PR_APPROVED', 'RFQ_GENERATED', 'RFQ_SENT_TO_SUPPLIERS', 'QUOTATIONS_RECEIVED', 'PO_ISSUED', 'GOODS_RECEIVING', 'GRN_GENERATED', 'IN_TRANSIT', 'ARRIVED_AT_PORT', 'COMPLETED', 'CANCELLED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.PURCHASE_REQUISITIONS,
        Scope: 'operation',
        ParentResource: '',
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.PURCHASE_REQUISITIONS,
        CodePrefix: 'PR',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Code,PRDate,RequiredDate,Username',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Progress":"Open"}',
        AccessPolicy: '77333',
        AccessRegionSource: '{"self":{"column":"AccessRegion","resolve":false},"subject":[{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {
                action: 'Cancel', label: 'Cancel Requisition', title: 'Cancel Requisition', subtitle: '{Code}',
                icon: 'cancel', color: 'negative', kind: 'mutate', confirm: false,
                column: 'Progress', columnValue: 'Cancelled', columnValueOptions: [],
                fields: [{ name: 'Comment', label: 'Cancellation Reason', type: 'textarea', required: true }],
                visibleWhen: { column: 'Progress', op: 'eq', value: 'Open' }
            }
        ]),
        Menu: JSON.stringify([
            {
                group: ['Purchase'], order: 2, label: 'Requisitions', icon: 'request_quote',
                route: '/operation/purchase-requisitions', pageTitle: 'Purchase Requisitions',
                pageDescription: 'Internal requests for purchase', show: true
            }
        ]),
        UIFields: JSON.stringify([
            { header: 'PRDate', label: 'PR Date', type: 'date', required: true },
            { header: 'RequiredDate', label: 'Required Date', type: 'date', required: true },
            { header: 'Username', label: 'Created by', type: 'text', required: true },
            { header: 'Remarks', label: 'Remarks', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancellation Reason', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: JSON.stringify([
            { name: 'MyOpen', actions: false, label: 'My Open', icon: 'hourglass_top', color: 'warning', default: true, item: { layout: 'caption,label', labels: ['{Code}'], captions: ['{PRDate}'], metaChip: '{RequiredDate}', chipColor: 'warning', "chipOutline":true } },
            { name: 'AllOpen', actions: false, label: 'All Open', icon: 'hourglass_top', color: 'warning', permission: { RFQs: ['create'] }, item: { layout: 'caption,label', labels: ['{Code}'], captions: ['{PRDate} | {Username}'], metaChip: '{RequiredDate}', "chipOutline":true, chipColor: 'warning' } },
            { name: 'PartiallyQuoted', actions: false, label: 'Partially Quoted', icon: 'incomplete_circle', color: 'orange', item: { layout: 'caption,label', labels: ['{Code}'], captions: ['{PRDate} | {Username}'], metaChip: '{RequiredDate}', "chipOutline":true, chipColor: 'orange' } },
            { name: 'FullyQuoted', actions: false, label: 'Fully Quoted', icon: 'task_alt', color: 'positive', item: { layout: 'caption,label', labels: ['{Code}'], captions: ['{PRDate} | {Username}'], metaChip: '{RequiredDate}', "chipOutline":true, chipColor: 'positive' } },
            { name: 'Closed', actions: false, label: 'Closed', icon: 'lock', color: 'grey-7', item: { layout: 'caption,label', labels: ['{Code}'], captions: ['{PRDate} | {Username}'], metaChip: '{RequiredDate}', "chipOutline":true, chipColor: 'grey-7' } },
            { name: 'Cancelled', actions: false, label: 'Cancelled', icon: 'cancel', color: 'negative', item: { layout: 'caption,label,caption', labels: ['{Code}'], captions: ['{PRDate} | {Username}', '{ProgressCancelledComment}'], metaLabel: '{ProgressCancelledBy}', metaCaption:'{ProgressCancelledAt}' } }
        ]),
        Relations: '',
        Options: JSON.stringify({
            Progress: ['Open', 'Partially Quoted', 'Fully Quoted', 'Closed', 'Cancelled']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.PURCHASE_REQUISITION_ITEMS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.PURCHASE_REQUISITIONS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.PURCHASE_REQUISITION_ITEMS,
        CodePrefix: 'PRI',
        CodeSequenceLength: 7,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Code,PurchaseRequisitionCode,SKU,Quantity',
        UniqueHeaders: 'Code',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Quantity":1,"QuotedQuantity":0,"RFQCodes":"","Progress":"Open"}',
        AccessPolicy: '77333',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([
            { header: 'PurchaseRequisitionCode', label: 'Purchase Requisition Code', type: 'text' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'Quantity', label: 'Quantity', type: 'number' },
            { header: 'QuotedQuantity', label: 'Quoted Quantity', type: 'number' },
            { header: 'RFQCodes', label: 'RFQ Codes', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'Status', label: 'Status', type: 'status' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' },
            RFQCodes: CONFIG.OPERATION_SHEETS.RFQS
        }),
        Options: JSON.stringify({
            Progress: ['Open', 'Partially Quoted', 'Fully Quoted']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.RFQS,
        Scope: 'operation',
        ParentResource: '',
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.RFQS,
        CodePrefix: 'RFQ',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'ProcurementCode,RFQDate,QuotationSubmissionDeadline,RequiredBy,WarehouseCode,Type,Priority,Username',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Progress":"DRAFT","Type":"STOCK","Priority":"Medium"}',
        AccessRegionSource: '{"subject":[{"column":"WarehouseCode","resource":"Warehouses","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {
              action: 'ManageSuppliers', label: 'Manage Suppliers', icon: 'groups', color: 'primary',
              kind: 'navigate', confirm: false, navigate: { target: 'record', pageSlug: 'manage-suppliers' },
              visibleWhen: { column: 'Progress', op: 'in', value: ['DRAFT', 'ASSIGNED', 'SENT'] }
            },
            {
              action: 'Close', label: 'Close RFQ', title: 'Close RFQ', subtitle: '{Code}', icon: 'lock',
              color: 'negative', kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'CLOSED',
              columnValueOptions: [], fields: [{ name: 'Comment', label: 'Closing Remarks', type: 'textarea', required: false }],
              visibleWhen: { column: 'Progress', op: 'eq', value: 'SENT' }
            },
            {
              action: 'Cancel', label: 'Cancel RFQ', title: 'Cancel RFQ', subtitle: '{Code}', icon: 'cancel',
              color: 'negative', kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'CANCELLED',
              columnValueOptions: [], fields: [{ name: 'Comment', label: 'Cancellation Reason', type: 'textarea', required: true }],
              visibleWhen: { column: 'Progress', op: 'in', value: ['DRAFT', 'ASSIGNED', 'SENT'] }
            }
        ]),
        Menu: JSON.stringify([
            {"group":["Purchase"],"order":4,"label":"Request For Quotations","icon":"request_quote","route":"/operation/rfqs","pageTitle":"Request for Quotations","pageDescription":"Manage requests for quotation","show":true}
        ]),
        Settings: JSON.stringify([{
            name: 'RFQRequirements', type: 'textarea', detail: 'Available RFQ requirement names. Rules and descriptions are in the RFQ form code.',
            value: JSON.stringify([
                'Price', 'Packaging', 'Payment terms', 'Credit period', 'Shipping terms', 'Lead time',
                'Quotation validity', 'Number of shipments', 'Charges', 'Refundable tax amount',
                'Item availability', 'Partial order acceptance', 'Quality'
            ])
        }, {
            name: 'DefaultQuotationSubmissionDays', type: 'number', detail: 'Default quotation submission deadline in days from RFQ date',
            value: 14
        }, {
            name: 'DefaultRequiredByDays', type: 'number', detail: 'Default required by date in days from RFQ date',
            value: 30
        }]),
        UIFields: JSON.stringify([
            { header: 'ProcurementCode', label: 'Procurement Code', type: 'text' },
            { header: 'PurchaseRequisitionCodes', label: 'Purchase Requisition Codes', type: 'textarea' },
            { header: 'RFQDate', label: 'RFQ Date', type: 'date' },
            { header: 'QuotationSubmissionDeadline', label: 'Quotation Submission Deadline', type: 'date' },
            { header: 'RequiredBy', label: 'Required By', type: 'date' },
            { header: 'WarehouseCode', label: 'Warehouse Code', type: 'text' },
            { header: 'Type', label: 'Type', type: 'select' },
            { header: 'TypeReferenceCode', label: 'Type Reference Code', type: 'text' },
            { header: 'Priority', label: 'Priority', type: 'select' },
            { header: 'Username', label: 'Username', type: 'text', required: true },
            { header: 'Remarks', label: 'Remarks', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressClosedComment', label: 'Closed Comment', type: 'textarea' },
            { header: 'ProgressClosedAt', label: 'Closed At', type: 'datetime' },
            { header: 'ProgressClosedBy', label: 'Closed By', type: 'text' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'RequirementPrice', label: 'Requirement Price', type: 'textarea' },
            { header: 'RequirementPackaging', label: 'Requirement Packaging', type: 'textarea' },
            { header: 'RequirementPaymentTerms', label: 'Requirement Payment Terms', type: 'textarea' },
            { header: 'RequirementCreditPeriod', label: 'Requirement Credit Period', type: 'textarea' },
            { header: 'RequirementShippingTerms', label: 'Requirement Shipping Terms', type: 'textarea' },
            { header: 'RequirementLeadTime', label: 'Requirement Lead Time', type: 'textarea' },
            { header: 'RequirementQuotationValidity', label: 'Requirement Quotation Validity', type: 'textarea' },
            { header: 'RequirementShipmentGrouping', label: 'Requirement Shipment Grouping', type: 'textarea' },
            { header: 'RequirementExtraCharges', label: 'Requirement Extra Charges', type: 'textarea' },
            { header: 'RequirementRefundableTaxAmount', label: 'Requirement Refundable Tax Amount', type: 'textarea' },
            { header: 'RequirementItemAvailability', label: 'Requirement Item Availability', type: 'textarea' },
            { header: 'RequirementPartialOrderAcceptance', label: 'Requirement Partial Order Acceptance', type: 'textarea' },
            { header: 'RequirementQuality', label: 'Requirement Quality', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: JSON.stringify([
            { name: 'Drafts', default: true, actions: false, icon: 'edit_note', color: 'grey-7', permission: 'create', item: { layout: 'caption,label,caption', labels: ['{Code}'], captions: ['{RFQDate} | {Username}', '{displayItemSummary}'], metaChip: 'Due: {QuotationSubmissionDeadline}', chipColor: 'grey-7', chipOutline: true } },
            { name: 'Assigned', actions: false, icon: 'group_add', color: 'warning', permission: 'manageSuppliers', item: { layout: 'caption,label,caption', labels: ['{Code}'], captions: ['{RFQDate} | {Username}', '{displayItemSummary}'], metaChip: 'Due: {QuotationSubmissionDeadline}', chipColor: 'warning', chipOutline: true } },
            { name: 'Sent', label: 'Out for Quoting', actions: false, icon: 'send', color: 'primary', permission: 'any,manageSuppliers,close,cancel', item: { layout: 'caption,label,caption', labels: ['{Code}'], captions: ['{RFQDate} | {Username}', '{displayItemSummary}'], metaChip: 'Due: {QuotationSubmissionDeadline}', chipColor: 'primary', chipOutline: true } },
            { name: 'Closed', actions: false, icon: 'lock', color: 'positive', item: { layout: 'caption,label,caption', labels: ['{Code}'], captions: ['{RFQDate} | {Username}', '{ProgressClosedComment}'], metaLabel: '{ProgressClosedBy}', metaCaption: '{displayClosedDate}' } },
            { name: 'Cancelled', actions: false, icon: 'cancel', color: 'negative', item: { layout: 'caption,label,caption', labels: ['{Code}'], captions: ['{RFQDate} | {Username}', '{ProgressCancelledComment}'], metaLabel: '{ProgressCancelledBy}', metaCaption: '{displayCancelledDate}' } }
        ]),
        Relations: JSON.stringify({
            ProcurementCode: CONFIG.OPERATION_SHEETS.PROCUREMENTS,
            PurchaseRequisitionCodes: CONFIG.OPERATION_SHEETS.PURCHASE_REQUISITIONS,
            WarehouseCode: CONFIG.MASTER_SHEETS.WAREHOUSES
        }),
        Options: JSON.stringify({
            Type: ['STOCK', 'PROJECT', 'SALES', 'ASSET'],
            Priority: ['Low', 'Medium', 'High', 'Urgent'],
            Progress: ['DRAFT', 'ASSIGNED', 'SENT', 'CLOSED', 'CANCELLED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.RFQ_ITEMS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.RFQS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.RFQ_ITEMS,
        CodePrefix: 'RFQI',
        CodeSequenceLength: 7,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Code,RFQCode,SKU,Quantity',
        UniqueHeaders: 'Code',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Quantity":1}',
        AccessRegionSource: '{"subject":[{"column":"RFQCode","resource":"RFQs","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([
            { header: 'RFQCode', label: 'RFQ Code', type: 'text' },
            { header: 'PurchaseRequisitionItemCodes', label: 'Purchase Requisition Item Codes', type: 'textarea' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'Quantity', label: 'Quantity', type: 'number' },
            { header: 'UOM', label: 'UOM', type: 'text' },
            { header: 'Description', label: 'Description', type: 'textarea' },
            { header: 'Allocations', label: 'Allocations', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            RFQCode: CONFIG.OPERATION_SHEETS.RFQS,
            PurchaseRequisitionItemCodes: CONFIG.OPERATION_SHEETS.PURCHASE_REQUISITION_ITEMS,
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' }
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.RFQ_SUPPLIERS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.RFQS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.RFQ_SUPPLIERS,
        CodePrefix: 'RFQS',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'RFQCode,SupplierCode',
        UniqueHeaders: '',
        UniqueCompositeHeaders: 'RFQCode+SupplierCode',
        DefaultValues: '{"Status":"Active","Progress":"ASSIGNED"}',
        AccessRegionSource: '{"subject":[{"column":"RFQCode","resource":"RFQs","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {
                action: 'Cancel',
                label: 'Cancel Supplier',
                icon: 'cancel',
                color: 'negative',
                kind: 'mutate',
                confirm: false,
                column: 'Progress',
                columnValue: 'CANCELLED',
                columnValueOptions: [],
                fields: [{ name: 'Comment', label: 'Cancellation Reason', type: 'textarea', required: true }],
                visibleWhen: { column: 'Progress', op: 'nin', value: ['CANCELLED'] }
            }
        ]),
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([
            { header: 'ProcurementCode', label: 'Procurement Code', type: 'text' },
            { header: 'RFQCode', label: 'RFQ Code', type: 'text' },
            { header: 'SupplierCode', label: 'Supplier Code', type: 'text' },
            { header: 'SentDate', label: 'Sent Date', type: 'date' },
            { header: 'ProgressSentAt', label: 'Send Recorded At', type: 'datetime' },
            { header: 'ProgressSentBy', label: 'Send Recorded By', type: 'text' },
            { header: 'ProgressSentComment', label: 'Send Comment', type: 'text' },
            { header: 'ProgressRespondedAt', label: 'Reply Recorded At', type: 'datetime' },
            { header: 'ProgressRespondedBy', label: 'Reply Recorded By', type: 'text' },
            { header: 'ProgressRespondedComment', label: 'Reply Comment', type: 'text' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancel Comment', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            SupplierCode: CONFIG.MASTER_SHEETS.SUPPLIERS
        }),
        Options: JSON.stringify({
            Progress: ['ASSIGNED', 'SENT', 'RESPONDED', 'CANCELLED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.SUPPLIER_QUOTATIONS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.RFQS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.SUPPLIER_QUOTATIONS,
        CodePrefix: 'SQ',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'ProcurementCode,SupplierCode,Date,Username,Currency',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: JSON.stringify({
          Status: 'Active', Progress: 'RECEIVED', PartialQuoting: 'No', SubtotalAmount: 0, DiscountAmount: 0, TaxAmount: 0,
          RecoverableTaxAmount: 0, ExtraCharges: 0, TotalAmount: 0, Currency: 'AED',
          ExtraChargesBreakup: '{"freight":0,"commission":0,"handling":0,"other":0}'
        }),
        AccessRegionSource: '{"subject":[{"column":"RFQCode","resource":"RFQs","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
          {
            action: 'Verify', label: 'Verify', icon: 'check_circle', color: 'positive', subtitle: '{$supplier.Name} • {Code}',
            kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'VERIFIED', columnValueOptions: [],
            fields: [{ name: 'Comment', label: 'Comment', type: 'textarea', required: false }],
            visibleWhen: { column: 'Progress', op: 'eq', value: 'RECEIVED' }
          },
          {
            action: 'Reject', label: 'Reject', icon: 'block', color: 'negative', subtitle: '{$supplier.Name} • {Code}',
            kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'REJECTED', columnValueOptions: [],
            fields: [{ name: 'Comment', label: 'Comment', type: 'textarea', required: true }],
            visibleWhen: { column: 'Progress', op: 'in', value: ['RECEIVED', 'VERIFIED'] }
          },
          {
            action: 'Cancel', label: 'Cancel', icon: 'cancel', color: 'negative', subtitle: '{$supplier.Name} • {Code}',
            kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'CANCELLED', columnValueOptions: [],
            fields: [{ name: 'Comment', label: 'Comment', type: 'textarea', required: true }],
            visibleWhen: { column: 'Progress', op: 'eq', value: 'RECEIVED' }
          },
          {
            action: 'Select', label: 'Select', icon: 'how_to_reg', color: 'primary', subtitle: '{$supplier.Name} • {Code}',
            kind: 'mutate', confirm: true, column: 'Progress', columnValue: 'SELECTED', columnValueOptions: [],
            fields: [],
            visibleWhen: { column: 'Progress', op: 'eq', value: 'VERIFIED' }
          },
          {
            action: 'Deselect', label: 'Deselect', icon: 'remove_done', color: 'warning', subtitle: '{$supplier.Name} • {Code}',
            kind: 'mutate', confirm: true, column: 'Progress', columnValue: 'VERIFIED', columnValueOptions: [],
            fields: [],
            visibleWhen: { column: 'Progress', op: 'eq', value: 'SELECTED' }
          },
          {
            action: 'Close', label: 'Close', icon: 'lock', color: 'grey-7', subtitle: '{$supplier.Name} • {Code}',
            kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'CLOSED', columnValueOptions: [],
            fields: [{ name: 'Comment', label: 'Comment', type: 'textarea', required: false }],
            visibleWhen: { column: 'Progress', op: 'in', value: ['RECEIVED', 'VERIFIED', 'SELECTED'] }
          }
        ]),
        Menu: JSON.stringify([
          {
            group: ['Purchase'], order: 5, label: 'Supplier Quotations', icon: 'request_quote',
            route: '/operation/supplier-quotations', pageTitle: 'Supplier Quotations',
            pageDescription: 'Record and manage supplier quotation responses', show: true
          },
          {
            group: ['Purchase'], order: 5.5, label: 'Supplier Quotation Evaluation', icon: 'compare_arrows',
            route: '/operation/supplier-quotations/evaluate', pageTitle: 'Supplier Quotation Evaluation',
            pageDescription: 'Compare and select supplier quotations against RFQ requirements',
            show: true, menuAccess: { require: 'canRead' }
          }
        ]),
        UIFields: JSON.stringify([
          { header: 'ProcurementCode', label: 'Procurement Code', type: 'text' },
          { header: 'RFQCode', label: 'RFQ Code', type: 'text' },
          { header: 'RFQSupplierCode', label: 'RFQ Supplier Code', type: 'text' },
          { header: 'SupplierCode', label: 'Supplier Code', type: 'text' },
          { header: 'Date', label: 'Date', type: 'date' },
          { header: 'ValidUntilDate', label: 'Valid Until Date', type: 'date' },
          { header: 'SupplierQuotationReference', label: 'Supplier Quotation Reference', type: 'text' },
          { header: 'Username', label: 'Username', type: 'text' },
          { header: 'Remarks', label: 'Remarks', type: 'textarea' },
          { header: 'PartialQuoting', label: 'Partial Quoting', type: 'select' },
          { header: 'ItemFulfillment', label: 'Item Fulfillment', type: 'select' },
          { header: 'QuantityFulfillment', label: 'Quantity Fulfillment', type: 'select' },
          { header: 'DeliveryFulfillment', label: 'Delivery Fulfillment', type: 'select' },
          { header: 'QualityFulfillment', label: 'Quality Fulfillment', type: 'select' },
          { header: 'Currency', label: 'Currency', type: 'select' },
          { header: 'SubtotalAmount', label: 'Subtotal Amount', type: 'currency' },
          { header: 'DiscountAmount', label: 'Discount Amount', type: 'currency' },
          { header: 'TaxAmount', label: 'Tax Amount', type: 'currency' },
          { header: 'RecoverableTaxAmount', label: 'Recoverable Tax Amount', type: 'currency' },
          { header: 'ExtraCharges', label: 'Extra Charges', type: 'currency' },
          { header: 'ExtraChargesBreakup', label: 'Extra Charges Breakup', type: 'textarea' },
          { header: 'TotalAmount', label: 'Total Amount', type: 'currency' },
          { header: 'RequirementFulfillment', label: 'Requirement Fulfillment', type: 'textarea' },
          { header: 'Progress', label: 'Progress', type: 'status' },
          { header: 'ProgressVerifiedAt', label: 'Verified At', type: 'datetime' },
          { header: 'ProgressVerifiedBy', label: 'Verified By', type: 'text' },
          { header: 'ProgressVerifiedComment', label: 'Verified Comment', type: 'textarea' },
          { header: 'ProgressSelectedAt', label: 'Selected At', type: 'datetime' },
          { header: 'ProgressSelectedBy', label: 'Selected By', type: 'text' },
          { header: 'ProgressSelectedComment', label: 'Selected Comment', type: 'textarea' },
          { header: 'ProgressRejectedAt', label: 'Rejected At', type: 'datetime' },
          { header: 'ProgressRejectedBy', label: 'Rejected By', type: 'text' },
          { header: 'ProgressRejectedComment', label: 'Rejected Comment', type: 'textarea' },
          { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
          { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
          { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
          { header: 'ProgressClosedAt', label: 'Closed At', type: 'datetime' },
          { header: 'ProgressClosedBy', label: 'Closed By', type: 'text' },
          { header: 'ProgressClosedComment', label: 'Closed Comment', type: 'textarea' },
          { header: 'Status', label: 'Status', type: 'status' },
          { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: JSON.stringify([
          {
            name: 'Received', default: true, icon: 'mark_email_read', color: 'warning',
            permission: 'any,verify,reject,cancel,create', actions: false,
            item: {
              layout: 'caption,label,caption', labels: ['{$supplier.Name}'],
              captions: ['{displaySourceCode} | {displayQuotationDate}', '{displayFulfillmentSummary}'],
              metaLabel: '{displayExpiryLabel}', metaCaption: '{displayQuotedTotal}', metaColor: 'warning', highlight: 'warning'
            }
          },
          {
            name: 'Verified', icon: 'verified', color: 'positive', actions: false,
            item: {
              layout: 'caption,label,caption', labels: ['{$supplier.Name}'],
              captions: ['{displaySourceCode} | {displayQuotationDate}', '{displayFulfillmentSummary}'],
              metaLabel: '{displayExpiryLabel}', metaCaption: '{displayQuotedTotal}', metaColor: 'positive', highlight: 'positive'
            }
          },
          {
            name: 'Selected', icon: 'how_to_reg', color: 'primary', actions: false,
            item: {
              layout: 'caption,label,caption', labels: ['{$supplier.Name}'],
              captions: ['{displaySourceCode} | {displayQuotationDate}', '{displayFulfillmentSummary}'],
              metaLabel: '{displayExpiryLabel}', metaCaption: '{displayQuotedTotal}', metaColor: 'primary', highlight: 'primary'
            }
          },
          {
            name: 'POGenerated', label: 'PO Generated', icon: 'receipt_long', color: 'teal', actions: false,
            item: {
              layout: 'caption,label,caption', labels: ['{$supplier.Name}'],
              captions: ['{displaySourceCode} | {displayQuotationDate}', '{displayFulfillmentSummary}'],
              metaLabel: '{displayExpiryLabel}', metaCaption: '{displayQuotedTotal}', metaColor: 'teal', highlight: 'teal'
            }
          },
          {
            name: 'ExpiringSoon', label: 'Expiring in 7 Days', color: 'warning', actions: false,
            item: {
              layout: 'caption,label,caption', labels: ['{$supplier.Name}'],
              captions: ['{displaySourceCode} | {displayQuotationDate}', '{displayProgressLabel}'],
              metaLabel: '{displayExpiryLabel}', metaCaption: '{displayQuotedTotal}'
            }
          },
          {
            name: 'ExpiredWithoutDecision', label: 'Expired Without Decision', color: 'negative', actions: false,
            item: {
              layout: 'caption,label', labels: ['{$supplier.Name}'], captions: ['{displaySourceCode} | {displayQuotationDate}'],
              metaLabel: '{displayExpiryLabel}', metaCaption: '{displayQuotedTotal}'
            }
          },
          {
            name: 'Done', color: 'grey-7', actions: false,
            item: {
              layout: 'caption,label,caption', labels: ['{$supplier.Name}'],
              captions: ['{displaySourceCode} | {displayQuotationDate}', '{displaySettledBy} | {displaySettledDate}'],
              metaLayout: 'label,caption', metaLabel: '{displayProgressLabel}', metaCaption: '{displaySettledComment}',
              metaColor: { column: 'Progress', default: 'grey-7', map: { REJECTED: 'negative', CANCELLED: 'negative', CLOSED: 'grey-7' } }
            }
          },
          {
            name: 'AllFulfilledQuotes', label: 'All Fulfilled Quotes', color: 'positive',
            permission: { RFQs: 'read' }, actions: false,
            item: {
              layout: 'caption,label,caption,caption', labels: ['{$supplier.Name}'],
              captions: ['{displaySourceCode} | {displayQuotationDate}', '{displayProgressLabel}', '{displayFulfillmentSummary}'],
              metaCaption: '{displayQuotedTotal}'
            }
          },
          {
            name: 'RunningItems', label: 'Running Items', permission: { RFQs: 'read' },
            target: false, props: { clickable: false }, actions: false,
            item: {
              layout: 'label,caption,caption', labels: ['{displayItemName}'], captions: ['{displayRequestedQty}', '{displayQuoteCount}'],
              metaLayout: 'label,caption', metaLabel: '{displayBestPrice}', metaCaption: '{displayBestQuoter}'
            }
          },
          {
            name: 'UnquotedItems', label: 'Unquoted Items', permission: { RFQs: 'read' },
            target: false, props: { clickable: false }, actions: false,
            item: {
              layout: 'caption,label', captions: ['{RFQCode}'], labels: ['{displayItemName}'],
              metaChip: '{displayRequestedQty}', chipOutline: true
            }
          },
          {
            name: 'ShortQuantityItems', label: 'Short Quantity Items', permission: { RFQs: 'read' },
            target: false, props: { clickable: false }, actions: false,
            item: {
              layout: 'caption,label,caption', captions: ['{RFQCode}', '{displayQuoteCount}'], labels: ['{displayItemName}'],
              metaChip: '{displayShortQtyRatio}', chipOutline: true
            }
          }
        ]),
        Relations: JSON.stringify({
          ProcurementCode: CONFIG.OPERATION_SHEETS.PROCUREMENTS,
          RFQCode: CONFIG.OPERATION_SHEETS.RFQS,
          RFQSupplierCode: CONFIG.OPERATION_SHEETS.RFQ_SUPPLIERS,
          SupplierCode: CONFIG.MASTER_SHEETS.SUPPLIERS,
          Currency: CONFIG.MASTER_SHEETS.CURRENCIES
        }),
        Options: JSON.stringify({
          Progress: ['RECEIVED', 'VERIFIED', 'SELECTED', 'PO_GENERATED', 'CLOSED', 'REJECTED', 'CANCELLED'],
          PartialQuoting: ['Yes', 'No'],
          ItemFulfillment: ['Yes', 'No'],
          QuantityFulfillment: ['Yes', 'No'],
          DeliveryFulfillment: ['Yes', 'No', 'Partial'],
          QualityFulfillment: ['Yes', 'No', 'Partial'],
          ExtraChargeType: ['freight', 'commission', 'handling', 'other']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.SUPPLIER_QUOTATION_ITEMS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.SUPPLIER_QUOTATIONS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.SUPPLIER_QUOTATION_ITEMS,
        CodePrefix: 'SQI',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'SupplierQuotationCode,SKU,UOM',
        UniqueHeaders: '',
        UniqueCompositeHeaders: 'SupplierQuotationCode+RFQItemCode',
        DefaultValues: '{"Status":"Active","Quantity":0,"Rate":0,"MOQ":0,"Avoided":"","TaxCode":""}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([
          { header: 'SupplierQuotationCode', label: 'Supplier Quotation Code', type: 'text' },
          { header: 'RFQItemCode', label: 'RFQ Item Code', type: 'text' },
          { header: 'SKU', label: 'SKU', type: 'text' },
          { header: 'SupplierItemCode', label: 'Supplier Item Code', type: 'text' },
          { header: 'TaxCode', label: 'Tax Code', type: 'text' },
          { header: 'UOM', label: 'UOM', type: 'text' },
          { header: 'Description', label: 'Description', type: 'textarea' },
          { header: 'Quantity', label: 'Quantity', type: 'number' },
          { header: 'Rate', label: 'Rate', type: 'currency' },
          { header: 'MOQ', label: 'MOQ', type: 'number' },
          { header: 'QualityFulfillment', label: 'Quality Fulfillment', type: 'select' },
          { header: 'DeliveryFulfillment', label: 'Delivery Fulfillment', type: 'select' },
          { header: 'Avoided', label: 'Avoided', type: 'select' },
          { header: 'Remarks', label: 'Remarks', type: 'textarea' },
          { header: 'Status', label: 'Status', type: 'status' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
          RFQItemCode: CONFIG.OPERATION_SHEETS.RFQ_ITEMS,
          SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' },
          TaxCode: CONFIG.MASTER_SHEETS.TAXES
        }),
        Options: JSON.stringify({
          QualityFulfillment: ['LOW', 'SAME', 'HIGH'],
          DeliveryFulfillment: ['Yes', 'No'],
          Avoided: ['Yes']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.PURCHASE_ORDERS,
        Scope: 'operation',
        ParentResource: '',
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.PURCHASE_ORDERS,
        CodePrefix: 'PO',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'SupplierCode,ProcurementCodes,PODate,ShipToWarehouseCode,Currency',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: JSON.stringify({
            Status: 'Active', Progress: 'CREATED', Currency: 'AED', SubtotalAmount: 0, DiscountAmount: 0, TaxAmount: 0,
            RecoverableTaxAmount: 0, ExtraCharges: 0, TotalAmount: 0,
            ExtraChargesBreakup: '{"freight":0,"commission":0,"handling":0,"other":0}', Requirements: '{}'
        }),
        AccessRegionSource: '{"subject":[{"column":"ShipToWarehouseCode","resource":"Warehouses","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {
              action: 'Approve', label: 'Approve', icon: 'verified', color: 'positive', subtitle: '{$supplier.Name} • {Code}',
              kind: 'mutate', confirm: false,
              column: 'Progress', columnValue: 'APPROVED', columnValueOptions: [],
              fields: [{ name: 'InternalNote', label: 'Internal Note', type: 'textarea', required: false }],
              visibleWhen: { column: 'Progress', op: 'eq', value: 'CREATED' }
            },
            {
              action: 'Send', label: 'Send to Supplier', icon: 'send', color: 'primary', subtitle: '{$supplier.Name} • {Code}',
              kind: 'mutate', confirm: true,
              column: 'Progress', columnValue: 'SENT', columnValueOptions: [], fields: [],
              visibleWhen: { column: 'Progress', op: 'eq', value: 'APPROVED' }
            },
            {
              action: 'Acknowledge', label: 'Mark Acknowledged', icon: 'done', color: 'info', subtitle: '{$supplier.Name} • {Code}',
              kind: 'mutate', confirm: true,
              column: 'Progress', columnValue: 'ACKNOWLEDGED', columnValueOptions: [], fields: [],
              visibleWhen: { column: 'Progress', op: 'eq', value: 'SENT' }
            },
            {
              action: 'SupplierConfirm', label: 'Supplier Confirmed', icon: 'thumb_up', color: 'teal',
              subtitle: '{$supplier.Name} • {Code}', kind: 'mutate', confirm: false,
              column: 'Progress', columnValue: 'SUPPLIER_CONFIRMED', columnValueOptions: [],
              fields: [{ name: 'Comment', label: 'Supplier Confirmation Note', type: 'textarea', required: false }],
              visibleWhen: { column: 'Progress', op: 'eq', value: 'ACKNOWLEDGED' }
            },
            {
              action: 'Close', label: 'Close Order', icon: 'lock', color: 'grey-7', subtitle: '{$supplier.Name} • {Code}',
              kind: 'mutate', confirm: false,
              column: 'Progress', columnValue: 'CLOSED', columnValueOptions: [],
              fields: [{ name: 'Comment', label: 'Closing Remarks', type: 'textarea', required: false }],
              visibleWhen: { column: 'Progress', op: 'in', value: ['SUPPLIER_CONFIRMED', 'RECEIVED'] }
            },
            {
              action: 'Cancel', label: 'Cancel Order', icon: 'cancel', color: 'negative', subtitle: '{$supplier.Name} • {Code}',
              kind: 'mutate', confirm: false,
              column: 'Progress', columnValue: 'CANCELLED', columnValueOptions: [],
              fields: [
                { name: 'Comment', label: 'Cancellation Reason', type: 'textarea', required: true },
                { name: 'InternalNote', label: 'Internal Note', type: 'textarea', required: false }
              ],
              visibleWhen: { column: 'Progress', op: 'in', value: ['CREATED', 'APPROVED', 'SENT', 'ACKNOWLEDGED'] }
            }
        ]),
        Menu: JSON.stringify([
            {"group":["Purchase"],"order":6,"label":"Purchase Orders","icon":"receipt_long","route":"/operation/purchase-orders","pageTitle":"Purchase Orders","pageDescription":"Manage purchase orders","show":true,"menuAccess":{"require":"canWrite"}}
        ]),
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text' },
            { header: 'SupplierCode', label: 'Supplier Code', type: 'text' },
            { header: 'ProcurementCodes', label: 'Procurement Codes', type: 'text' },
            { header: 'SupplierQuotationCodes', label: 'Supplier Quotation Codes', type: 'text' },
            { header: 'PODate', label: 'PO Date', type: 'date' },
            { header: 'ExpectedDeliveryDate', label: 'Expected Delivery Date', type: 'date' },
            { header: 'ShipToWarehouseCode', label: 'Ship To Warehouse Code', type: 'text' },
            { header: 'Username', label: 'User Name', type: 'text' },
            { header: 'Currency', label: 'Currency', type: 'select' },
            { header: 'SubtotalAmount', label: 'Subtotal Amount', type: 'currency' },
            { header: 'DiscountAmount', label: 'Discount Amount', type: 'currency' },
            { header: 'TaxAmount', label: 'Tax Amount', type: 'currency' },
            { header: 'RecoverableTaxAmount', label: 'Recoverable Tax Amount', type: 'currency' },
            { header: 'ExtraCharges', label: 'Extra Charges', type: 'currency' },
            { header: 'ExtraChargesBreakup', label: 'Extra Charges Breakup', type: 'textarea' },
            { header: 'TotalAmount', label: 'Total Amount', type: 'currency' },
            { header: 'Requirements', label: 'Requirements', type: 'textarea' },
            { header: 'Remarks', label: 'Remarks', type: 'textarea' },
            { header: 'InternalNotes', label: 'Internal Notes', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressApprovedAt', label: 'Approved At', type: 'datetime' },
            { header: 'ProgressApprovedBy', label: 'Approved By', type: 'text' },
            { header: 'ProgressSentAt', label: 'Sent At', type: 'datetime' },
            { header: 'ProgressSentBy', label: 'Sent By', type: 'text' },
            { header: 'ProgressAcknowledgedAt', label: 'Acknowledged At', type: 'datetime' },
            { header: 'ProgressAcknowledgedBy', label: 'Acknowledged By', type: 'text' },
            { header: 'ProgressSupplierConfirmedAt', label: 'Supplier Confirmed At', type: 'datetime' },
            { header: 'ProgressSupplierConfirmedBy', label: 'Supplier Confirmed By', type: 'text' },
            { header: 'ProgressSupplierConfirmedComment', label: 'Supplier Confirmation Note', type: 'textarea' },
            { header: 'ProgressReceivedAt', label: 'Received At', type: 'datetime' },
            { header: 'ProgressReceivedBy', label: 'Received By', type: 'text' },
            { header: 'ProgressClosedAt', label: 'Closed At', type: 'datetime' },
            { header: 'ProgressClosedBy', label: 'Closed By', type: 'text' },
            { header: 'ProgressClosedComment', label: 'Closing Remarks', type: 'textarea' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: JSON.stringify([
            {
              name: 'OpenOrders', label: 'Open Orders', default: true, icon: 'receipt_long', actions: false,
              item: {
                layout: 'caption,label', labels: ['{$supplier.Name}'], captions: ['{Code} | {displayPODate}'],
                metaLabel: '{displayProgressLabel}', metaCaption: '{displayOrderTotal}', metaColor: 'displayProgressColor'
              }
            },
            {
              name: 'PendingApproval', label: 'Pending Approval', icon: 'pending_actions', color: 'warning',
              permission: 'any,approve,cancel', actions: false,
              item: {
                layout: 'caption,label', labels: ['{$supplier.Name}'], captions: ['{Code} | {displayPODate}'],
                metaChip: '{displayOrderTotal}', chipColor: 'warning', chipOutline: true
              }
            },
            {
              name: 'ReadyToSend', label: 'Ready to Send', icon: 'send', color: 'positive',
              permission: 'any,send,cancel', actions: false,
              item: {
                layout: 'caption,label', labels: ['{$supplier.Name}'], captions: ['{Code} | {displayPODate}'],
                metaChip: '{displayOrderTotal}', chipColor: 'positive', chipOutline: true
              }
            },
            {
              name: 'AwaitingItems', label: 'Awaiting Items', icon: 'inventory_2', color: 'orange', actions: false,
              item: {
                layout: 'caption,label', labels: ['{$supplier.Name}'], captions: ['{Code} | {displayPODate}'],
                metaLabel: '{displayProgressLabel}', metaCaption: '{displayOrderTotal}', metaColor: 'displayProgressColor'
              }
            },
            {
              name: 'DueIn7Days', label: 'Due in 7 days', icon: 'schedule', color: 'warning', actions: false,
              item: {
                layout: 'caption,label,caption',
                labels: ['{$supplier.Name}'],
                captions: ['{Code} | {displayPODate}', '{displayProgressLabel}'],
                metaLabel: '{displayDueLabel}',
                metaCaption: '{displayOrderTotal}',
                metaColor: 'displayDueColor'
              }
            },
            {
              name: 'Done', color: 'grey-7', actions: false,
              item: {
                layout: 'caption,label,caption', labels: ['{$supplier.Name}'],
                captions: ['{Code} | {displayPODate}', '{displaySettledBy} | {displaySettledDate}'],
                metaLayout: 'label,caption', metaLabel: '{displayProgressLabel}', metaCaption: '{displaySettledComment}',
                metaColor: { column: 'Progress', default: 'grey-7', map: { CLOSED: 'positive', CANCELLED: 'negative' } }
              }
            },
            {
              name: 'UnorderedItems', label: 'Unordered Items', color: 'negative',
              permission: { SupplierQuotations: 'read' },
              target: false, props: { clickable: false }, actions: false,
              item: {
                layout: 'caption,label,caption', captions: ['{SupplierQuotationCode}', '{$supplier.Name}'],
                labels: ['{displayItemName}'], metaChip: '{displayQuotedQty}', chipColor: 'negative', chipOutline: true
              }
            },
            {
              name: 'QtyDiscrepancy', label: 'Qty Discrepancy', color: 'orange',
              permission: { SupplierQuotations: 'read' },
              target: false, props: { clickable: false }, actions: false,
              item: {
                layout: 'caption,label,caption', captions: ['{PurchaseOrderCode}', '{$supplier.Name}'],
                labels: ['{displayItemName}'], metaChip: '{displayQtyRatio}', chipColor: 'orange', chipOutline: true
              }
            }
        ]),
        Relations: JSON.stringify({
            SupplierCode: CONFIG.MASTER_SHEETS.SUPPLIERS,
            ShipToWarehouseCode: CONFIG.MASTER_SHEETS.WAREHOUSES,
            Currency: CONFIG.MASTER_SHEETS.CURRENCIES
        }),
        Settings: JSON.stringify([{
            name: 'PORequirements', type: 'textarea', detail: 'Available purchase order requirement names from the shared procurement catalogue.',
            value: JSON.stringify([
                'Price', 'Packaging', 'Payment terms', 'Credit period', 'Shipping terms', 'Lead time',
                'Quotation validity', 'Number of shipments', 'Charges', 'Refundable tax amount',
                'Item availability', 'Partial order acceptance', 'Quality'
            ])
        }]),
        Options: JSON.stringify({
            Progress: ['CREATED', 'APPROVED', 'SENT', 'ACKNOWLEDGED', 'SUPPLIER_CONFIRMED', 'RECEIVED', 'CLOSED', 'CANCELLED'],
            ExtraChargeType: ['freight', 'commission', 'handling', 'other']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.PURCHASE_ORDER_ITEMS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.PURCHASE_ORDERS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.PURCHASE_ORDER_ITEMS,
        CodePrefix: 'POI',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'PurchaseOrderCode,SKU,Quantity',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Quantity":0,"Rate":0}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text' },
            { header: 'PurchaseOrderCode', label: 'Purchase Order Code', type: 'text' },
            { header: 'SupplierQuotationItemCodes', label: 'Supplier Quotation Item Codes', type: 'text' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'UOM', label: 'Unit of Measure', type: 'text' },
            { header: 'SupplierItemCode', label: 'Supplier Item Code', type: 'text' },
            { header: 'Description', label: 'Description', type: 'textarea' },
            { header: 'Quantity', label: 'Quantity', type: 'number' },
            { header: 'Rate', label: 'Rate', type: 'currency' },
            { header: 'TaxCode', label: 'Tax Code', type: 'text' },
            { header: 'Remarks', label: 'Remarks', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' },
            UOM: CONFIG.MASTER_SHEETS.UOMS,
            TaxCode: CONFIG.MASTER_SHEETS.TAXES
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.PO_RECEIVINGS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.PURCHASE_ORDERS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.PO_RECEIVINGS,
        CodePrefix: 'POR',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'ProcurementCodes,PurchaseOrderCode,SupplierCode,WarehouseCode,Date,Username',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Progress":"DRAFT"}',
        AccessRegionSource: JSON.stringify({
            subject: [
              { column: 'WarehouseCode', resource: 'Warehouses', empty: 'next', fail: 'PurchaseOrderCode' },
              { column: 'PurchaseOrderCode', resource: 'PurchaseOrders', empty: 'next', fail: 'user' },
              { user: true }
            ]
        }),
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {
              action: 'Confirm', label: 'Confirm', icon: 'task_alt', color: 'positive',
              subtitle: '{$supplier.Name} • {Code}', kind: 'mutate', confirm: false,
              column: 'Progress', columnValue: 'CONFIRMED', columnValueOptions: [],
              fields: [{ name: 'Comment', label: 'Confirmation Comment', type: 'textarea', required: false }],
              visibleWhen: { column: 'Progress', op: 'eq', value: 'DRAFT' }
            },
            {
              action: 'SettleItems', label: 'Settle Items', icon: 'fact_check', color: 'primary',
              subtitle: '{$supplier.Name} • {Code}', kind: 'navigate', confirm: false,
              navigate: { target: 'action', pageSlug: 'settle-items' },
              visibleWhen: { column: 'Progress', op: 'in', value: ['CONFIRMED', 'IN_PROGRESS'] }
            },
            {
              action: 'Cancel', label: 'Cancel', icon: 'cancel', color: 'negative',
              subtitle: '{$supplier.Name} • {Code}', kind: 'mutate', confirm: false,
              column: 'Progress', columnValue: 'CANCELLED', columnValueOptions: [],
              fields: [{ name: 'Comment', label: 'Cancellation Reason', type: 'textarea', required: true }],
              visibleWhen: { column: 'Progress', op: 'in', value: ['DRAFT', 'CONFIRMED'] }
            }
        ]),
        Menu: JSON.stringify([
            {"group":["Purchase"],"order":7,"label":"PO Receiving","icon":"inventory_2","route":"/operation/po-receivings","pageTitle":"PO Receiving","pageDescription":"Inspect received purchase order quantities before GRN finalization","show":true,"menuAccess":{"require":"canWrite"}},
            {
              group: ['Purchase'], order: 7.5, label: 'Settle Received Items', icon: 'fact_check',
              route: '/operation/po-receivings/settle-items', pageTitle: 'Settle Received Items',
              pageDescription: 'Mark accepted items as GRN generated or stocked, and settle rejected items',
              show: true, menuAccess: { require: 'canSettleItems' }
            }
        ]),
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text' },
            { header: 'ProcurementCodes', label: 'Procurement Codes', type: 'text' },
            { header: 'PurchaseOrderCode', label: 'Purchase Order Code', type: 'text' },
            { header: 'SupplierCode', label: 'Supplier Code', type: 'text' },
            { header: 'WarehouseCode', label: 'Warehouse Code', type: 'text' },
            { header: 'Date', label: 'Date', type: 'date' },
            { header: 'SupplierReference', label: 'Supplier Reference', type: 'text' },
            { header: 'Username', label: 'User Name', type: 'text' },
            { header: 'Remarks', label: 'Remarks', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressConfirmedAt', label: 'Confirmed At', type: 'datetime' },
            { header: 'ProgressConfirmedBy', label: 'Confirmed By', type: 'text' },
            { header: 'ProgressConfirmedComment', label: 'Confirmed Comment', type: 'textarea' },
            { header: 'ProgressCompletedAt', label: 'Completed At', type: 'datetime' },
            { header: 'ProgressCompletedBy', label: 'Completed By', type: 'text' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: JSON.stringify([
            {
              name: 'OpenReceivings', label: 'Open Receivings', default: true, icon: 'inventory_2', actions: false,
              item: {
                layout: 'caption,label', labels: ['{$supplier.Name}'], captions: ['{Code} | {PurchaseOrderCode} | {displayDate}'],
                metaLabel: '{displayProgressLabel}', metaCaption: '{displaySettledRatio}', metaColor: 'displayProgressColor'
              }
            },
            {
              name: 'Drafts', icon: 'edit_note', actions: false,
              item: {
                layout: 'caption,label', labels: ['{$supplier.Name}'], captions: ['{Code} | {PurchaseOrderCode} | {displayDate}'],
                metaChip: '{displayItemCount}', chipColor: 'blue-grey', chipOutline: true
              }
            },
            {
              name: 'PendingSettlement', label: 'Pending Settlement', icon: 'fact_check', color: 'primary',
              permission: 'settleItems', target: 'SettleItems', actions: false,
              item: {
                layout: 'caption,label', labels: ['{$supplier.Name}'], captions: ['{Code} | {PurchaseOrderCode} | {displayDate}'],
                metaLabel: '{displayProgressLabel}', metaCaption: '{displaySettledRatio}', metaColor: 'displayProgressColor'
              }
            },
            {
              name: 'Done', color: 'grey-7', actions: false,
              item: {
                layout: 'caption,label,caption', labels: ['{$supplier.Name}'],
                captions: ['{Code} | {PurchaseOrderCode} | {displayDate}', '{displaySettledBy} | {displaySettledDate}'],
                metaLayout: 'label,caption', metaLabel: '{displayProgressLabel}', metaCaption: '{displaySettledComment}',
                metaColor: { column: 'Progress', default: 'grey-7', map: { COMPLETED: 'positive', CANCELLED: 'negative' } }
              }
            },
            {
              name: 'PendingPOItems', label: 'Pending PO Items', permission: { PurchaseOrders: 'read' },
              target: false, props: { clickable: false }, actions: false,
              item: {
                layout: 'caption,label,caption', labels: ['{displayItemName}'],
                captions: ['{PurchaseOrderCode} | {$supplier.Name}', '{displayBalance}'],
                metaLabel: '{displayRemainingQty}', metaCaption: '{displayReceiptState}', metaColor: 'displayReceiptStateColor'
              }
            },
            {
              name: 'AwaitingGRN', label: 'Awaiting GRN', target: false, props: { clickable: false }, actions: false,
              item: {
                layout: 'caption,label,caption', labels: ['{displayItemName}'],
                captions: ['{POReceivingCode} | {PurchaseOrderCode}', '{$supplier.Name}'],
                metaChip: '{displayQuantity}', chipColor: 'primary', chipOutline: true
              }
            },
            {
              name: 'AwaitingStock', label: 'Awaiting Stock', target: false, props: { clickable: false }, actions: false,
              item: {
                layout: 'caption,label,caption', labels: ['{displayItemName}'],
                captions: ['{POReceivingCode} | {PurchaseOrderCode}', '{$warehouse.Name}'],
                metaChip: '{displayQuantity}', chipColor: 'primary', chipOutline: true
              }
            },
            {
              name: 'PendingReturns', label: 'Pending Returns', target: false, props: { clickable: false }, actions: false,
              item: {
                layout: 'caption,label,caption', labels: ['{displayItemName}'],
                captions: ['{POReceivingCode} | {PurchaseOrderCode} | {$supplier.Name}', '{Comment}'],
                metaLabel: '{displayQuantity}', metaCaption: '{displayResolutionLabel}', metaColor: 'displayResolutionColor'
              }
            }
        ]),
        Relations: JSON.stringify({
            PurchaseOrderCode: CONFIG.OPERATION_SHEETS.PURCHASE_ORDERS,
            SupplierCode: CONFIG.MASTER_SHEETS.SUPPLIERS,
            WarehouseCode: CONFIG.MASTER_SHEETS.WAREHOUSES
        }),
        Options: JSON.stringify({
            Progress: ['DRAFT', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.PO_RECEIVING_ITEMS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.PO_RECEIVINGS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.PO_RECEIVING_ITEMS,
        CodePrefix: 'PORI',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'POReceivingCode,PurchaseOrderItemCode,SKU,Quantity,Type,Resolution',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Quantity":0,"Progress":"PENDING"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {
              action: 'MarkGRNGenerated', label: 'Mark GRN Generated', icon: 'receipt_long', color: 'primary',
              kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'IN_PROGRESS',
              fields: [{ name: 'Comment', label: 'Comment', type: 'textarea', required: false }],
              visibleWhen: [
                { column: 'Type', op: 'eq', value: 'Accepted' },
                { column: 'Resolution', op: 'eq', value: 'STOCK' },
                { column: 'Progress', op: 'eq', value: 'PENDING' }
              ]
            },
            {
              action: 'MarkStocked', label: 'Mark Stocked', icon: 'inventory', color: 'positive',
              kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'COMPLETED',
              fields: [{ name: 'Comment', label: 'Comment', type: 'textarea', required: false }],
              visibleWhen: [
                { column: 'Type', op: 'eq', value: 'Accepted' },
                { column: 'Resolution', op: 'eq', value: 'STOCK' },
                { column: 'Progress', op: 'in', value: ['PENDING', 'IN_PROGRESS'] }
              ]
            },
            {
              action: 'MarkReturned', label: 'Mark Returned', icon: 'assignment_return', color: 'orange',
              kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'COMPLETED',
              fields: [{ name: 'Comment', label: 'Comment', type: 'textarea', required: false }],
              visibleWhen: [
                { column: 'Type', op: 'eq', value: 'Rejected' },
                { column: 'Resolution', op: 'eq', value: 'RETURN' },
                { column: 'Progress', op: 'eq', value: 'PENDING' }
              ]
            },
            {
              action: 'MarkDisposed', label: 'Mark Disposed', icon: 'delete_forever', color: 'negative',
              kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'COMPLETED',
              fields: [{ name: 'Comment', label: 'Comment', type: 'textarea', required: false }],
              visibleWhen: [
                { column: 'Type', op: 'eq', value: 'Rejected' },
                { column: 'Resolution', op: 'eq', value: 'DISPOSE' },
                { column: 'Progress', op: 'eq', value: 'PENDING' }
              ]
            }
        ]),
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text' },
            { header: 'POReceivingCode', label: 'PO Receiving Code', type: 'text' },
            { header: 'PurchaseOrderItemCode', label: 'Purchase Order Item Code', type: 'text' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'UOM', label: 'UOM', type: 'text' },
            { header: 'Quantity', label: 'Quantity', type: 'number' },
            { header: 'Type', label: 'Type', type: 'text' },
            { header: 'Resolution', label: 'Resolution', type: 'text' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'Comment', label: 'Comment', type: 'textarea' },
            { header: 'ProgressInProgressAt', label: 'In Progress At', type: 'datetime' },
            { header: 'ProgressInProgressBy', label: 'In Progress By', type: 'text' },
            { header: 'ProgressInProgressComment', label: 'In Progress Comment', type: 'textarea' },
            { header: 'ProgressCompletedAt', label: 'Completed At', type: 'datetime' },
            { header: 'ProgressCompletedBy', label: 'Completed By', type: 'text' },
            { header: 'ProgressCompletedComment', label: 'Completed Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            PurchaseOrderItemCode: CONFIG.OPERATION_SHEETS.PURCHASE_ORDER_ITEMS,
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' },
            UOM: CONFIG.MASTER_SHEETS.UOMS
        }),
        Options: JSON.stringify({
            Type: ['Accepted', 'Rejected'],
            Resolution: ['STOCK', 'RETURN', 'DISPOSE', 'NONE'],
            Progress: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.GOODS_RECEIPTS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.PO_RECEIVINGS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.GOODS_RECEIPTS,
        CodePrefix: 'GRN',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'ProcurementCode,PurchaseOrderCode,POReceivingCode,Date,Status',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active"}',
        AccessRegionSource: '{"subject":[{"column":"PurchaseOrderCode","resource":"PurchaseOrders","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {"action":"Invalidate","label":"Invalidate","icon":"block","color":"negative","kind":"mutate","confirm":true,"column":"Status","columnValue":"Inactive","columnValueOptions":[],"fields":[],"visibleWhen":{"column":"Status","op":"eq","value":"Active"}}
        ]),
        Menu: JSON.stringify([
            {"group":["Purchase"],"order":8,"label":"Goods Receipts","icon":"fact_check","route":"/operation/goods-receipts","pageTitle":"Goods Receipts","pageDescription":"View finalized GRNs generated from PO Receiving","show":true}
        ]),
        UIFields: JSON.stringify([
            { header: 'ProcurementCode', label: 'Procurement Code', type: 'text' },
            { header: 'PurchaseOrderCode', label: 'Purchase Order Code', type: 'text' },
            { header: 'POReceivingCode', label: 'PO Receiving Code', type: 'text' },
            { header: 'Date', label: 'Date', type: 'date' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: JSON.stringify([
            {"name":"Active","label":"Valid Receipts","icon":"fact_check","color":"positive","item":{"layout":"label,caption","labels":["{displayReceiptLabel}"],"captions":["{displayReceiptCaption}"],"metaChip":"{displayReceiptAge}","chipColor":{"column":"displayReceiptAgeColor","default":"grey-6","map":{"positive":"positive","info":"info","warning":"warning","grey-7":"grey-7","grey-6":"grey-6"}},"chipOutline":true,"highlight":{"column":"displayReceiptStatusColor","default":"grey-6","map":{"positive":"positive","negative":"negative","grey-6":"grey-6"}}}},
            {"name":"Invalidated","icon":"block","color":"negative","permission":"invalidate","item":{"layout":"label,caption","labels":["{displayReceiptLabel}"],"captions":["{displayReceiptCaption}"],"metaChip":"{displayReceiptAge}","chipColor":{"column":"displayReceiptAgeColor","default":"grey-6","map":{"positive":"positive","info":"info","warning":"warning","grey-7":"grey-7","grey-6":"grey-6"}},"chipOutline":true,"highlight":{"column":"displayReceiptStatusColor","default":"grey-6","map":{"positive":"positive","negative":"negative","grey-6":"grey-6"}}}}
        ])
    },
    {
        Name: CONFIG.OPERATION_SHEETS.GOODS_RECEIPT_ITEMS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.GOODS_RECEIPTS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.GOODS_RECEIPT_ITEMS,
        CodePrefix: 'GRNI',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'GoodsReceiptCode,POReceivingItemCode,SKU,Qty,Status',
        UniqueHeaders: '',
        UniqueCompositeHeaders: 'GoodsReceiptCode+POReceivingItemCode',
        DefaultValues: '{"Status":"Active"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([
            { header: 'GoodsReceiptCode', label: 'Goods Receipt Code', type: 'text' },
            { header: 'POReceivingItemCode', label: 'PO Receiving Item Code', type: 'text' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'Qty', label: 'Qty', type: 'number' },
            { header: 'Status', label: 'Status', type: 'status' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' }
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.PURCHASES,
        Scope: 'operation',
        ParentResource: '',
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.PURCHASES,
        CodePrefix: 'PUR',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Date,Currency,Username',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: JSON.stringify({
            Status: 'Active', Progress: 'DRAFT',
            Currency: 'AED', TaxInclusive: 'FALSE', SubtotalAmount: 0, DiscountAmount: 0, TotalTaxableAmount: 0,
            TaxAmount: 0, TaxDetails: '[]', ExtraCharges: 0,
            ExtraChargesBreakup: '{"freight":0,"commission":0,"handling":0,"other":0}',
            RoundOffAmount: 0
        }),
        AccessRegionSource: JSON.stringify({
            subject: [
              { column: 'WarehouseCode', resource: CONFIG.MASTER_SHEETS.WAREHOUSES, empty: 'next', fail: 'SupplierCode' },
              { column: 'SupplierCode', resource: CONFIG.MASTER_SHEETS.SUPPLIERS, empty: 'next', fail: 'user' },
              { user: true }
            ]
        }),
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            { action: 'Confirm', label: 'Confirm', icon: 'task_alt', color: 'positive', subtitle: '{Code}', kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'CONFIRMED', fields: [{ name: 'Comment', label: 'Confirmation Comment', type: 'textarea', required: false }], visibleWhen: { column: 'Progress', op: 'eq', value: 'DRAFT' } },
            { action: 'PostStock', label: 'Post Stock', icon: 'inventory', color: 'primary', subtitle: '{Code}', kind: 'navigate', confirm: false, navigate: { target: 'action', pageSlug: 'post-stock' }, visibleWhen: { column: 'Progress', op: 'eq', value: 'CONFIRMED' } },
            { action: 'RecordPayment', label: 'Manage Payments', icon: 'payments', color: 'primary', subtitle: '{Code}', kind: 'navigate', confirm: false, navigate: { target: 'action', pageSlug: 'record-payment' }, visibleWhen: { column: 'Progress', op: 'in', value: ['CONFIRMED', 'COMPLETED'] } },
            { action: 'Cancel', label: 'Cancel', icon: 'cancel', color: 'negative', subtitle: '{Code}', kind: 'mutate', confirm: false, column: 'Progress', columnValue: 'CANCELLED', fields: [{ name: 'Comment', label: 'Cancellation Reason', type: 'textarea', required: true }], visibleWhen: { column: 'Progress', op: 'eq', value: 'DRAFT' } },
            { action: 'ForceCancel', label: 'Force Cancel', icon: 'block', color: 'negative', subtitle: '{Code}', kind: 'navigate', confirm: false, navigate: { target: 'action', pageSlug: 'force-cancel' }, visibleWhen: { column: 'Progress', op: 'in', value: ['CONFIRMED', 'COMPLETED'] } }
        ]),
        Menu: JSON.stringify([
            { group: ['Purchase'], order: 12, label: 'Purchases', icon: 'shopping_bag', route: '/operation/purchases', pageTitle: 'Purchases', show: true },
            { group: ['Purchase'], order: 13, label: 'Post Purchase Stock', icon: 'inventory', route: '/operation/purchases/post-stock', pageTitle: 'Post Purchase Stock', show: true, menuAccess: { require: 'canPostStock' } },
            { group: ['Purchase'], order: 14, label: 'Record Purchase Payment', icon: 'payments', route: '/operation/purchases/record-payment', pageTitle: 'Record Purchase Payment', show: true, menuAccess: { require: 'canRecordPayment' } }
        ]),
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text' },
            { header: 'Date', label: 'Date', type: 'date' },
            { header: 'SupplierCode', label: 'Supplier Code', type: 'text' },
            { header: 'SupplierName', label: 'Supplier Name', type: 'text' },
            { header: 'WarehouseCode', label: 'Warehouse Code', type: 'text' },
            { header: 'SupplierInvoiceNo', label: 'Supplier Invoice No.', type: 'text' },
            { header: 'Currency', label: 'Currency', type: 'text' },
            { header: 'TaxInclusive', label: 'Tax Inclusive', type: 'dropdown', options: ['TRUE', 'FALSE'] },
            { header: 'Username', label: 'User Name', type: 'text' },
            { header: 'SubtotalAmount', label: 'Subtotal Amount', type: 'currency' },
            { header: 'DiscountAmount', label: 'Discount Amount', type: 'currency' },
            { header: 'TotalTaxableAmount', label: 'Total Taxable Amount', type: 'currency' },
            { header: 'TaxAmount', label: 'Tax Amount', type: 'currency' },
            { header: 'TaxDetails', label: 'Tax Details', type: 'textarea' },
            { header: 'ExtraCharges', label: 'Extra Charges', type: 'currency' },
            { header: 'ExtraChargesBreakup', label: 'Extra Charges Breakup', type: 'textarea' },
            { header: 'RoundOffAmount', label: 'Round-Off Amount', type: 'currency' },
            { header: 'Remarks', label: 'Remarks', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressConfirmedAt', label: 'Confirmed At', type: 'datetime' },
            { header: 'ProgressConfirmedBy', label: 'Confirmed By', type: 'text' },
            { header: 'ProgressConfirmedComment', label: 'Confirmed Comment', type: 'textarea' },
            { header: 'ProgressCompletedAt', label: 'Completed At', type: 'datetime' },
            { header: 'ProgressCompletedBy', label: 'Completed By', type: 'text' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        Settings: JSON.stringify([
            { name: 'PaymentRoundOffMultiplier', type: 'number', value: 5, detail: 'Round-off tolerance multiplier applied to currency RoundingInterval (0 disables round-off).' }
        ]),
        ListViews: JSON.stringify([
            {
              name: 'OpenPurchases', label: 'Open Purchases', default: true, icon: 'shopping_bag', target: true, actions: false,
              item: {
                layout: 'caption,label', labels: ['{displaySupplierName}'], captions: ['{Code} | {displayDate}'],
                metaLabel: '{displayTotalAmount}', metaCaption: '{displayProgressSummary}'
              }
            },
            {
              name: 'Drafts', icon: 'edit_note', target: true, actions: false,
              item: {
                layout: 'caption,label', labels: ['{displaySupplierName}'], captions: ['{Code} | {displayDate}'],
                metaChip: '{displayTotalAmount}', chipColor: 'blue-grey', chipOutline: true
              }
            },
            {
              name: 'PendingStock', label: 'Pending Stock', icon: 'inventory',
              permission: 'postStock', target: 'PostStock', actions: false,
              item: {
                layout: 'caption,label', labels: ['{displaySupplierName}'], captions: ['{Code} | {displayDate}'],
                metaLabel: '{displayStockRatio}', metaCaption: '{displayStockStatus}'
              }
            },
            {
              name: 'PendingPayment', label: 'Pending Payment', icon: 'payments',
              permission: 'recordPayment', target: 'RecordPayment', actions: false,
              item: {
                layout: 'caption,label', labels: ['{displaySupplierName}'], captions: ['{Code} | {displayDate}'],
                metaLabel: '{displayBalanceDue}', metaCaption: '{displayPaymentStatus}'
              }
            },
            {
              name: 'Done', color: 'grey-7', target: true, actions: false,
              item: {
                layout: 'caption,label,caption', labels: ['{displaySupplierName}'],
                captions: ['{Code} | {displayDate}', '{displaySettledBy} | {displaySettledDate}'],
                metaLabel: '{displayProgressLabel}', metaCaption: '{displaySettledComment}',
                metaColor: { column: 'Progress', default: 'grey-7', map: { COMPLETED: 'positive', CANCELLED: 'negative' } }
              }
            },
            {
              name: 'PendingStockItems', label: 'Pending Stock Items', target: false, props: { clickable: false }, actions: false,
              item: {
                layout: 'caption,label,caption', labels: ['{displayItemName}'],
                captions: ['{PurchaseCode} | {displaySupplierName}', '{displayStockBreakdown}'],
                metaLabel: '{displayRemainingQty}', metaCaption: '{displayItemStockState}'
              }
            }
        ]),
        Relations: JSON.stringify({
            SupplierCode: CONFIG.MASTER_SHEETS.SUPPLIERS,
            WarehouseCode: CONFIG.MASTER_SHEETS.WAREHOUSES,
            Currency: CONFIG.MASTER_SHEETS.CURRENCIES
        }),
        Options: JSON.stringify({
            Progress: ['DRAFT', 'CONFIRMED', 'COMPLETED', 'CANCELLED'],
            ExtraChargeType: ['freight', 'commission', 'handling', 'other']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.PURCHASE_ITEMS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.PURCHASES,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.PURCHASE_ITEMS,
        CodePrefix: 'PURI',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'PurchaseCode,SKU,Quantity',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: JSON.stringify({
            Status: 'Active', Quantity: 0, StockedQuantity: 0, Rate: 0, DiscountAmount: 0, TaxCode: '',
            TaxableAmount: 0, TaxAmount: 0, LineTotal: 0, Progress: 'PENDING'
        }),
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text' },
            { header: 'PurchaseCode', label: 'Purchase Code', type: 'text' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'Quantity', label: 'Quantity', type: 'number' },
            { header: 'StockedQuantity', label: 'Stocked Quantity', type: 'number' },
            { header: 'Rate', label: 'Rate', type: 'currency' },
            { header: 'DiscountAmount', label: 'Discount Amount', type: 'currency' },
            { header: 'TaxCode', label: 'Tax Code', type: 'text' },
            { header: 'TaxableAmount', label: 'Taxable Amount', type: 'currency' },
            { header: 'TaxAmount', label: 'Tax Amount', type: 'currency' },
            { header: 'LineTotal', label: 'Line Total', type: 'currency' },
            { header: 'Remarks', label: 'Remarks', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'Status', label: 'Status', type: 'status' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' },
            TaxCode: CONFIG.MASTER_SHEETS.TAXES
        }),
        Options: JSON.stringify({ Progress: ['PENDING', 'PARTIAL', 'STOCKED', 'CANCELLED'] })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.PURCHASE_PAYMENTS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.PURCHASES,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.PURCHASE_PAYMENTS,
        CodePrefix: 'PPAY',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'PurchaseCode,Date,Amount,Mode,Username',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Amount":0}',
        AccessRegionSource: JSON.stringify({
            subject: [
              { column: 'PurchaseCode', resource: CONFIG.OPERATION_SHEETS.PURCHASES, empty: 'next', fail: 'user' },
              { user: true }
            ]
        }),
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            { action: 'Void', label: 'Void', icon: 'block', color: 'negative', kind: 'mutate', confirm: false, column: 'Status', columnValue: 'Inactive', visibleWhen: { column: 'Status', op: 'eq', value: 'Active' } }
        ]),
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text' },
            { header: 'PurchaseCode', label: 'Purchase Code', type: 'text' },
            { header: 'Date', label: 'Date', type: 'date' },
            { header: 'Amount', label: 'Amount', type: 'currency' },
            { header: 'Mode', label: 'Payment Mode', type: 'openselect', source: 'AppOption' },
            { header: 'Reference', label: 'Reference', type: 'text' },
            { header: 'Remarks', label: 'Remarks', type: 'textarea' },
            { header: 'Username', label: 'User Name', type: 'text' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({ PurchaseCode: CONFIG.OPERATION_SHEETS.PURCHASES }),
        Options: JSON.stringify({ Mode: ['Cash', 'Cheque', 'Bank Transfer', 'Card', 'Other'] })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.STOCK_MOVEMENTS,
        Scope: 'operation',
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.STOCK_MOVEMENTS,
        CodePrefix: 'STKMOV',
        CodeSequenceLength: 7,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'WarehouseCode,SKU,QtyChange,ReferenceType',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","StorageName":"_default","QtyChange":0,"Notes":""}',
        AccessRegionSource: '{"subject":[{"column":"WarehouseCode","resource":"Warehouses","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            { "action": "grn", "label": "GRN Posting", "kind": "mutate", "confirm": false, "column": "ReferenceType", "columnValue": "GRN" },
            { "action": "directEntry", "label": "Direct Entry", "kind": "mutate", "confirm": false, "column": "ReferenceType", "columnValue": "DirectEntry" },
            { "action": "stockAdjustment", "label": "Stock Adjustment", "kind": "mutate", "confirm": false, "column": "ReferenceType", "columnValue": "StockAdjustment" },
            { "action": "outletRestock", "label": "Outlet Restock", "kind": "mutate", "confirm": false, "column": "ReferenceType", "columnValue": "OutletRestock" },
            { "action": "outletReturn", "label": "Outlet Return", "kind": "mutate", "confirm": false, "column": "ReferenceType", "columnValue": "OutletReturn" },
            { "action": "warehouseTransfer", "label": "Warehouse Transfer", "kind": "mutate", "confirm": false, "column": "ReferenceType", "columnValue": "WarehouseTransfer" }
        ]),
        Menu: JSON.stringify([
            {"group":["Purchase"],"order":9,"label":"Stock Movements","icon":"inventory","route":"/operation/stock-movements","pageTitle":"Stock Movements","pageDescription":"View stock movement records","show":true,"menuAccess":{"require":"canRead"}},
            {"group":["Purchase"],"order":10,"label":"Direct Stock Entry","icon":"edit_note","route":"/operation/stock-movements/direct-entry","pageTitle":"Direct Stock Entry","pageDescription":"Directly enter stock quantities","show":true,"menuAccess":{"require":"canDirectEntry"}},
            {"group":["Purchase"],"order":11,"label":"GRN Stock Entry","icon":"receipt_long","route":"/operation/stock-movements/grn-entry","pageTitle":"GRN Stock Entry","pageDescription":"Post finalized GRN quantities into warehouse stock","show":true,"menuAccess":{"require":"canGrn"}}
        ]),
        UIFields: JSON.stringify([
            { header: 'WarehouseCode', label: 'Warehouse Code', type: 'text' },
            { header: 'StorageName', label: 'Storage Name', type: 'openselect', source: 'Existing' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'QtyChange', label: 'Qty Change', type: 'number' },
            { header: 'ReferenceType', label: 'Reference Type', type: 'select' },
            { header: 'ReferenceCode', label: 'Reference Code', type: 'text' },
            { header: 'ReferenceItemCode', label: 'Reference Item Code', type: 'text' },
            { header: 'Notes', label: 'Notes', type: 'textarea' },
            { header: 'MovementDate', label: 'Movement Date', type: 'date' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: 'handleStockMovementsBulkSave',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            WarehouseCode: CONFIG.MASTER_SHEETS.WAREHOUSES,
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' }
        }),
        Options: JSON.stringify({
            ReferenceType: ['GRN', 'DirectEntry', 'StockAdjustment', 'OutletRestock', 'OutletReturn', 'WarehouseTransfer', 'Purchase', 'PurchaseCancel']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.WAREHOUSE_STORAGES,
        Scope: 'operation',
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.WAREHOUSE_STORAGES,
        CodePrefix: 'LOC',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'WarehouseCode,StorageName,SKU,Quantity',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Quantity":0}',
        AccessRegionSource: '',
        OwnerUserField: 'UpdatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([
            { header: 'WarehouseCode', label: 'Warehouse Code', type: 'text', required: true },
            { header: 'StorageName', label: 'Storage Name', type: 'openselect', source: 'Existing', required: true },
            { header: 'SKU', label: 'SKU', type: 'text', required: true },
            { header: 'Quantity', label: 'Quantity', type: 'number', required: true }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            WarehouseCode: CONFIG.MASTER_SHEETS.WAREHOUSES,
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' }
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_VISITS,
        Scope: 'operation', IsActive: 'TRUE', SheetName: CONFIG.OPERATION_SHEETS.OUTLET_VISITS,
        CodePrefix: 'OV', CodeSequenceLength: 6, LastDataUpdatedAt: 0, Audit: 'TRUE',
        RequiredHeaders: 'OutletCode,Date,Progress,Status', UniqueHeaders: '', UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Progress":"PLANNED"}',        AccessRegionSource: '{"subject":[{"column":"OutletCode","resource":"Outlets","empty":"next","fail":"user"},{"user":true}]}', OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            { "action": "QuickVisit", "label": "Quick Visit", "title": "Quick Visit", "subtitle": "", "icon": "bolt", "color": "primary", "kind": "mutate", "resourceLevel": true, "confirm": false, "column": "Progress", "columnValue": "COMPLETED", "columnValueOptions": [], "fields": [{ "name": "OutletCode", "label": "Outlet", "type": "select", "source": { "resource": "Outlets", "field": "Code", "label": "Name" }, "required": true }, { "name": "Date", "value": "$today" }, { "name": "ProgressCompletedComment", "label": "Visit Notes", "type": "textarea", "required": true }, { "name": "ProgressPlannedComment", "value": "Quick visit recorded by ${$userName} on ${$dateTime}" }, { "name": "ProgressPlannedAt", "value": "$dateTime" }, { "name": "ProgressPlannedBy", "value": "$userName" }], "targets": [{ "resource": "OutletVisits", "mode": "create", "key": "nextVisit", "label": "Next Planned Visit", "when": { "field": "Date", "op": "notEmpty" }, "fields": [{ "name": "OutletCode", "from": "$record.OutletCode" }, { "name": "Progress", "value": "PLANNED" }, { "name": "Status", "value": "Active" }, { "name": "ProgressPlannedAt", "value": "$dateTime" }, { "name": "ProgressPlannedBy", "value": "$userName" }, { "name": "Date", "label": "Next Visit Date", "type": "date" }, { "name": "ProgressPlannedComment", "label": "Next Visit Planned Comment", "type": "textarea", "value": "Planned after a quick visit on ${$today}", "required": false }] }] },
            { "action": "Complete", "label": "Complete", "subtitle": "{$outlet.Name}", "icon": "task_alt", "color": "positive", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "COMPLETED", "columnValueOptions": [], "fields": [{ "name": "Comment", "label": "Completion Comment", "type": "textarea", "required": false }], "targets": [{ "resource": "OutletVisits", "mode": "create", "key": "nextVisit", "label": "Next Planned Visit (optional)", "when": { "field": "Date", "op": "notEmpty" }, "fields": [{ "name": "OutletCode", "from": "$record.OutletCode" }, { "name": "Progress", "value": "PLANNED" }, { "name": "Status", "value": "Active" }, { "name": "ProgressPlannedAt", "value": "$dateTime" }, { "name": "ProgressPlannedBy", "value": "$userName" }, { "name": "Date", "label": "Next Visit Date", "type": "date", "value": "$date:30", "required": false }, { "name": "ProgressPlannedComment", "label": "Next Visit Planned Comment", "type": "textarea", "required": false }] }], "visibleWhen": { "column": "Progress", "op": "eq", "value": "PLANNED" } },
            { "action": "Postpone", "label": "Postpone", "subtitle": "{$outlet.Name}", "icon": "event_repeat", "color": "warning", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "POSTPONED", "columnValueOptions": [], "fields": [{ "name": "Comment", "label": "Postpone Reason", "type": "textarea", "required": true }], "targets": [{ "resource": "OutletVisits", "mode": "create", "key": "newVisit", "label": "Rescheduled Visit", "fields": [{ "name": "OutletCode", "from": "$record.OutletCode" }, { "name": "Progress", "value": "PLANNED" }, { "name": "Status", "value": "Active" }, { "name": "ProgressPlannedAt", "value": "$dateTime" }, { "name": "ProgressPlannedBy", "value": "$userName" }, { "name": "Date", "label": "New Visit Date", "type": "date", "required": true }, { "name": "ProgressPlannedComment", "label": "Planned Comment", "type": "textarea", "from": "---POSTPONED ON ${$today}---\n${$record.ProgressPlannedComment}" }] }], "visibleWhen": { "column": "Progress", "op": "eq", "value": "PLANNED" } },
            { "action": "Cancel", "label": "Cancel", "subtitle": "{$outlet.Name}", "icon": "cancel", "color": "negative", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "CANCELLED", "columnValueOptions": [], "fields": [{ "name": "Comment", "label": "Cancellation Reason", "type": "textarea", "required": true }], "visibleWhen": { "column": "Progress", "op": "eq", "value": "PLANNED" } }
        ]),
        Menu: JSON.stringify([{ "group": ["Field Sales"], "order": 2, "label": "Outlet Visits", "icon": "event_available", "route": "/operation/outlet-visits", "pageTitle": "Outlet Visits", "pageDescription": "Plan and track field sales outlet visits", "show": true }]),
        UIFields: JSON.stringify([
            { header: 'OutletCode', label: 'Outlet Code', type: 'text' },
            { header: 'Date', label: 'Date', type: 'date' },
            { header: 'RespondDate', label: 'Respond Date', type: 'datetime' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressPlannedAt', label: 'Planned At', type: 'datetime' },
            { header: 'ProgressPlannedBy', label: 'Planned By', type: 'text' },
            { header: 'ProgressPlannedComment', label: 'Planned Comment', type: 'textarea' },
            { header: 'ProgressCompletedAt', label: 'Completed At', type: 'datetime' },
            { header: 'ProgressCompletedBy', label: 'Completed By', type: 'text' },
            { header: 'ProgressCompletedComment', label: 'Completed Comment', type: 'textarea' },
            { header: 'ProgressPostponedAt', label: 'Postponed At', type: 'datetime' },
            { header: 'ProgressPostponedBy', label: 'Postponed By', type: 'text' },
            { header: 'ProgressPostponedComment', label: 'Postponed Comment', type: 'textarea' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]), IncludeInAuthorizationPayload: 'TRUE', Functional: 'FALSE', PreAction: '', PostAction: '', Reports: JSON.stringify([
            {"id":"rep_1776000000012","name":"outlet-visits-today","label":"Visits Today","templateSheet":"OutletVisitsToday","isRecordLevel":false,"inputs":[],"pdfOptions":{}},
            {"id":"rep_1776000000013","name":"outlet-visits-tomorrow-upcoming","label":"Visits Tomorrow & Upcoming","templateSheet":"OutletVisitsTomorrowAndUpcomig","isRecordLevel":false,"inputs":[],"pdfOptions":{}},
            {"id":"rep_1776000000014","name":"outlet-visits-overdue","label":"Visits Overdue","templateSheet":"OutletVisitsOverdue","isRecordLevel":false,"inputs":[],"pdfOptions":{}}
        ]), CustomUIName: '',
        ListViews: JSON.stringify([
            {"name":"Today","icon":"today","item":{"layout":"caption,label,caption","captions":["{displayTodayFirstCaption}","{displayTodaySecondCaption}"],"labels":["{$outlet.Name}"],"icon":{"column":"Progress","map":{"COMPLETED":"check_circle","POSTPONED":"check_circle","CANCELLED":"check_circle"}},"highlight":{"column":"Progress","default":"primary","map":{"COMPLETED":"positive","POSTPONED":"warning","CANCELLED":"negative"}}},"actions":{"only":["Complete","Postpone","Cancel"]}},
            {"name":"Overdue","icon":"running_with_errors","color":"negative","order":[{"column":"Date","type":"date"}],"item":{"layout":"caption,label,caption","captions":["{Date}","{ProgressPlannedComment}"],"labels":["{$outlet.Name}"],"metaChip":"{displayOverdueDays}","chipOutline":true,"highlight":"negative"},"actions":{"only":["Complete","Postpone","Cancel"]}},
            {"name":"Tomorrow","icon":"event","color":"info","order":[{"column":"Date","type":"date"}],"item":{"layout":"label,caption","labels":["{$outlet.Name}"],"captions":["{ProgressPlannedComment}"]}},
            {"name":"Upcomings","icon":"date_range","color":"indigo-6","order":[{"column":"Date","type":"date"}],"item":{"layout":"label,caption,caption","labels":["{$outlet.Name}"],"captions":["{Date}","{ProgressPlannedComment}"],"metaChip":"{displayVisitCountdown}","highlight":{"column":"Progress","default":"primary","map":{"COMPLETED":"positive","POSTPONED":"warning","CANCELLED":"negative"}}}},
            {"name":"Completed","icon":"task_alt","color":"positive","order":[{"column":"RespondDate","order":"desc","type":"date"}],"item":{"layout":"caption,label,caption","captions":["{Date} • {ProgressCompletedBy}","{ProgressCompletedComment}"],"labels":["{$outlet.Name}"],"color":{"column":"Progress","default":"grey-6","map":{"COMPLETED":"positive","POSTPONED":"warning","CANCELLED":"negative"}},"highlight":{"column":"Progress","default":"grey-6","map":{"COMPLETED":"positive","POSTPONED":"warning","CANCELLED":"negative"}},"metaChip":"{displayRespondDelay}"}},
            {"name":"Postponed","icon":"event_repeat","color":"warning","order":[{"column":"RespondDate","order":"desc","type":"date"}],"item":{"layout":"caption,label,caption","captions":["{Date} • {ProgressPostponedBy}","{ProgressPostponedComment}"],"labels":["{$outlet.Name}"],"color":{"column":"Progress","default":"grey-6","map":{"COMPLETED":"positive","POSTPONED":"warning","CANCELLED":"negative"}},"highlight":{"column":"Progress","default":"grey-6","map":{"COMPLETED":"positive","POSTPONED":"warning","CANCELLED":"negative"}},"metaChip":"{displayRespondDelay}"}},
            {"name":"Cancelled","icon":"cancel","color":"negative","order":[{"column":"RespondDate","order":"desc","type":"date"}],"item":{"layout":"caption,label,caption","captions":["{Date} • {ProgressCancelledBy}","{ProgressCancelledComment}"],"labels":["{$outlet.Name}"],"color":{"column":"Progress","default":"grey-6","map":{"COMPLETED":"positive","POSTPONED":"warning","CANCELLED":"negative"}},"highlight":{"column":"Progress","default":"grey-6","map":{"COMPLETED":"positive","POSTPONED":"warning","CANCELLED":"negative"}},"metaChip":"{displayRespondDelay}"}}
        ]),
        Dashboard: JSON.stringify([
            { "name": "visitsToday" },
            { "name": "overdueVisits" },
            { "name": "outletsDueForVisit" },
            { "name": "visitCoverage" },
            { "name": "weekAhead" },
            { "name": "visitOutcomes" },
            { "name": "visitsByPerson" },
            { "name": "respondDelay" },
            { "name": "completedThisMonth" },
            { "name": "visitsPerDay" }
        ]),
        Relations: JSON.stringify({
            OutletCode: CONFIG.MASTER_SHEETS.OUTLETS
        }),
        Options: JSON.stringify({
            Progress: ['PLANNED', 'COMPLETED', 'POSTPONED', 'CANCELLED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_RESTOCKS,
        Scope: 'operation', IsActive: 'TRUE', SheetName: CONFIG.OPERATION_SHEETS.OUTLET_RESTOCKS,
        CodePrefix: 'ORS', CodeSequenceLength: 6, LastDataUpdatedAt: 0, Audit: 'TRUE',
        RequiredHeaders: 'Date,OutletCode,RequestedUser,Progress,Status', UniqueHeaders: '', UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Progress":"DRAFT"}',        AccessRegionSource: '{"subject":[{"column":"OutletCode","resource":"Outlets","empty":"next","fail":"user"},{"user":true}]}', OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            { "action": "Submit", "label": "Submit for Approval", "icon": "send", "color": "primary", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "PENDING_APPROVAL", "fields": [{ "name": "ProgressSubmittedComment", "label": "Submission Note", "type": "textarea", "required": false }], "visibleWhen": { "column": "Progress", "op": "eq", "value": "DRAFT" } },
            { "action": "Resubmit", "label": "Resubmit Request", "icon": "replay", "color": "primary", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "PENDING_APPROVAL", "fields": [{ "name": "ProgressSubmittedComment", "label": "Resubmission Comment (Describe Changes)", "type": "textarea", "required": true }], "visibleWhen": { "column": "Progress", "op": "eq", "value": "REVISION_REQUIRED" } },
            { "action": "Approve", "label": "Approve & Allocate Stock", "icon": "task_alt", "color": "positive", "kind": "navigate", "navigate": { "target": "action", "pageSlug": "approve" }, "visibleWhen": { "column": "Progress", "op": "eq", "value": "PENDING_APPROVAL" } },
            { "action": "Revise", "label": "Request Revision", "icon": "edit_note", "color": "warning", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "REVISION_REQUIRED", "fields": [{ "name": "ProgressRevisionRequiredComment", "label": "Revision Instructions (Mandatory)", "type": "textarea", "required": true }], "visibleWhen": { "column": "Progress", "op": "eq", "value": "PENDING_APPROVAL" } },
            { "action": "Reject", "label": "Reject Request", "icon": "block", "color": "negative", "kind": "mutate", "confirm": true, "column": "Progress", "columnValue": "REJECTED", "fields": [{ "name": "ProgressRejectedComment", "label": "Rejection Reason (Mandatory)", "type": "textarea", "required": true }], "visibleWhen": { "column": "Progress", "op": "eq", "value": "PENDING_APPROVAL" } },
            { "action": "MarkDelivered", "label": "Confirm Outlet Delivery", "icon": "local_shipping", "color": "teal-7", "kind": "navigate", "navigate": { "target": "action", "pageSlug": "mark-delivered" }, "visibleWhen": { "column": "Progress", "op": "in", "value": ["APPROVED", "PARTIALLY_DELIVERED"] } },
            { "action": "Reallocate", "label": "Reallocate Pending Items", "icon": "inventory_2", "color": "info", "kind": "navigate", "navigate": { "target": "action", "pageSlug": "reallocate" }, "visibleWhen": { "column": "Progress", "op": "in", "value": ["APPROVED", "PARTIALLY_DELIVERED"] } },
            { "action": "Cancel", "label": "Cancel Restock Request", "icon": "cancel", "color": "negative", "kind": "navigate", "navigate": { "target": "action", "pageSlug": "cancel-restock" }, "visibleWhen": { "column": "Progress", "op": "in", "value": ["DRAFT", "PENDING_APPROVAL", "REVISION_REQUIRED", "APPROVED", "PARTIALLY_DELIVERED"] } },
            { "action": "ForceCancel", "label": "Cancel", "icon": "cancel", "color": "negative", "kind": "mutate", "confirm": true, "column": "Progress", "columnValue": "CANCELLED", "fields": [{ "name": "ProgressCancelledComment", "label": "Cancellation Reason (Mandatory)", "type": "textarea", "required": true }], "visibleWhen": { "column": "Progress", "op": "eq", "value": "DELIVERED" } }
        ]),
        Menu: JSON.stringify([{ "group": ["Field Sales"], "order": 3, "label": "Outlet Restocks", "icon": "inventory", "route": "/operation/outlet-restocks", "pageTitle": "Outlet Restocks", "pageDescription": "Request, approve, and fulfill outlet restocks", "show": true }]),
        UIFields: JSON.stringify([
            { header: 'Date', label: 'Date', type: 'date' },
            { header: 'OutletCode', label: 'Outlet Code', type: 'text' },
            { header: 'OutletConsumptionCode', label: 'Outlet Consumption Code', type: 'text' },
            { header: 'RequestedUser', label: 'Requested User', type: 'text' },
            { header: 'ApprovedUser', label: 'Approved User', type: 'text' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressSubmittedAt', label: 'Submitted At', type: 'datetime' },
            { header: 'ProgressSubmittedBy', label: 'Submitted By', type: 'text' },
            { header: 'ProgressSubmittedComment', label: 'Submitted Comment', type: 'textarea' },
            { header: 'ProgressRevisionRequiredAt', label: 'Revision Required At', type: 'datetime' },
            { header: 'ProgressRevisionRequiredBy', label: 'Revision Required By', type: 'text' },
            { header: 'ProgressRevisionRequiredComment', label: 'Revision Required Comment', type: 'textarea' },
            { header: 'ProgressApprovedAt', label: 'Approved At', type: 'datetime' },
            { header: 'ProgressApprovedBy', label: 'Approved By', type: 'text' },
            { header: 'ProgressApprovedComment', label: 'Approved Comment', type: 'textarea' },
            { header: 'ProgressRejectedAt', label: 'Rejected At', type: 'datetime' },
            { header: 'ProgressRejectedBy', label: 'Rejected By', type: 'text' },
            { header: 'ProgressRejectedComment', label: 'Rejected Comment', type: 'textarea' },
            { header: 'ProgressDeliveredAt', label: 'Delivered At', type: 'datetime' },
            { header: 'ProgressDeliveredBy', label: 'Delivered By', type: 'text' },
            { header: 'ProgressDeliveredComment', label: 'Delivered Comment', type: 'textarea' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]), IncludeInAuthorizationPayload: 'TRUE', Functional: 'FALSE', PreAction: '', PostAction: '', Reports: JSON.stringify([
            {"id":"rep_1776000000015","name":"restock-order","label":"Restock Order","templateSheet":"Restock","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000016","name":"restock-log","label":"Restock Log","templateSheet":"RestockRecords","isRecordLevel":false,"inputs":[{"label":"User","type":"select","targetCell":"J11","source":{"resource":"OutletRestocks","field":"RequestedUser"},"default":"Any User","required":false},{"label":"Date","type":"select","targetCell":"J12","source":{"resource":"OutletRestocks","field":"Date"},"default":"Any Date","required":false},{"label":"Progress","type":"select","targetCell":"J13","source":{"resource":"OutletRestocks","field":"Progress"},"default":"All Progress","required":false}],"pdfOptions":{}}
        ]), CustomUIName: '',
        ListViews: JSON.stringify([
            {"name":"Recent","icon":"history","color":"indigo-7","limit":50,"item":{"labels":["{displayRestockOutlet}"],"captions":["{displayRecentRestockCaption}"],"highlight":"displayRestockProgressColor","metaLabel":"{displayRestockProgress}","metaCaption":"{displayRecentRestockAge}","metaColor":"displayRestockProgressColor"},"actions":{"only":["Approve","MarkDelivered","Reallocate"]}},
            {"name":"Drafts","label":"My Drafts","icon":"edit_note","color":"grey-7","permission":"create","item":{"layout":"label,caption","labels":["{displayRestockOutlet}"],"captions":["{Date}"],"metaChip":"{displayRestockAge}","chipColor":"displayRestockAgeColor","chipOutline":true,"highlight":"displayRestockProgressColor"},"actions":{"only":["Approve","MarkDelivered","Reallocate"]}},
            {"name":"PendingApproval","label":"Awaiting Approval","icon":"hourglass_top","color":"warning","permission":"approve","item":{"layout":"label,caption","labels":["{displayRestockOutlet}"],"captions":["{displayPendingApprovalCaption}"],"metaChip":"{displayRestockAge}","chipColor":"displayRestockAgeColor","chipOutline":true,"highlight":"displayRestockProgressColor"},"actions":{"only":["Approve","MarkDelivered","Reallocate"]}},
            {"name":"NeedsRevision","label":"Needs Revision","icon":"rate_review","color":"orange","permission":"create","item":{"layout":"label,caption","labels":["{displayRestockOutlet}"],"captions":["{ProgressRevisionRequiredComment}"],"metaChip":"{displayRestockAge}","chipColor":"displayRestockAgeColor","chipOutline":true,"highlight":"displayRestockProgressColor"},"actions":{"only":["Approve","MarkDelivered","Reallocate"]}},
            {"name":"Approved","icon":"task_alt","color":"positive","item":{"layout":"label,caption","labels":["{displayRestockOutlet}"],"captions":["{displayApprovedRestockCaption}"],"metaChip":"{displayRestockAge}","chipColor":"displayRestockAgeColor","chipOutline":true,"highlight":"displayRestockProgressColor"},"actions":{"only":["Approve","MarkDelivered","Reallocate"]}},
            {"name":"PartiallyDelivered","label":"Partially Delivered","icon":"incomplete_circle","color":"info","item":{"layout":"label,caption","labels":["{displayRestockOutlet}"],"captions":["{displayPartiallyDeliveredCaption}"],"metaChip":"{displayRestockAge}","chipColor":"displayRestockAgeColor","chipOutline":true,"highlight":"displayRestockProgressColor"},"actions":{"only":["Approve","MarkDelivered","Reallocate"]}},
            {"name":"PendingCompletion","label":"Pending Completion","icon":"pending_actions","permission":"any,markDelivered,reallocate","item":{"layout":"label,caption","labels":["{displayRestockOutlet}"],"captions":["{displayPendingCompletionCaption}"],"metaCaption":"{displayRestockAge}","highlight":"displayRestockProgressColor","metaLabel":"{displayRestockProgress}","metaColor":"displayRestockProgressColor"},"actions":{"only":["Approve","MarkDelivered","Reallocate"]}},
            {"name":"Delivered","icon":"local_shipping","color":"teal-7","item":{"layout":"label,caption","labels":["{displayRestockOutlet}"],"captions":["{displayDeliveredRestockCaption}"],"highlight":"displayRestockProgressColor","metaChip":"{displayRestockAge}"},"actions":{"only":["Approve","MarkDelivered","Reallocate"]}},
            {"name":"Rejected","icon":"block","color":"negative","item":{"layout":"label,caption","labels":["{displayRestockOutlet}"],"captions":["{ProgressRejectedComment}"],"highlight":"displayRestockProgressColor","metaChip":"{displayRestockAge}"},"actions":{"only":["Approve","MarkDelivered","Reallocate"]}}
        ]),
        Dashboard: JSON.stringify([
            { "name": "myDrafts" },
            { "name": "awaitingApproval" },
            { "name": "needsRevision" },
            { "name": "approvalWaitAgeing" },
            { "name": "approvedNotDelivered" },
            { "name": "deliveryWaitAgeing" },
            { "name": "progressMix" },
            { "name": "approvalFunnel" },
            { "name": "topOutlets" },
            { "name": "hoursToApprove" },
            { "name": "raisedToday" },
            { "name": "restocksPerDay" }
        ]),
        Relations: JSON.stringify({
            OutletCode: CONFIG.MASTER_SHEETS.OUTLETS
        }),
        Options: JSON.stringify({
            Progress: ['DRAFT', 'PENDING_APPROVAL', 'REVISION_REQUIRED', 'APPROVED', 'PARTIALLY_DELIVERED', 'DELIVERED', 'REJECTED', 'CANCELLED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_RESTOCK_ITEMS,
        Scope: 'operation', ParentResource: CONFIG.OPERATION_SHEETS.OUTLET_RESTOCKS, IsActive: 'TRUE', SheetName: CONFIG.OPERATION_SHEETS.OUTLET_RESTOCK_ITEMS,
        CodePrefix: 'ORSI', CodeSequenceLength: 7, LastDataUpdatedAt: 0, Audit: 'TRUE', RequiredHeaders: 'OutletRestockCode,SKU,Quantity', UniqueHeaders: '', UniqueCompositeHeaders: '', DefaultValues: '{"Status":"Active","Quantity":0,"Progress":"PENDING"}',        AccessRegionSource: '{"subject":[{"column":"WarehouseCode","resource":"Warehouses","empty":"next","fail":"user"},{"user":true}]}', OwnerUserField: 'CreatedBy', AdditionalActions: '', Menu: JSON.stringify([]), UIFields: JSON.stringify([
            { header: 'OutletRestockCode', label: 'Outlet Restock Code', type: 'text' },
            { header: 'WarehouseCode', label: 'Warehouse Code', type: 'text' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'StorageName', label: 'Storage Name', type: 'openselect', source: 'Existing' },
            { header: 'Quantity', label: 'Quantity', type: 'number' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressAllocatedAt', label: 'Allocated At', type: 'datetime' },
            { header: 'ProgressAllocatedBy', label: 'Allocated By', type: 'text' },
            { header: 'ProgressAllocatedComment', label: 'Allocated Comment', type: 'textarea' },
            { header: 'ProgressDeliveredAt', label: 'Delivered At', type: 'datetime' },
            { header: 'ProgressDeliveredBy', label: 'Delivered By', type: 'text' },
            { header: 'ProgressDeliveredComment', label: 'Delivered Comment', type: 'textarea' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]), IncludeInAuthorizationPayload: 'TRUE', Functional: 'FALSE', PreAction: '', PostAction: '', Reports: '', CustomUIName: '', ListViews: '',
        Dashboard: JSON.stringify([
            { "name": "shortLines" },
            { "name": "shortSkus" },
            { "name": "allocatedByWarehouse" },
            { "name": "allocatedAgeing" },
            { "name": "lineMix" },
            { "name": "topSkus" },
            { "name": "requestedVsDelivered" }
        ]),
        Relations: JSON.stringify({
            WarehouseCode: CONFIG.MASTER_SHEETS.WAREHOUSES,
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' }
        }),
        Options: JSON.stringify({
            Progress: ['PENDING', 'ALLOCATED', 'DELIVERED', 'CANCELLED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_DELIVERIES,
        Scope: 'operation', IsActive: 'TRUE', SheetName: CONFIG.OPERATION_SHEETS.OUTLET_DELIVERIES,
        CodePrefix: 'ODL', CodeSequenceLength: 6, LastDataUpdatedAt: 0, Audit: 'TRUE', RequiredHeaders: 'Date,UserName,Progress,Status', UniqueHeaders: '', UniqueCompositeHeaders: '', DefaultValues: '{"Status":"Active","Progress":"DRAFT"}',        AccessRegionSource: '', OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            { "action": "MarkDeliver", "label": "Record Delivery", "icon": "assignment_turned_in", "color": "positive", "kind": "navigate", "navigate": { "target": "action", "pageSlug": "mark-deliver" }, "visibleWhen": { "column": "Progress", "op": "in", "value": ["DRAFT", "IN_TRANSIT"] } },
            { "action": "MakeInTransit", "label": "Dispatch Delivery", "icon": "local_shipping", "color": "info", "kind": "navigate", "navigate": { "target": "action", "pageSlug": "make-in-transit" }, "visibleWhen": { "column": "Progress", "op": "eq", "value": "DRAFT" } },
            { "action": "MarkComplete", "label": "Complete Delivery", "icon": "check_circle", "color": "positive", "kind": "navigate", "navigate": { "target": "action", "pageSlug": "mark-complete" }, "visibleWhen": { "column": "Progress", "op": "eq", "value": "IN_TRANSIT" } },
            { "action": "Cancel", "label": "Cancel Delivery", "icon": "cancel", "color": "negative", "kind": "navigate", "navigate": { "target": "action", "pageSlug": "cancel" }, "visibleWhen": { "column": "Progress", "op": "eq", "value": "DRAFT" } }
        ]),
        Menu: JSON.stringify([{ "group": ["Field Sales"], "order": 4, "label": "Outlet Deliveries", "icon": "local_shipping", "route": "/operation/outlet-deliveries", "pageTitle": "Outlet Deliveries", "pageDescription": "Create, deliver, or cancel allocated outlet restock items", "show": true }]),
        UIFields: JSON.stringify([
            { header: 'Date', label: 'Date', type: 'date', required: true },
            { header: 'UserName', label: 'User Name', type: 'text', required: true },
            { header: 'OutletRestockItemCodes', label: 'Restock Item Codes', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'status', required: true },
            { header: 'ProgressInTransitAt', label: 'In Transit At', type: 'datetime' },
            { header: 'ProgressInTransitBy', label: 'In Transit By', type: 'text' },
            { header: 'ProgressInTransitComment', label: 'In Transit Comment', type: 'textarea' },
            { header: 'ProgressCompletedAt', label: 'Completed At', type: 'datetime' },
            { header: 'ProgressCompletedBy', label: 'Completed By', type: 'text' },
            { header: 'ProgressCompletedComment', label: 'Completed Comment', type: 'textarea' },
            { header: 'CancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'CancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'CancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status', required: true },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]), IncludeInAuthorizationPayload: 'TRUE', Functional: 'FALSE', PreAction: '', PostAction: '', Reports: JSON.stringify([
            {"id":"rep_1777000000001","name":"delivery-worklist","label":"Delivery Worklist","templateSheet":"RestockDeliveriesWorklist","isRecordLevel":false,"inputs":[{"label":"Warehouse","type":"select","targetCell":"AB6","source":{"resource":"Warehouses","field":"Code"},"required":true}],"pdfOptions":{}},
            {"id":"rep_1776000000017","name":"delivery-receipt","label":"Delivery Receipt","templateSheet":"Delivery","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000018","name":"delivery-log","label":"Delivery Log","templateSheet":"DeliveryRecords","isRecordLevel":false,"inputs":[{"label":"Driver/User","type":"select","targetCell":"J11","source":{"resource":"OutletDeliveries","field":"UserName"},"default":"Any User","required":false},{"label":"Date","type":"select","targetCell":"J12","source":{"resource":"OutletDeliveries","field":"Date"},"default":"Any Date","required":false}],"pdfOptions":{}}
        ]), CustomUIName: '', ListViews: JSON.stringify([
            {"name":"Recent","icon":"history","color":"indigo-7","limit":50,"item":{"layout":"label,caption","labels":["{displayDeliveryLabel}"],"captions":["{displayRecentDeliveryCaption}"],"metaLabel":"{displayDeliveryProgress}","metaCaption":"{displayRecentDeliveryAge}","metaColor":"displayDeliveryProgressColor"}},
            {"name":"Pending","icon":"inventory","color":"grey-7","item":{"layout":"label,caption","labels":["{displayDeliveryLabel}"],"captions":["{displayDeliveryCaption}"],"metaChip":"{displayDeliveryAge}","chipColor":"displayDeliveryAgeColor","chipOutline":true}},
            {"name":"InTransit","label":"In Transit","icon":"local_shipping","color":"info","item":{"layout":"label,caption","labels":["{displayDeliveryLabel}"],"captions":["{displayInTransitCaption}"],"metaChip":"{displayDeliveryAge}","chipColor":"displayDeliveryAgeColor","chipOutline":true}},
            {"name":"Outlets","label":"Ready to Load","icon":"storefront","color":"warning","target":"add","item":{"layout":"label,caption","icon":"storefront","iconColor":"displayQueueAgeColor","labels":["{displayQueueOutlet}"],"captions":["{displayQueueCaption}"],"metaChip":"{displayQueueAge}","chipColor":"displayQueueAgeColor","chipOutline":true}},
            {"name":"Completed","icon":"check_circle","color":"positive","item":{"layout":"label,caption","labels":["{displayDeliveryLabel}"],"captions":["{displayDeliveryCaption}"]}},
            {"name":"Cancelled","icon":"block","color":"negative","item":{"layout":"label,caption","labels":["{displayDeliveryLabel}"],"captions":["{displayCancelledDeliveryCaption}"]}}
        ]),
        Options: JSON.stringify({
            Progress: ['DRAFT', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_RETURNS,
        Scope: 'operation', IsActive: 'TRUE', SheetName: CONFIG.OPERATION_SHEETS.OUTLET_RETURNS,
        CodePrefix: 'OR', CodeSequenceLength: 6, LastDataUpdatedAt: 0, Audit: 'TRUE',
        RequiredHeaders: 'OutletCode,Date,SKU,Qty', UniqueHeaders: '', UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Qty":0,"Price":0,"Progress":"SUBMITTED","InvoiceAdjustmentRequired":false,"InvoiceAdjustmentDone":false,"WarehouseActionRequired":false,"WarehouseActionCompleted":false,"WarehouseAction":"","WarehouseActionDisposedReason":"","ConsumptionInvoiceCode":"","SourceInvoiceCode":""}',
        AccessRegionSource: '{"subject":[{"column":"OutletCode","resource":"Outlets","empty":"next","fail":"user"},{"column":"WarehouseCode","resource":"Warehouses","empty":"next","fail":"user"},{"user":true}]}', OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            { "action": "WarehouseAction", "label": "Confirm Warehouse Action", "icon": "warehouse", "color": "purple", "kind": "navigate", "navigate": { "target": "action", "pageSlug": "warehouse-action" }, "visibleWhen": { "column": "Progress", "op": "nin", "value": ["COMPLETED", "CANCELLED"] } },
            { "action": "MarkInvoiceAdjusted", "label": "Settle Return Credit", "icon": "receipt_long", "color": "primary", "kind": "navigate", "navigate": { "target": "action", "pageSlug": "mark-invoice-adjusted" }, "visibleWhen": { "column": "Progress", "op": "nin", "value": ["COMPLETED", "CANCELLED"] } },
            { "action": "Cancel", "label": "Cancel Return", "icon": "cancel", "color": "negative", "kind": "navigate", "navigate": { "target": "action", "pageSlug": "cancel" }, "visibleWhen": { "column": "Progress", "op": "nin", "value": ["COMPLETED", "CANCELLED"] } }
        ]),
        Menu: JSON.stringify([{ "group": ["Field Sales"], "order": 5, "label": "Outlet Returns", "icon": "assignment_return", "route": "/operation/outlet-returns", "pageTitle": "Outlet Returns", "pageDescription": "Track sales returns and unsold inventory returns from outlets", "show": true }]),
        UIFields: JSON.stringify([
            { header: 'OutletCode', label: 'Outlet Code', type: 'text' },
            { header: 'Date', label: 'Date', type: 'date' },
            { header: 'Username', label: 'User Name', type: 'text' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'Qty', label: 'Qty', type: 'number' },
            { header: 'Price', label: 'Price', type: 'currency' },
            { header: 'Reason', label: 'Reason', type: 'openselect', source: 'AppOption' },
            { header: 'ReasonComment', label: 'Reason Comment', type: 'textarea' },
            { header: 'InvoiceAdjustmentRequired', label: 'Invoice Adjustment Required', type: 'text' },
            { header: 'InvoiceAdjustmentDone', label: 'Invoice Adjustment Done', type: 'text' },
            { header: 'ConsumptionInvoiceCode', label: 'Settled On Invoice', type: 'text' },
            { header: 'SourceInvoiceCode', label: 'Billed On Invoice', type: 'text' },
            { header: 'WarehouseActionRequired', label: 'Warehouse Action Required', type: 'text' },
            { header: 'WarehouseActionCompleted', label: 'Warehouse Action Completed', type: 'text' },
            { header: 'WarehouseCode', label: 'Warehouse Code', type: 'text' },
            { header: 'WarehouseAction', label: 'Warehouse Action', type: 'select' },
            { header: 'WarehouseActionDisposedReason', label: 'Warehouse Action Disposed Reason', type: 'openselect', source: 'AppOption' },
            { header: 'WarehouseActionDisposedAt', label: 'Warehouse Action Disposed At', type: 'datetime' },
            { header: 'WarehouseActionDisposedBy', label: 'Warehouse Action Disposed By', type: 'text' },
            { header: 'WarehouseActionStockedAt', label: 'Warehouse Action Stocked At', type: 'datetime' },
            { header: 'WarehouseActionStockedBy', label: 'Warehouse Action Stocked By', type: 'text' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]), IncludeInAuthorizationPayload: 'TRUE', Functional: 'FALSE', PreAction: '', PostAction: '', Reports: JSON.stringify([
            {"id":"rep_1776000000019","name":"return-receipt","label":"Return Receipt","templateSheet":"Return","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000020","name":"returns-log","label":"Returns Log","templateSheet":"ReturnRecords","isRecordLevel":false,"inputs":[{"label":"Username","type":"select","targetCell":"J11","source":{"resource":"OutletReturns","field":"Username"},"default":"Any User","required":false},{"label":"Date","type":"select","targetCell":"J12","source":{"resource":"OutletReturns","field":"Date"},"default":"All Date","required":false},{"label":"Return Reason","type":"select","targetCell":"J13","source":{"resource":"OutletReturns","field":"Reason"},"default":"Any Reason","required":false}],"pdfOptions":{}}
        ]), CustomUIName: '',
        ListViews: JSON.stringify([
            {"name":"Recent","icon":"history","color":"indigo-7","limit":50,"item":{"layout":"caption,label,caption","captions":["{displayReturnDateUser}","{displayReturnItem}"],"labels":["{displayReturnOutlet}"],"highlight":"displayReturnProgressColor","metaLabel":"{displayReturnProgressLabel}","metaCaption":"{displayRecentReturnAge}","metaColor":"displayReturnProgressColor"},"actions":{"exclude":["WarehouseAction","MarkInvoiceAdjusted","Cancel"]}},
            {"name":"Submitted","icon":"assignment_return","color":"warning","item":{"layout":"caption,label,caption","captions":["{displayReturnDateUser}","{displayReturnItem}"],"labels":["{displayReturnOutlet}"],"highlight":"displayReturnProgressColor"},"actions":{"exclude":["WarehouseAction","MarkInvoiceAdjusted","Cancel"]}},
            {"name":"AwaitingInvoiceAdjustment","label":"Awaiting Invoice Adjustment","icon":"receipt_long","color":"info","item":{"layout":"caption,label,caption","captions":["{displayReturnDateUser}","{displayReturnItem}"],"labels":["{displayReturnOutlet}"],"highlight":"displayReturnProgressColor"},"actions":{"exclude":["WarehouseAction","MarkInvoiceAdjusted","Cancel"]}},
            {"name":"AwaitingWarehouseReceipt","label":"Awaiting Warehouse Receipt","icon":"warehouse","color":"purple","item":{"layout":"caption,label,caption","captions":["{displayReturnDateUser}","{displayReturnItem}"],"labels":["{displayReturnOutlet}"],"highlight":"displayReturnProgressColor"},"actions":{"exclude":["WarehouseAction","MarkInvoiceAdjusted","Cancel"]}},
            {"name":"Completed","icon":"check_circle","color":"positive","item":{"layout":"caption,label,caption","captions":["{displayReturnDateUser}","{displayReturnItem}"],"labels":["{displayReturnOutlet}"],"highlight":"displayReturnProgressColor"}},
            {"name":"Cancelled","icon":"block","color":"negative","item":{"layout":"caption,label,caption","captions":["{displayReturnDateUser}","{displayReturnItem}"],"labels":["{displayReturnOutlet}"],"highlight":"displayReturnProgressColor"}}
        ]),
        Dashboard: JSON.stringify([
            { "name": "awaitingCredit" },
            { "name": "awaitingWarehouse" },
            { "name": "openReturnAgeing" },
            { "name": "returnValue" },
            { "name": "returnsByReason" },
            { "name": "topReturnedProducts" },
            { "name": "returnsByOutlet" },
            { "name": "warehouseOutcome" },
            { "name": "returnsPerDay" }
        ]),

        // No relation for either invoice column: `enrichRecord` keys the getter off the target
        // resource, so both would claim `$outletconsumptioninvoice` and shadow each other.
        Relations: JSON.stringify({
            OutletCode: CONFIG.MASTER_SHEETS.OUTLETS,
            WarehouseCode: CONFIG.MASTER_SHEETS.WAREHOUSES,
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' }
        }),
        Options: JSON.stringify({
            Reason: ['DAMAGE', 'EXPIRED', 'SLOW_MOVING', 'RECALL', 'OVERSTOCK', 'SPECIFICATION_MISMATCH', 'OTHER'],
            Progress: ['SUBMITTED', 'AWAITING_INVOICE_ADJUSTMENT', 'AWAITING_WAREHOUSE_RECEIPT', 'COMPLETED', 'CANCELLED'],
            WarehouseAction: ['Disposed', 'Stocked'],
            WarehouseActionDisposedReason: ['Damaged Beyond Repair', 'Expired / Spoiled', 'Contaminated', 'Other']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTIONS,
        Scope: 'operation', IsActive: 'TRUE', SheetName: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTIONS,
        CodePrefix: 'OC', CodeSequenceLength: 6, LastDataUpdatedAt: 0, Audit: 'TRUE',
        RequiredHeaders: 'OutletCode,Date,Username,Progress,Status', UniqueHeaders: '', UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Progress":"PENDING_INVOICE_GENERATION","EditHistory":""}',
        AccessRegionSource: '{"subject":[{"column":"OutletCode","resource":"Outlets","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        // `MarkInvoiceGenerated` is declared for the BATCH, not for a button. Its
        // `visibleWhen` names a Progress value that never occurs, so the FAB never offers
        // it, while `resolveAction` — which ignores `visibleWhen` — still queues it.
        AdditionalActions: JSON.stringify([
            {"action":"MarkInvoiceGenerated","label":"Mark Invoice Generated","icon":"receipt_long","color":"positive","kind":"mutate","confirm":true,"column":"Progress","columnValue":"INVOICE_GENERATED","columnValueOptions":[],"fields":[{"name":"Comment","label":"Comment","type":"textarea","required":false}],"visibleWhen":{"column":"Progress","op":"eq","value":"__NEVER__"}},
            {"action":"CancelConsumption","label":"Cancel Consumption","icon":"cancel","color":"negative","kind":"navigate","navigate":{"target":"action","pageSlug":"cancel-consumption"},"visibleWhen":{"column":"Progress","op":"nin","value":["CANCELLED"]}}
        ]),
        Menu: JSON.stringify([{ "group": ["Field Sales"], "order": 6, "label": "Outlet Consumptions", "icon": "point_of_sale", "route": "/operation/outlet-consumptions", "pageTitle": "Outlet Consumptions", "pageDescription": "Record outlet stock consumption", "show": true }]), UIFields: JSON.stringify([
            { header: 'OutletCode', label: 'Outlet Code', type: 'text' },
            { header: 'Date', label: 'Date', type: 'date' },
            { header: 'Username', label: 'User Name', type: 'text' },
            { header: 'OutletVisitCode', label: 'Outlet Visit Code', type: 'text' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'EditHistory', label: 'Edit History', type: 'textarea' },
            { header: 'ProgressPendingInvoiceGenerationAt', label: 'Pending Invoice Generation At', type: 'datetime' },
            { header: 'ProgressPendingInvoiceGenerationBy', label: 'Pending Invoice Generation By', type: 'text' },
            { header: 'ProgressPendingInvoiceGenerationComment', label: 'Pending Invoice Generation Comment', type: 'textarea' },
            { header: 'ProgressInvoiceGeneratedAt', label: 'Invoice Generated At', type: 'datetime' },
            { header: 'ProgressInvoiceGeneratedBy', label: 'Invoice Generated By', type: 'text' },
            { header: 'ProgressInvoiceGeneratedComment', label: 'Invoice Generated Comment', type: 'textarea' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]), IncludeInAuthorizationPayload: 'TRUE', Functional: 'FALSE', PreAction: '', PostAction: '', Reports: JSON.stringify([
            {"id":"rep_1776000000021","name":"consumption-receipt","label":"Consumption Receipt","templateSheet":"Consumption","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000022","name":"consumption-records-log","label":"Consumption Log","templateSheet":"ConsumptionRecords","isRecordLevel":false,"inputs":[{"label":"Username","type":"select","targetCell":"J11","source":{"resource":"OutletConsumptions","field":"Username"},"default":"Any User","required":false},{"label":"Date","type":"select","targetCell":"J12","source":{"resource":"OutletConsumptions","field":"Date"},"default":"All Date","required":false}],"pdfOptions":{}}
        ]), CustomUIName: '',
        // View labels and display settings only; row membership comes from Data/useList.js.
        ListViews: JSON.stringify([
            {"name":"Recent","icon":"history","color":"indigo-7","limit":50,"actions":false,"item":{"layout":"caption,label,caption","captions":["{displayConsumptionDate}","{displayConsumptionProgress}"],"labels":["{displayConsumptionOutlet}"],"metaChip":"{displayRecentConsumptionAge}","chipColor":"displayRecentConsumptionChipColor"}},
            {"name":"Invoiceable","icon":"receipt_long","color":"warning","actions":false,"item":{"layout":"caption,label,caption","captions":["{displayInvoiceableDateUser}","{displayInvoiceableItems}"],"labels":["{displayConsumptionOutlet}"],"metaChip":"{displayInvoiceableAge}","chipColor":"warning"}},
            {"name":"InvoiceableOutlets","label":"Invoiceable Outlets","icon":"request_quote","color":"warning","permission":"create","target":{"action":"view","code":"oldestUninvoicedCode"},"item":{"layout":"label,caption,caption","labels":["{displayInvoiceableOutlet}"],"captions":["{displayInvoiceableOutletsFirstCaption}","{displayInvoiceableOutletsSecondCaption}"],"metaChip":"{displayInvoiceableOutletsChip}","chipColor":"warning"},"actions":false},
            {"name":"Completed","icon":"task_alt","color":"positive","item":{"labels":["{displayConsumptionOutlet}"],"captions":["{displayCompletedConsumptionCaption}"]},"actions":false},
            {"name":"Cancelled","icon":"block","color":"negative","item":{"labels":["{displayConsumptionOutlet}"],"captions":["{displayCancelledConsumptionCaption}"]},"actions":false}
        ]),
        Dashboard: JSON.stringify([
            { "name": "awaitingInvoice" },
            { "name": "awaitingInvoiceAgeing" },
            { "name": "countCadence" },
            { "name": "countsThisMonth" },
            { "name": "countsPerDay" }
        ]),
        Relations: JSON.stringify({
            OutletCode: CONFIG.MASTER_SHEETS.OUTLETS,
            OutletVisitCode: CONFIG.OPERATION_SHEETS.OUTLET_VISITS
        }),
        Options: JSON.stringify({
            Progress: ['PENDING_INVOICE_GENERATION', 'INVOICE_GENERATED', 'CANCELLED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTION_ITEMS,
        Scope: 'operation', ParentResource: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTIONS, IsActive: 'TRUE', SheetName: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTION_ITEMS,
        CodePrefix: 'OCI', CodeSequenceLength: 7, LastDataUpdatedAt: 0, Audit: 'TRUE', RequiredHeaders: 'OutletConsumptionCode,SKU,Qty', UniqueHeaders: '', UniqueCompositeHeaders: 'OutletConsumptionCode+SKU', DefaultValues: '{"Status":"Active","Qty":0}',        AccessRegionSource: '', OwnerUserField: 'CreatedBy', AdditionalActions: '', Menu: JSON.stringify([]), UIFields: JSON.stringify([
            { header: 'OutletConsumptionCode', label: 'Outlet Consumption Code', type: 'text' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'Qty', label: 'Qty', type: 'number' },
            { header: 'Status', label: 'Status', type: 'status' }
        ]), IncludeInAuthorizationPayload: 'TRUE', Functional: 'FALSE', PreAction: '', PostAction: '', Reports: '', CustomUIName: '', ListViews: '',
        Dashboard: JSON.stringify([
            { "name": "topConsumedProducts" }
        ]),
        Relations: JSON.stringify({
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' }
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTION_INVOICES,
        Scope: 'operation', ParentResource: '', IsActive: 'TRUE', SheetName: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTION_INVOICES,
        CodePrefix: 'OCINV', CodeSequenceLength: 7, LastDataUpdatedAt: 0, Audit: 'TRUE', RequiredHeaders: 'Date,OutletCode,Username,Progress,Status', UniqueHeaders: '', UniqueCompositeHeaders: '', DefaultValues: '{"Status":"Active","Subtotal":0,"Discount":0,"TotalTaxableAmount":0,"TotalTaxAmount":0,"TaxDetails":"[]","Progress":"PENDING_PAYMENT"}',        AccessRegionSource: '{"subject":[{"column":"OutletCode","resource":"Outlets","empty":"next","fail":"user"},{"user":true}]}', OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {"action":"SettleInvoice","label":"Settle Invoice","icon":"price_check","color":"positive","kind":"navigate","navigate":{"target":"action","pageSlug":"settle-invoice"},"column":"Progress","columnValue":"PAID","visibleWhen":{"column":"Progress","op":"in","value":["PENDING_PAYMENT","PARTIALLY_PAID"]}},
            {"action":"Cancel","label":"Cancel","icon":"cancel","color":"negative","kind":"navigate","confirm":false,"column":"Progress","columnValue":"CANCELLED","columnValueOptions":[],"fields":[{"name":"Comment","label":"Cancellation Comment","type":"textarea","required":true}],"navigate":{"target":"action","pageSlug":"cancel"},"visibleWhen":{"column":"Progress","op":"nin","value":["PAID","CANCELLED"]}}
        ]),
        Menu: JSON.stringify([{ "group": ["Field Sales"], "order": 7, "label": "Consumption Invoices", "icon": "receipt_long", "route": "/operation/outlet-consumption-invoices", "pageTitle": "Consumption Invoices", "pageDescription": "View outlet consumption invoices", "show": true }]), UIFields: JSON.stringify([
            // Comma-separated list when several consumptions are bundled onto one invoice.
            { header: 'OutletConsumptionCode', label: 'Consumption Code(s)', type: 'text' },
            { header: 'Date', label: 'Date', type: 'date' },
            { header: 'DueDate', label: 'Due Date', type: 'date' },
            { header: 'OutletCode', label: 'Outlet Code', type: 'text' },
            { header: 'Username', label: 'User Name', type: 'text' },
            { header: 'PriceListCode', label: 'Price List Code', type: 'text' },
            { header: 'Subtotal', label: 'Subtotal', type: 'currency' },
            { header: 'Discount', label: 'Discount', type: 'currency' },
            { header: 'TotalTaxableAmount', label: 'Total Taxable Amount', type: 'currency' },
            { header: 'TotalTaxAmount', label: 'Total Tax Amount', type: 'currency' },
            { header: 'TaxDetails', label: 'Tax Details', type: 'textarea' },
            { header: 'OutletReturnCodes', label: 'Outlet Return Codes', type: 'textarea' },
            { header: 'ReturnDeductionTotal', label: 'Return Deduction Total', type: 'currency' },
            { header: 'SettlementMismatchAmount', label: 'Settlement Mismatch', type: 'currency' },
            { header: 'SettlementReason', label: 'Settlement Reason', type: 'openselect', source: 'AppOption' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressPendingPaymentAt', label: 'Pending Payment At', type: 'datetime' },
            { header: 'ProgressPendingPaymentBy', label: 'Pending Payment By', type: 'text' },
            { header: 'ProgressPendingPaymentComment', label: 'Pending Payment Comment', type: 'textarea' },
            { header: 'ProgressPartiallyPaidAt', label: 'Partially Paid At', type: 'datetime' },
            { header: 'ProgressPartiallyPaidBy', label: 'Partially Paid By', type: 'text' },
            { header: 'ProgressPartiallyPaidComment', label: 'Partially Paid Comment', type: 'textarea' },
            { header: 'ProgressPaidAt', label: 'Paid At', type: 'datetime' },
            { header: 'ProgressPaidBy', label: 'Paid By', type: 'text' },
            { header: 'ProgressPaidComment', label: 'Paid Comment', type: 'textarea' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]), IncludeInAuthorizationPayload: 'TRUE', Functional: 'FALSE', PreAction: '', PostAction: '', Reports: JSON.stringify([
            {"id":"rep_1776000000023","name":"consumption-invoice","label":"Consumption Invoice","templateSheet":"ConsumptionInvoice","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000024","name":"invoice-log","label":"Invoice Log","templateSheet":"InvoiceRecords","isRecordLevel":false,"inputs":[{"label":"Date","type":"select","targetCell":"J11","source":{"resource":"OutletConsumptionInvoices","field":"Date"},"default":"All Date","required":false},{"label":"Username","type":"select","targetCell":"J12","source":{"resource":"OutletConsumptionInvoices","field":"Username"},"default":"Any User","required":false},{"label":"Progress","type":"select","targetCell":"J13","source":{"resource":"OutletConsumptionInvoices","field":"Progress"},"default":"All Progress","required":false}],"pdfOptions":{}}
        ]), CustomUIName: '',
        ListViews: JSON.stringify([
            {"name":"Recent","icon":"history","color":"indigo-7","limit":50,"actions":false,"item":{"layout":"caption,label,caption","captions":["{displayInvoiceCode}","{displayInvoiceDateUser}"],"labels":["{displayInvoiceOutlet}"],"metaLabel":"{displayRecentProgress}","metaCaption":"{displayRecentInvoiceAge}","metaColor":"displayRecentProgressColor"}},
            {"name":"DueIn","label":"Due In 7 Days","icon":"event","actions":false,"item":{"layout":"caption,label,caption,caption","captions":["{displayInvoiceCode}","{displayInvoiceDateUser}","{displayInvoiceBalance}"],"labels":["{displayInvoiceOutlet}"],"metaChip":"{displayShortDueText}","chipOutline":true}},
            {"name":"Overdue","icon":"running_with_errors","color":"negative","actions":false,"item":{"layout":"caption,label,caption,caption","captions":["{displayInvoiceCode}","{displayInvoiceDateUser}","{displayInvoiceBalance}"],"labels":["{displayInvoiceOutlet}"],"metaChip":"{displayDueText}","chipColor":"negative","chipOutline":true}},
            {"name":"PartiallyPaid","label":"Partially Paid","icon":"incomplete_circle","color":"info","actions":false,"item":{"layout":"caption,label,caption","captions":["{displayInvoiceCode}","{displayInvoiceDateUser}"],"labels":["{displayInvoiceOutlet}"],"metaLabel":"{displayInvoiceBalance}","metaCaption":"{displayShortDueText}","metaColor":"info"}},
            {"name":"OutletPendings","label":"Outlet Pendings","icon":"storefront","color":"indigo-6","target":false,"actions":false,"item":{"layout":"label,caption,caption","labels":["{displayPendingOutlet}"],"captions":["{displayPendingSummary}","{displayPendingOldest}"],"metaChip":"{displayPendingBalance}"}},
            {"name":"Invoiceable","icon":"request_quote","color":"warning","permission":"create","target":{"action":"add","query":{"outletCode":"outletCode"}},"actions":false,"item":{"layout":"label,caption","labels":["{displayInvoiceableOutlet}"],"captions":["{displayInvoiceableCount}"]}},
            {"name":"Completed","icon":"task_alt","color":"positive","actions":false,"item":{"layout":"caption,label,caption","captions":["{displayInvoiceCode}","{displayInvoiceDateUser}"],"labels":["{displayInvoiceOutlet}"],"metaChip":"{displayInvoiceTotal}","chipColor":"positive","chipOutline":true}},
            {"name":"Cancelled","icon":"block","color":"grey-7","actions":false,"item":{"layout":"caption,label,caption","captions":["{displayInvoiceCode}","{displayInvoiceDateUser}"],"labels":["{displayInvoiceOutlet}"],"metaChip":"{displayInvoiceTotal}","chipColor":"grey-6","chipOutline":true}}
        ]),
        Dashboard: JSON.stringify([
            { "name": "outstandingBalance" },
            { "name": "overdueAmount" },
            { "name": "debtAgeing" },
            { "name": "topDebtors" },
            { "name": "invoicedThisMonth" },
            { "name": "topInvoicedOutlets" },
            { "name": "invoicedPerDay" },
            { "name": "writtenOffThisMonth" }
        ]),
        Relations: JSON.stringify({
            OutletCode: CONFIG.MASTER_SHEETS.OUTLETS,
            OutletConsumptionCode: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTIONS,
            OutletReturnCodes: CONFIG.OPERATION_SHEETS.OUTLET_RETURNS,
            PriceListCode: CONFIG.MASTER_SHEETS.PRICE_LIST
        }),
        Options: JSON.stringify({
            Progress: ['PENDING_PAYMENT', 'PARTIALLY_PAID', 'PAID', 'CANCELLED'],
            SettlementReasons: ['Waived Off', 'RoundOff', 'Bad Debt / Write-Off', 'Underpayment Settled', 'Other']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTION_INVOICE_ITEMS,
        Scope: 'operation', ParentResource: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTION_INVOICES, IsActive: 'TRUE', SheetName: CONFIG.OPERATION_SHEETS.OUTLET_CONSUMPTION_INVOICE_ITEMS,
        CodePrefix: 'OCII', CodeSequenceLength: 7, LastDataUpdatedAt: 0, Audit: 'TRUE', RequiredHeaders: 'OutletConsumptionInvoiceCode,SKU,Qty,Price', UniqueHeaders: '', UniqueCompositeHeaders: 'OutletConsumptionInvoiceCode+SKU', DefaultValues: '{"Status":"Active","Qty":0,"Price":0,"Total":0,"Discount":0,"TaxableAmount":0,"TaxAmount":0,"TaxCode":""}',        AccessRegionSource: '', OwnerUserField: 'CreatedBy', AdditionalActions: '', Menu: JSON.stringify([]), UIFields: JSON.stringify([
            { header: 'OutletConsumptionInvoiceCode', label: 'Outlet Consumption Invoice Code', type: 'text' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'Qty', label: 'Qty', type: 'number' },
            { header: 'Price', label: 'Price', type: 'currency' },
            { header: 'Total', label: 'Total', type: 'currency' },
            { header: 'Discount', label: 'Discount', type: 'currency' },
            { header: 'TaxableAmount', label: 'Taxable Amount', type: 'currency' },
            { header: 'TaxAmount', label: 'Tax Amount', type: 'currency' },
            { header: 'TaxCode', label: 'Tax Code', type: 'text' },
            { header: 'Status', label: 'Status', type: 'status' }
        ]), IncludeInAuthorizationPayload: 'TRUE', Functional: 'FALSE', PreAction: '', PostAction: '', Reports: '', CustomUIName: '', ListViews: '',
        Dashboard: JSON.stringify([
            { "name": "topSellingProducts" }
        ]),
        Relations: JSON.stringify({
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' },
            TaxCode: CONFIG.MASTER_SHEETS.TAXES
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_PAYMENTS,
        Scope: 'operation',
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.OUTLET_PAYMENTS,
        CodePrefix: 'OPAY',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Date,OutletCode,Amount,Mode',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Amount":0,"Progress":"SUBMITTED"}',
        AccessRegionSource: '{"subject":[{"column":"OutletCode","resource":"Outlets","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {
                "action": "Approve",
                "label": "Approve",
                "icon": "check_circle",
                "color": "positive",
                "kind": "navigate",
                "navigate": { "target": "action", "pageSlug": "approve" },
                "confirm": false,
                "column": "Progress",
                "columnValue": "APPROVED",
                "columnValueOptions": [],
                "visibleWhen": { "column": "Progress", "op": "eq", "value": "SUBMITTED" }
            },
            {
                "action": "Cancel",
                "label": "Cancel",
                "icon": "cancel",
                "color": "negative",
                "kind": "navigate",
                "navigate": { "target": "action", "pageSlug": "cancel" },
                "confirm": false,
                "column": "Progress",
                "columnValue": "CANCELLED",
                "columnValueOptions": [],
                "fields": [
                    {
                        "name": "Comment",
                        "label": "Cancellation Reason",
                        "type": "textarea",
                        "required": true
                    }
                ],
                "visibleWhen": { "column": "Progress", "op": "eq", "value": "SUBMITTED" }
            }
        ]),
        Menu: JSON.stringify([
            {
                "group": ["Field Sales"],
                "order": 8,
                "label": "Outlet Payments",
                "icon": "payments",
                "route": "/operation/outlet-payments",
                "pageTitle": "Outlet Payments",
                "pageDescription": "View and record outlet payments",
                "show": true
            },
            {
                "group": ["Field Sales"],
                "order": 9,
                "label": "Payment Approve",
                "icon": "price_check",
                "route": "/operation/outlet-payments/approve",
                "pageTitle": "Approve Outlet Payments",
                "pageDescription": "Review and approve executive payment collections",
                "show": true,
                "menuAccess": { "require": "canApprove" }
            }
        ]),
        UIFields: JSON.stringify([
            { header: 'Date', label: 'Date', type: 'date' },
            { header: 'OutletCode', label: 'Outlet Code', type: 'text' },
            { header: 'OutletConsumptionInvoiceCode', label: 'Outlet Consumption Invoice Code', type: 'text' },
            { header: 'Allocation', label: 'Allocation', type: 'text' },
            { header: 'Amount', label: 'Amount', type: 'currency' },
            { header: 'Mode', label: 'Mode', type: 'openselect', source: 'AppOption' },
            { header: 'Reference', label: 'Reference', type: 'text' },
            { header: 'Username', label: 'User Name', type: 'text' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressSubmittedAt', label: 'Submitted At', type: 'datetime' },
            { header: 'ProgressSubmittedBy', label: 'Submitted By', type: 'text' },
            { header: 'ProgressSubmittedComment', label: 'Submitted Comment', type: 'textarea' },
            { header: 'ProgressApprovedAt', label: 'Approved At', type: 'datetime' },
            { header: 'ProgressApprovedBy', label: 'Approved By', type: 'text' },
            { header: 'ProgressApprovedComment', label: 'Approved Comment', type: 'textarea' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: JSON.stringify([
            {"id":"rep_1776000000025","name":"payment-receipt","label":"Payment Receipt","templateSheet":"Payment","isRecordLevel":true,"inputs":[{"targetCell":"AB6","field":"Code"}],"pdfOptions":{}},
            {"id":"rep_1776000000026","name":"payment-log","label":"Payment Log","templateSheet":"PaymentRecords","isRecordLevel":false,"inputs":[{"label":"Date","type":"select","targetCell":"J11","source":{"resource":"OutletPayments","field":"Date"},"default":"All Date","required":false},{"label":"Username","type":"select","targetCell":"J12","source":{"resource":"OutletPayments","field":"Username"},"default":"Any User","required":false},{"label":"Payment Mode","type":"select","targetCell":"J13","source":{"resource":"OutletPayments","field":"Mode"},"default":"Every Mode","required":false}],"pdfOptions":{}}
        ]),
        CustomUIName: '',
        // The overdue and outlet views use their summary row sources from Data/useList.js.
        ListViews: JSON.stringify([
            {"name":"Recent","icon":"history","color":"indigo-7","limit":50,"item":{"layout":"caption,label,caption","captions":["{code}","{displayPaymentCaption}"],"labels":["{displayPaymentOutlet}"],"metaChip":"{displayPaymentAmount}","chipColor":"displayPaymentColor","chipOutline":true},"actions":{"exclude":["Cancel"]}},
            {"name":"PendingApproval","label":"Pending Approval","icon":"schedule","color":"warning","item":{"layout":"caption,label,caption","captions":["{displayPendingPaymentCaption}","{displayPendingPaymentAge}"],"labels":["{displayPaymentOutlet}"],"metaChip":"{displayPaymentAmount}","chipColor":"warning","chipOutline":true},"actions":{"exclude":["Cancel"]}},
            {"name":"OverdueInvoices","label":"Overdue Invoices","icon":"running_with_errors","color":"negative","target":{"action":"add","query":{"outletCode":"outletCode","invoiceCode":"code"}},"item":{"layout":"caption,label,caption","captions":["{displayOverdueText}","{displayOverdueCaption}"],"labels":["{displayOverdueOutlet}"],"metaChip":"{displayOverdueBalance}","chipColor":"negative","chipOutline":true},"actions":false},
            {"name":"Outlets","icon":"storefront","color":"deep-orange","target":{"action":"add","query":{"outletCode":"code"}},"item":{"layout":"caption,label,caption","captions":["{code}","{displayDebtInvoiceCount}"],"labels":["{displayDebtOutlet}"],"metaChip":"{displayDebtTotal}","chipColor":"negative","chipOutline":true},"actions":false},
            {"name":"CompletedPayments","label":"Completed Payments","icon":"savings","color":"teal-7","item":{"layout":"caption,label,caption","captions":["{code}","{displayPaymentCaption}"],"labels":["{displayPaymentOutlet}"],"metaChip":"{displayPaymentAmount}","chipColor":"displayPaymentColor","chipOutline":true},"actions":false},
            {"name":"CancelledPayments","label":"Cancelled Payments","icon":"block","color":"grey-7","item":{"layout":"caption,label,caption","captions":["{code}","{displayPaymentCaption}"],"labels":["{displayPaymentOutlet}"],"metaChip":"{displayPaymentAmount}","chipColor":"displayPaymentColor","chipOutline":true},"actions":false}
        ]),
        Dashboard: JSON.stringify([
            { "name": "collectedToday" },
            { "name": "collectedThisMonth" },
            { "name": "collectionsPerDay" },
            { "name": "topPayingOutlets" },
            { "name": "collectionsByPerson" },
            { "name": "cancelledPayments" },
            { "name": "pendingApproval" },
            { "name": "userWisePendingAmount" },
            { "name": "approvalPerformance" }
        ]),
        Relations: JSON.stringify({
            OutletCode: CONFIG.MASTER_SHEETS.OUTLETS
        }),
        Options: JSON.stringify({
            Progress: ['SUBMITTED', 'APPROVED', 'CANCELLED'],
            PaymentMode: ['Cash', 'Cheque', 'Bank Transfer', 'Card', 'Other'],
            Mode: ['Cash', 'Cheque', 'Bank Transfer', 'Card', 'Other']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_MOVEMENTS,
        Scope: 'operation', IsActive: 'TRUE', SheetName: CONFIG.OPERATION_SHEETS.OUTLET_MOVEMENTS,
        CodePrefix: 'OMV', CodeSequenceLength: 7, LastDataUpdatedAt: 0, Audit: 'TRUE',
        RequiredHeaders: 'OutletCode,SKU,QtyChange,ReferenceType,ReferenceCode', UniqueHeaders: '', UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","StorageName":"_default","QtyChange":0,"Notes":""}',
        AccessRegionSource: '{"subject":[{"column":"OutletCode","resource":"Outlets","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy', AdditionalActions: '', Menu: JSON.stringify([]), UIFields: JSON.stringify([
            { header: 'OutletCode', label: 'Outlet Code', type: 'text' },
            { header: 'StorageName', label: 'Storage Name', type: 'openselect', source: 'Existing' },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'QtyChange', label: 'Qty Change', type: 'number' },
            { header: 'ReferenceType', label: 'Reference Type', type: 'select' },
            { header: 'ReferenceCode', label: 'Reference Code', type: 'text' },
            { header: 'ReferenceItemCode', label: 'Reference Item Code', type: 'text' },
            { header: 'Notes', label: 'Notes', type: 'textarea' },
            { header: 'MovementDate', label: 'Movement Date', type: 'date' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]), IncludeInAuthorizationPayload: 'TRUE', Functional: 'FALSE', PreAction: '', PostAction: 'handleOutletMovementsBulkSave', Reports: '', CustomUIName: '', ListViews: '',
        Relations: JSON.stringify({
            OutletCode: CONFIG.MASTER_SHEETS.OUTLETS,
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' }
        }),
        Options: JSON.stringify({
            ReferenceType: ['RestockDelivery', 'Consumption', 'Adjustment', 'OutletReturn']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.OUTLET_STORAGES,
        Scope: 'operation', IsActive: 'TRUE', SheetName: CONFIG.OPERATION_SHEETS.OUTLET_STORAGES,
        CodePrefix: 'OST', CodeSequenceLength: 7, LastDataUpdatedAt: 0, Audit: 'FALSE', RequiredHeaders: 'OutletCode,SKU,Quantity', UniqueHeaders: '', UniqueCompositeHeaders: 'OutletCode+SKU', DefaultValues: '{"Quantity":0}',        AccessRegionSource: '', OwnerUserField: 'UpdatedBy', AdditionalActions: '',
        Menu: JSON.stringify([]), UIFields: JSON.stringify([{ header: 'OutletCode', label: 'Outlet Code', type: 'text', required: true }, { header: 'SKU', label: 'SKU', type: 'text', required: true }, { header: 'Quantity', label: 'Quantity', type: 'number', required: true }]), IncludeInAuthorizationPayload: 'TRUE', Functional: 'FALSE', PreAction: '', PostAction: '', Reports: '', CustomUIName: '', ListViews: '',
        Relations: JSON.stringify({
            OutletCode: CONFIG.MASTER_SHEETS.OUTLETS,
            SKU: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' }
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.WAREHOUSE_TRANSFERS,
        Scope: 'operation',
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.WAREHOUSE_TRANSFERS,
        CodePrefix: 'WT',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'SourceWarehouseCode,Date,Progress,Status',
        UniqueHeaders: 'Code',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Progress":"DRAFT","IsInstant":"FALSE"}',
        AccessRegionSource: '{"subject":[{"column":"SourceWarehouseCode","resource":"Warehouses","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            { "action": "Approve", "label": "Approve", "icon": "check_circle", "color": "positive", "kind": "mutate", "confirm": true, "column": "Progress", "columnValue": "APPROVED", "visibleWhen": { "column": "Progress", "op": "eq", "value": "PENDING_APPROVAL" } },
            { "action": "Reject", "label": "Reject", "icon": "cancel", "color": "negative", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "REJECTED", "fields": [{ "name": "Comment", "label": "Rejection Reason", "type": "textarea", "required": true }], "visibleWhen": { "column": "Progress", "op": "in", "value": ["PENDING_APPROVAL", "APPROVED"] } },
            { "action": "Complete", "label": "Complete", "icon": "task_alt", "color": "positive", "kind": "mutate", "confirm": true, "column": "Progress", "columnValue": "COMPLETED", "fields": [{ "name": "Comment", "label": "Completion Comment", "type": "textarea", "required": false }], "visibleWhen": [{ "column": "Progress", "op": "eq", "value": "APPROVED" }, { "column": "DestinationWarehouseCode", "op": "notEmpty" }] },
            { "action": "ClaimAndComplete", "label": "Claim & Complete", "icon": "local_shipping", "color": "primary", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "COMPLETED", "fields": [{ "name": "DestinationWarehouseCode", "label": "Destination Warehouse", "type": "select", "source": { "resource": "Warehouses", "field": "Code" }, "required": true }, { "name": "Comment", "label": "Completion Comment", "type": "textarea", "required": false }], "visibleWhen": [{ "column": "Progress", "op": "eq", "value": "APPROVED" }, { "column": "DestinationWarehouseCode", "op": "empty" }] }
        ]),
        Menu: JSON.stringify([{ "group": ["Warehouse"], "order": 5, "label": "Transfers", "icon": "swap_horiz", "route": "/operation/warehouse-transfers", "pageTitle": "Warehouse Transfers", "pageDescription": "Transfer inventory between warehouses", "show": true }]),
        UIFields: JSON.stringify([
            { header: 'SourceWarehouseCode', label: 'Source Warehouse Code', type: 'text' },
            { header: 'DestinationWarehouseCode', label: 'Destination Warehouse Code', type: 'text' },
            { header: 'Date', label: 'Date', type: 'date' },
            { header: 'Username', label: 'User Name', type: 'text' },
            { header: 'Reference', label: 'Reference', type: 'text' },
            { header: 'IsInstant', label: 'Is Instant', type: 'text' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressPendingApprovalAt', label: 'Pending Approval At', type: 'datetime' },
            { header: 'ProgressPendingApprovalBy', label: 'Pending Approval By', type: 'text' },
            { header: 'ProgressPendingApprovalComment', label: 'Pending Approval Comment', type: 'textarea' },
            { header: 'ProgressApprovedAt', label: 'Approved At', type: 'datetime' },
            { header: 'ProgressApprovedBy', label: 'Approved By', type: 'text' },
            { header: 'ProgressApprovedComment', label: 'Approved Comment', type: 'textarea' },
            { header: 'ProgressCompletedAt', label: 'Completed At', type: 'datetime' },
            { header: 'ProgressCompletedBy', label: 'Completed By', type: 'text' },
            { header: 'ProgressCompletedComment', label: 'Completed Comment', type: 'textarea' },
            { header: 'ProgressRejectedAt', label: 'Rejected At', type: 'datetime' },
            { header: 'ProgressRejectedBy', label: 'Rejected By', type: 'text' },
            { header: 'ProgressRejectedComment', label: 'Rejected Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: 'handleWarehouseTransfers',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            SourceWarehouseCode: CONFIG.MASTER_SHEETS.WAREHOUSES,
            DestinationWarehouseCode: CONFIG.MASTER_SHEETS.WAREHOUSES
        }),
        Options: JSON.stringify({
            Progress: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'COMPLETED', 'REJECTED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.WAREHOUSE_TRANSFER_ITEMS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.WAREHOUSE_TRANSFERS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.WAREHOUSE_TRANSFER_ITEMS,
        CodePrefix: 'WTI',
        CodeSequenceLength: 7,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'WarehouseTransferCode,SKUCode,Quantity,Status',
        UniqueHeaders: 'Code',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Quantity":0,"Progress":"PENDING","SourceStorageName":"_default","DestinationStorageName":"_default"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([
            { header: 'WarehouseTransferCode', label: 'Warehouse Transfer Code', type: 'text' },
            { header: 'SKUCode', label: 'SKU Code', type: 'text' },
            { header: 'Quantity', label: 'Quantity', type: 'number' },
            { header: 'SourceStorageName', label: 'Source Storage Name', type: 'openselect', source: 'Existing' },
            { header: 'DestinationStorageName', label: 'Destination Storage Name', type: 'openselect', source: 'Existing' },
            { header: 'Progress', label: 'Progress', type: 'status' },
            { header: 'ProgressTransferredAt', label: 'Transferred At', type: 'datetime' },
            { header: 'ProgressTransferredBy', label: 'Transferred By', type: 'text' },
            { header: 'ProgressTransferredComment', label: 'Transferred Comment', type: 'textarea' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: 'handleWarehouseTransferItems',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            SKUCode: { resource: CONFIG.MASTER_SHEETS.SKUS, targetHeader: 'Code', labelHeader: '$product.Name' }
        }),
        Options: JSON.stringify({
            Progress: ['PENDING', 'TRANSFERRED', 'CANCELLED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.LEAD_FOLLOW_UPS,
        Scope: 'operation',
        ParentResource: CONFIG.MASTER_SHEETS.LEADS,
        IsActive: 'TRUE',
        SheetName: CONFIG.OPERATION_SHEETS.LEAD_FOLLOW_UPS,
        CodePrefix: 'LFU',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'LeadCode,Date,Purpose,Progress,Status',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","Progress":"Awaiting"}',
        AccessRegionSource: '{"subject":[{"column":"LeadCode","resource":"Leads","empty":"next","fail":"user"},{"user":true}]}',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: JSON.stringify([
            {"action": "QuickFollowUp", "label": "Quick Follow Up", "title": "Quick Follow Up", "subtitle": "", "icon": "bolt", "color": "primary", "kind": "mutate", "resourceLevel": true, "confirm": false, "column": "Progress", "columnValue": "Completed", "columnValueOptions": [], "fields": [{"name": "LeadCode", "label": "Lead", "type": "select", "source": {"resource": "Leads", "field": "Code", "label": "Name"}, "required": true}, {"name": "Username", "value": "$userName"}, {"name": "Date", "value": "$today"}, {"name": "Purpose", "value": "Others"}, {"name": "PurposeDetail", "value": "Quick visit"}, {"name": "Outcome", "label": "Follow-up Outcome", "type": "textarea", "required": true}, {"name": "ProgressCompletedComment", "value": "Quick follow-up recorded by ${$userName} on ${$dateTime}"}, {"name": "ProgressCompletedAt", "value": "$dateTime"}, {"name": "ProgressCompletedBy", "value": "$userName"}], "targets": [{"resource": "LeadFollowUps", "mode": "create", "key": "nextFollowUp", "label": "Next Follow Up (optional)", "when": {"field": "Date", "op": "notEmpty"}, "fields": [{"name": "LeadCode", "from": "$record.LeadCode"}, {"name": "Progress", "value": "Awaiting"}, {"name": "Status", "value": "Active"}, {"name": "Username", "value": "$userName"}, {"name": "Date", "label": "Next Follow Up Date", "type": "date", "value": "$date:15", "required": false}, {"name": "Purpose", "label": "Next Purpose", "type": "select", "required": true}, {"name": "PurposeDetail", "label": "Next Purpose Detail", "type": "textarea", "required": false}]}, {"resource": "Leads", "mode": "update", "key": "lead", "code": "$record.LeadCode", "fields": [{"name": "Progress", "value": "Processing"}]}]},
            {"action": "Complete", "label": "Complete", "subtitle": "{$lead.Name}", "icon": "task_alt", "color": "positive", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "Completed", "columnValueOptions": [], "fields": [{"name": "Outcome", "label": "Follow-up Outcome", "type": "textarea", "required": true}], "targets": [{"resource": "LeadFollowUps", "mode": "create", "key": "nextFollowUp", "label": "Next Follow Up (optional)", "when": {"field": "Date", "op": "notEmpty"}, "fields": [{"name": "LeadCode", "from": "$record.LeadCode"}, {"name": "Progress", "value": "Awaiting"}, {"name": "Status", "value": "Active"}, {"name": "Username", "value": "$userName"}, {"name": "Date", "label": "Next Follow Up Date", "type": "date", "value": "$date:15", "required": false}, {"name": "Purpose", "label": "Next Purpose", "type": "select", "required": true}, {"name": "PurposeDetail", "label": "Next Purpose Detail", "type": "textarea", "required": false}]}], "visibleWhen": {"column": "Progress", "op": "eq", "value": "Awaiting"}},
            {"action": "Postpone", "label": "Postpone", "subtitle": "{$lead.Name}", "icon": "event_repeat", "color": "warning", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "Postponed", "columnValueOptions": [], "fields": [{"name": "Comment", "label": "Postpone Reason", "type": "textarea", "required": true}], "targets": [{"resource": "LeadFollowUps", "mode": "create", "key": "nextFollowUp", "label": "Rescheduled Follow Up", "fields": [{"name": "LeadCode", "from": "$record.LeadCode"}, {"name": "Progress", "value": "Awaiting"}, {"name": "Status", "value": "Active"}, {"name": "Username", "value": "$userName"}, {"name": "Date", "label": "New Follow Up Date", "type": "date", "value": "$date:15", "required": true}, {"name": "Purpose", "label": "Purpose", "type": "select", "required": true, "from": "$record.Purpose"}, {"name": "PurposeDetail", "label": "Purpose Detail", "type": "textarea", "required": false, "from": "---POSTPONED ON ${$today}---\n${$record.PurposeDetail}"}]}], "visibleWhen": {"column": "Progress", "op": "eq", "value": "Awaiting"}},
            {"action": "Cancel", "label": "Cancel", "subtitle": "{$lead.Name}", "icon": "cancel", "color": "negative", "kind": "mutate", "confirm": false, "column": "Progress", "columnValue": "Cancelled", "columnValueOptions": [], "fields": [{"name": "Comment", "label": "Cancellation Reason", "type": "textarea", "required": true}], "visibleWhen": {"column": "Progress", "op": "eq", "value": "Awaiting"}}
        ]),
        Menu: JSON.stringify([{"group":["Leads"],"order":2,"label":"Lead Follow Ups","icon":"follow_the_signs","route":"/operation/lead-follow-ups","pageTitle":"Lead Follow Ups","pageDescription":"Track lead communication, visits and follow-up outcomes","show":true}]),
        UIFields: JSON.stringify([
            { header: 'LeadCode', label: 'Lead', type: 'text', required: true },
            { header: 'Date', label: 'Date', type: 'date', required: true },
            { header: 'RespondDate', label: 'Respond Date', type: 'datetime' },
            { header: 'Username', label: 'User Name', type: 'text' },
            { header: 'Purpose', label: 'Purpose', type: 'openselect', source: 'AppOption & Existing', required: true },
            { header: 'PurposeDetail', label: 'Purpose Detail', type: 'textarea' },
            { header: 'Outcome', label: 'Outcome', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'select' },
            { header: 'ProgressCompletedAt', label: 'Completed At', type: 'datetime' },
            { header: 'ProgressCompletedBy', label: 'Completed By', type: 'text' },
            { header: 'ProgressCompletedComment', label: 'Completed Comment', type: 'textarea' },
            { header: 'ProgressPostponedAt', label: 'Postponed At', type: 'datetime' },
            { header: 'ProgressPostponedBy', label: 'Postponed By', type: 'text' },
            { header: 'ProgressPostponedComment', label: 'Postponed Comment', type: 'textarea' },
            { header: 'ProgressCancelledAt', label: 'Cancelled At', type: 'datetime' },
            { header: 'ProgressCancelledBy', label: 'Cancelled By', type: 'text' },
            { header: 'ProgressCancelledComment', label: 'Cancelled Comment', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: JSON.stringify([
            {"name":"Recent","item":{"layout":"caption,label,caption","labels":["{displayFollowUpLead}"],"captions":["{Username}","{displayFollowUpBody}"],"chipOutline":true,"metaChip":"{displayFollowUpAge}"},"icon":"schedule","actions":{"exclude":["Complete","Postpone","Cancel"]}},
            {"name":"Overdue","item":{"layout":"label,caption,caption","labels":["{displayFollowUpLead}"],"captions":["{Purpose}","{PurposeDetail}"],"chipOutline":true,"metaChip":"{displayFollowUpOverdue}","chipColor":"displayFollowUpOverdueColor"},"icon":"running_with_errors","color":"negative","actions":{"only":["Complete","Postpone","Cancel"]}},
            {"name":"Today","item":{"layout":"caption,label,caption","labels":["{displayFollowUpLead}"],"captions":["{displayFollowUpTodayTop}","{displayFollowUpTodayBottom}"],"icon":"displayFollowUpTodayIcon","iconColor":"displayFollowUpColor","highlight":"displayFollowUpColor","chipOutline":true,"metaChip":"{displayFollowUpTodayAge}","chipColor":"displayFollowUpColor"},"icon":"today","actions":{"only":["Complete","Postpone","Cancel"]}},
            {"name":"Tomorrow","item":{"layout":"label,caption,caption","labels":["{displayFollowUpLead}"],"captions":["{Purpose}","{PurposeDetail}"]},"icon":"event","color":"info","actions":{"only":["Complete","Postpone","Cancel"]}},
            {"name":"Upcomings","item":{"layout":"label,caption,caption","labels":["{displayFollowUpLead}"],"captions":["{Purpose}","{PurposeDetail}"],"chipOutline":true,"metaChip":"{displayFollowUpDue}","chipColor":"indigo-6"},"icon":"date_range","color":"indigo-6","actions":{"exclude":["Complete","Postpone","Cancel"]}},
            {"name":"Completed","item":{"layout":"caption,label,caption","labels":["{displayFollowUpLead}"],"captions":["{Username}","{displayFollowUpBody}"],"chipOutline":true,"metaChip":"{displayFollowUpDelay}","chipColor":"displayFollowUpDelayColor"},"icon":"task_alt","color":"positive"},
            {"name":"Postponed","item":{"layout":"caption,label,caption","labels":["{displayFollowUpLead}"],"captions":["{Username}","{displayFollowUpBody}"],"chipOutline":true,"metaChip":"{displayFollowUpDelay}","chipColor":"displayFollowUpDelayColor"},"icon":"event_repeat","color":"warning"},
            {"name":"Cancelled","item":{"layout":"caption,label,caption","labels":["{displayFollowUpLead}"],"captions":["{Username}","{displayFollowUpBody}"],"chipOutline":true,"metaChip":"{displayFollowUpDelay}","chipColor":"displayFollowUpDelayColor"},"icon":"cancel","color":"negative"}
        ]),
        Dashboard: JSON.stringify([
            { "name": "overdueFollowUps" },
            { "name": "dueToday" },
            { "name": "respondDelay" },
            { "name": "unscheduledProcessing" },
            { "name": "postponeRate" },
            { "name": "followUpMix" },
            { "name": "activityAgeing" },
            { "name": "weekAhead" },
            { "name": "dueCompletion" },
            { "name": "nextFollowUps", "hideOnEmpty": true },
            { "name": "leadsNeverFollowedUp", "hideOnEmpty": true },
            { "name": "teamActivity", "hideOnEmpty": true },
            { "name": "responsesPerDay" }
        ]),
        Relations: JSON.stringify({
            LeadCode: { resource: CONFIG.MASTER_SHEETS.LEADS, targetHeader: 'Code', labelHeader: 'Name' }
        }),
        Options: JSON.stringify({
            Purpose: ['Initial Contact', 'Follow-up Visit', 'Phone Call', 'Business Discussion', 'Product Demo', 'Price Discussion', 'Agreement Signing', 'Document Collection', 'Decision Making', 'Others'],
            Progress: ['Awaiting', 'Completed', 'Postponed', 'Cancelled']
        })
    },
    {
        Name: CONFIG.ACCOUNTS_SHEETS.CHART_OF_ACCOUNTS,
        Scope: 'master',
        IsActive: 'TRUE',
        SheetName: CONFIG.ACCOUNTS_SHEETS.CHART_OF_ACCOUNTS,
        CodePrefix: 'COA',
        CodeSequenceLength: 4,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Name,AccountType',
        UniqueHeaders: 'Name',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","AccountType":"ASSETS"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: ''
    },
    {
        Name: CONFIG.ACCOUNTS_SHEETS.ENTRY_TEMPLATES,
        Scope: 'master',
        IsActive: 'TRUE',
        SheetName: CONFIG.ACCOUNTS_SHEETS.ENTRY_TEMPLATES,
        CodePrefix: 'ETPL',
        CodeSequenceLength: 4,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Name',
        UniqueHeaders: 'Name',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            COACode: CONFIG.ACCOUNTS_SHEETS.CHART_OF_ACCOUNTS
        })
    },
    {
        Name: CONFIG.ACCOUNTS_SHEETS.ASSETS,
        Scope: 'accounts',
        IsActive: 'TRUE',
        SheetName: CONFIG.ACCOUNTS_SHEETS.ASSETS,
        CodePrefix: 'AST',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'COACode,Amount',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            COACode: CONFIG.ACCOUNTS_SHEETS.CHART_OF_ACCOUNTS
        })
    },
    {
        Name: CONFIG.ACCOUNTS_SHEETS.LIABILITIES,
        Scope: 'accounts',
        IsActive: 'TRUE',
        SheetName: CONFIG.ACCOUNTS_SHEETS.LIABILITIES,
        CodePrefix: 'LIA',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'COACode,Amount',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            COACode: CONFIG.ACCOUNTS_SHEETS.CHART_OF_ACCOUNTS
        })
    },
    {
        Name: CONFIG.ACCOUNTS_SHEETS.EQUITY,
        Scope: 'accounts',
        IsActive: 'TRUE',
        SheetName: CONFIG.ACCOUNTS_SHEETS.EQUITY,
        CodePrefix: 'EQT',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'COACode,Amount',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            COACode: CONFIG.ACCOUNTS_SHEETS.CHART_OF_ACCOUNTS
        })
    },
    {
        Name: CONFIG.ACCOUNTS_SHEETS.REVENUE,
        Scope: 'accounts',
        IsActive: 'TRUE',
        SheetName: CONFIG.ACCOUNTS_SHEETS.REVENUE,
        CodePrefix: 'REV',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'COACode,Amount',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            COACode: CONFIG.ACCOUNTS_SHEETS.CHART_OF_ACCOUNTS
        })
    },
    {
        Name: CONFIG.ACCOUNTS_SHEETS.EXPENSES,
        Scope: 'accounts',
        IsActive: 'TRUE',
        SheetName: CONFIG.ACCOUNTS_SHEETS.EXPENSES,
        CodePrefix: 'EXP',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'COACode,Amount',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active"}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            COACode: CONFIG.ACCOUNTS_SHEETS.CHART_OF_ACCOUNTS
        })
    },
    {
        Name: CONFIG.ACCOUNTS_SHEETS.TAX_TRANSACTIONS,
        Scope: 'accounts',
        IsActive: 'TRUE',
        SheetName: CONFIG.ACCOUNTS_SHEETS.TAX_TRANSACTIONS,
        CodePrefix: 'TXD',
        CodeSequenceLength: 7,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'Date,Resource,ResourceCode,TaxCode,TaxAmount',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '{"Status":"Active","TaxableAmount":0,"TaxAmount":0}',
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: JSON.stringify([]),
        UIFields: JSON.stringify([]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            TaxCode: CONFIG.MASTER_SHEETS.TAXES
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.SALES_REQUESTS,
        Scope: 'operation',
        ParentResource: '',
        IsActive: 'FALSE',
        SheetName: CONFIG.OPERATION_SHEETS.SALES_REQUESTS,
        CodePrefix: 'SRQ',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'CustomerCode,ReceivedDate',
        UniqueHeaders: 'Code',
        UniqueCompositeHeaders: '',
        DefaultValues: JSON.stringify({ Status: 'Active', Progress: 'RECEIVED' }),
        AccessRegionSource: JSON.stringify({ subject: [{ user: true }] }),
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: '[]',
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text' },
            { header: 'CustomerCode', label: 'Customer Code', type: 'text', required: true },
            { header: 'ReceivedDate', label: 'Received Date', type: 'date', required: true },
            { header: 'Channel', label: 'Channel', type: 'select' },
            { header: 'CustomerRFQNumber', label: 'Customer RFQNumber', type: 'text' },
            { header: 'ReplyDueDate', label: 'Reply Due Date', type: 'date' },
            { header: 'RequiredDeliveryDate', label: 'Required Delivery Date', type: 'date' },
            { header: 'RequestedDeliveryTerms', label: 'Requested Delivery Terms', type: 'textarea' },
            { header: 'RequestedPaymentTerms', label: 'Requested Payment Terms', type: 'textarea' },
            { header: 'AttachmentLink', label: 'Attachment Link', type: 'text' },
            { header: 'AssignedTo', label: 'Assigned To', type: 'text' },
            { header: 'Remarks', label: 'Remarks', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'select' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'FALSE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({}),
        Options: JSON.stringify({
            Progress: ['RECEIVED', 'CLOSED', 'CANCELLED'],
            Channel: ['RFQ', 'EMAIL', 'PHONE', 'WHATSAPP', 'OTHER']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.SALES_REQUEST_ITEMS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.SALES_REQUESTS,
        IsActive: 'FALSE',
        SheetName: CONFIG.OPERATION_SHEETS.SALES_REQUEST_ITEMS,
        CodePrefix: 'SRQI',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'SalesRequestCode,RequestedQuantity',
        UniqueHeaders: 'Code',
        UniqueCompositeHeaders: '',
        DefaultValues: JSON.stringify({ Status: 'Active' }),
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: '[]',
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text' },
            { header: 'SalesRequestCode', label: 'Sales Request Code', type: 'text', required: true },
            { header: 'SKU', label: 'SKU', type: 'text' },
            { header: 'UOM', label: 'UOM', type: 'text' },
            { header: 'Description', label: 'Description', type: 'textarea' },
            { header: 'RequestedSpecification', label: 'Requested Specification', type: 'textarea' },
            { header: 'RequestedQuantity', label: 'Requested Quantity', type: 'number', required: true },
            { header: 'Status', label: 'Status', type: 'status' }
        ]),
        IncludeInAuthorizationPayload: 'FALSE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            SalesRequestCode: CONFIG.OPERATION_SHEETS.SALES_REQUESTS,
            SKU: CONFIG.MASTER_SHEETS.SKUS,
            UOM: CONFIG.MASTER_SHEETS.UOMS
        }),
        Options: JSON.stringify({})
    },
    {
        Name: CONFIG.OPERATION_SHEETS.SALES_QUOTATIONS,
        Scope: 'operation',
        ParentResource: '',
        IsActive: 'FALSE',
        SheetName: CONFIG.OPERATION_SHEETS.SALES_QUOTATIONS,
        CodePrefix: 'SQT',
        CodeSequenceLength: 5,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'CustomerCode,Date,Currency',
        UniqueHeaders: 'Code',
        UniqueCompositeHeaders: '',
        DefaultValues: JSON.stringify({ Status: 'Active', Progress: 'DRAFT', ApprovalStatus: 'NOT_REQUIRED', Subtotal: 0, DiscountAmount: 0, TaxableAmount: 0, TaxAmount: 0, ExtraCharges: 0, TotalAmount: 0 }),
        AccessRegionSource: JSON.stringify({ subject: [{ user: true }] }),
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: '[]',
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text' },
            { header: 'SalesRequestCode', label: 'Sales Request Code', type: 'text' },
            { header: 'CustomerCode', label: 'Customer Code', type: 'text', required: true },
            { header: 'Date', label: 'Date', type: 'date', required: true },
            { header: 'ValidUntilDate', label: 'Valid Until Date', type: 'date' },
            { header: 'Currency', label: 'Currency', type: 'text', required: true },
            { header: 'PriceListCode', label: 'Price List Code', type: 'text' },
            { header: 'PromisedDeliveryDate', label: 'Promised Delivery Date', type: 'date' },
            { header: 'DeliveryTerms', label: 'Delivery Terms', type: 'textarea' },
            { header: 'PaymentTerms', label: 'Payment Terms', type: 'textarea' },
            { header: 'Subtotal', label: 'Subtotal', type: 'currency' },
            { header: 'DiscountAmount', label: 'Discount Amount', type: 'currency' },
            { header: 'TaxableAmount', label: 'Taxable Amount', type: 'currency' },
            { header: 'TaxAmount', label: 'Tax Amount', type: 'currency' },
            { header: 'ExtraCharges', label: 'Extra Charges', type: 'currency' },
            { header: 'TotalAmount', label: 'Total Amount', type: 'currency' },
            { header: 'SupersedesQuotationCode', label: 'Supersedes Quotation Code', type: 'text' },
            { header: 'ApprovalStatus', label: 'Approval Status', type: 'select' },
            { header: 'SentAt', label: 'Sent At', type: 'datetime' },
            { header: 'AcceptedAt', label: 'Accepted At', type: 'datetime' },
            { header: 'Remarks', label: 'Remarks', type: 'textarea' },
            { header: 'Progress', label: 'Progress', type: 'select' },
            { header: 'Status', label: 'Status', type: 'status' },
            { header: 'AccessRegion', label: 'Access Region', type: 'text' }
        ]),
        IncludeInAuthorizationPayload: 'FALSE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            SalesRequestCode: CONFIG.OPERATION_SHEETS.SALES_REQUESTS,
            Currency: CONFIG.MASTER_SHEETS.CURRENCIES,
            PriceListCode: CONFIG.MASTER_SHEETS.PRICE_LIST,
            SupersedesQuotationCode: CONFIG.OPERATION_SHEETS.SALES_QUOTATIONS
        }),
        Options: JSON.stringify({
            Progress: ['DRAFT', 'SENT', 'ACCEPTED', 'DECLINED', 'SUPERSEDED', 'CANCELLED'],
            ApprovalStatus: ['NOT_REQUIRED', 'PENDING', 'APPROVED', 'REJECTED']
        })
    },
    {
        Name: CONFIG.OPERATION_SHEETS.SALES_QUOTATION_ITEMS,
        Scope: 'operation',
        ParentResource: CONFIG.OPERATION_SHEETS.SALES_QUOTATIONS,
        IsActive: 'FALSE',
        SheetName: CONFIG.OPERATION_SHEETS.SALES_QUOTATION_ITEMS,
        CodePrefix: 'SQTI',
        CodeSequenceLength: 6,
        LastDataUpdatedAt: 0,
        Audit: 'TRUE',
        RequiredHeaders: 'SalesQuotationCode,SKU,UOM,Quantity,Rate',
        UniqueHeaders: 'Code',
        UniqueCompositeHeaders: '',
        DefaultValues: JSON.stringify({ Status: 'Active', DiscountAmount: 0, TaxableAmount: 0, TaxAmount: 0, LineTotal: 0 }),
        AccessRegionSource: '',
        OwnerUserField: 'CreatedBy',
        AdditionalActions: '',
        Menu: '[]',
        UIFields: JSON.stringify([
            { header: 'Code', label: 'Code', type: 'text' },
            { header: 'SalesQuotationCode', label: 'Sales Quotation Code', type: 'text', required: true },
            { header: 'SalesRequestItemCode', label: 'Sales Request Item Code', type: 'text' },
            { header: 'SKU', label: 'SKU', type: 'text', required: true },
            { header: 'UOM', label: 'UOM', type: 'text', required: true },
            { header: 'Description', label: 'Description', type: 'textarea' },
            { header: 'OfferedSpecification', label: 'Offered Specification', type: 'textarea' },
            { header: 'Quantity', label: 'Quantity', type: 'number', required: true },
            { header: 'Rate', label: 'Rate', type: 'currency', required: true },
            { header: 'DiscountAmount', label: 'Discount Amount', type: 'currency' },
            { header: 'TaxCode', label: 'Tax Code', type: 'text' },
            { header: 'TaxRate', label: 'Tax Rate', type: 'number' },
            { header: 'TaxableAmount', label: 'Taxable Amount', type: 'currency' },
            { header: 'TaxAmount', label: 'Tax Amount', type: 'currency' },
            { header: 'LineTotal', label: 'Line Total', type: 'currency' },
            { header: 'DeviationNote', label: 'Deviation Note', type: 'textarea' },
            { header: 'Status', label: 'Status', type: 'status' }
        ]),
        IncludeInAuthorizationPayload: 'FALSE',
        Functional: 'FALSE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: '',
        Relations: JSON.stringify({
            SalesQuotationCode: CONFIG.OPERATION_SHEETS.SALES_QUOTATIONS,
            SalesRequestItemCode: CONFIG.OPERATION_SHEETS.SALES_REQUEST_ITEMS,
            SKU: CONFIG.MASTER_SHEETS.SKUS,
            UOM: CONFIG.MASTER_SHEETS.UOMS,
            TaxCode: CONFIG.MASTER_SHEETS.TAXES
        }),
        Options: JSON.stringify({})
    },
    // --- FUNCTIONAL RESOURCES ---
    {
        Name: 'BulkUploadMasters',
        Scope: 'master',
        IsActive: 'TRUE',
        SheetName: '',
        CodePrefix: '',
        CodeSequenceLength: 0,
        LastDataUpdatedAt: 0,
        Audit: 'FALSE',
        RequiredHeaders: '',
        UniqueHeaders: '',
        UniqueCompositeHeaders: '',
        DefaultValues: '',
        AccessRegionSource: '',
        OwnerUserField: '',
        AdditionalActions: '',
        Menu: JSON.stringify([{"group":["Masters"],"order":99,"label":"Bulk Upload","icon":"cloud_upload","route":"/master/bulk-upload","pageTitle":"Bulk Upload Masters","pageDescription":"Upload bulk data to any master resource","show":true}]),
        UIFields: JSON.stringify([]),
        IncludeInAuthorizationPayload: 'TRUE',
        Functional: 'TRUE',
        PreAction: '',
        PostAction: '',
        Reports: '',
        CustomUIName: '',
        ListViews: ''
    }
];
}

function syncAppResourcesFromCode(silent) {
    const protectedColumns = [
        'FileID', 'CodePrefix', 'CodeSequenceLength', 'LastDataUpdatedAt',
        'AccessPolicy', 'AccessRegionSource', 'Menu', 'Reports', 'ListViews', 'CustomUIName',
        'Settings', 'Dashboard', 'Options', 'Archive'
    ];
    initAppResourcesCodeConfig();
    if (!silent) resetLogSheet_();
    logToSheet_('Starting Sync APP.Resources from Code');

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(CONFIG.SHEETS.RESOURCES);
    if (!sheet) throw new Error('Resources sheet not found');

    // Detect and add missing column headers
    var lastColumn = sheet.getLastColumn();
    var headers = [];
    if (lastColumn > 0) {
        headers = sheet.getRange(1, 1, 1, Math.max(lastColumn, 1)).getValues()[0];
    }
    if (headers.length === 1 && headers[0] === '') {
        headers = [];
    }
    var headersAdded = 0;
    var allCodeKeys = {};
    APP_RESOURCES_CODE_CONFIG.forEach(function (resource) {
        Object.keys(resource).forEach(function (key) {
            allCodeKeys[key] = true;
        });
    });
    Object.keys(allCodeKeys).forEach(function (key) {
        if (headers.indexOf(key) === -1) {
            var nextCol = headers.length + 1;
            if (nextCol > sheet.getMaxColumns()) {
                var missingHeaderCols = nextCol - sheet.getMaxColumns();
                sheet.insertColumnsAfter(sheet.getMaxColumns(), missingHeaderCols);
            }
            sheet.getRange(1, nextCol).setValue(key);
            headers.push(key);
            headersAdded++;
        }
    });

    logToSheet_('Headers checked, columns added: ' + headersAdded);

    // Re-read headers if new ones were added
    if (headersAdded > 0) {
        var latestColCount = Math.max(sheet.getLastColumn(), 1);
        headers = sheet.getRange(1, 1, 1, latestColCount).getValues()[0];
    }

    const idx = {};
    headers.forEach(function (h, i) { idx[h] = i; });

    const existingValues = sheet.getDataRange().getValues();
    const resourceRowMap = {}; // Name -> rowIndex (1-based)
    for (let r = 1; r < existingValues.length; r++) {
        const name = (existingValues[r][idx['Name']] || '').toString().trim();
        if (name) {
            resourceRowMap[name] = r + 1; // 1-based row index for updating
        }
    }

    let updated = 0;
    let added = 0;

    APP_RESOURCES_CODE_CONFIG.forEach(function (resource) {
        if (resourceRowMap[resource.Name]) {
            // Update existing record
            const rowNum = resourceRowMap[resource.Name];
            const existingRowIndex = rowNum - 1;
            Object.keys(resource).forEach(function (key) {
                if (idx[key] !== undefined) {
                    const cellVal = existingValues[existingRowIndex][idx[key]];
                    const isBlank = cellVal === null || cellVal === undefined || (typeof cellVal === 'string' && (cellVal.trim() === '' || cellVal.trim() === '[]' || cellVal.trim() === '{}'));
                    const isProtected = protectedColumns.indexOf(key) !== -1;
                    if (!isProtected || isBlank) {
                        sheet.getRange(rowNum, idx[key] + 1).setValue(resource[key]);
                    }
                }
            });
            updated++;
        } else {
            // Add new record â€” use setValues after clearing any inherited data validation
            const newRow = [];
            headers.forEach(function (h) {
                if (resource[h] !== undefined) {
                    newRow.push(resource[h]);
                } else if (h === 'FileID') {
                    // Leave blank â€” config-driven resolution at runtime
                    newRow.push('');
                } else {
                    newRow.push('');
                }
            });
            if (newRow.length > sheet.getMaxColumns()) {
                var neededColumns = newRow.length - sheet.getMaxColumns();
                sheet.insertColumnsAfter(sheet.getMaxColumns(), neededColumns);
            }
            var targetRowNum = sheet.getLastRow() + 1;
            if (targetRowNum > sheet.getMaxRows()) {
                var neededRows = targetRowNum - sheet.getMaxRows();
                sheet.insertRowsAfter(sheet.getMaxRows(), neededRows);
            }
            var targetRange = sheet.getRange(targetRowNum, 1, 1, newRow.length);
            targetRange.clearDataValidations();
            targetRange.setValues([newRow]);
            added++;
        }
    });

    logToSheet_('Resources: ' + added + ' added, ' + updated + ' updated');
    logToSheet_('APP.Resources sync completed');

    if (!silent) {
        try {
            SpreadsheetApp.getUi().alert('APP.Resources Sync Complete.\n\nNew columns added: ' + headersAdded + '\nResources added: ' + added + '\nResources updated: ' + updated + '\n\nNote: If any resources exist in an external file instead of the core APP file, make sure to manually set their FileID in the sheet.');
        } catch (e) {
            // Context without UI
        }
    }

    // Clear the resource config cache after sync
    if (typeof clearAllAppCaches === 'function') {
        clearAllAppCaches();
    }
}
