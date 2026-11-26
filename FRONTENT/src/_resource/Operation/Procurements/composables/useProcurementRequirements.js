export const PROCUREMENT_REQUIREMENTS = [
  {
    column: 'RequirementPrice',
    name: 'Price',
    description: 'Total price of all quoted items, excluding taxes and other charges.',
    type: 'scaled',
    order: 'desc'
  },
  {
    column: 'RequirementPackaging',
    name: 'Packaging',
    description: 'Packaging type used for the quoted items.',
    type: 'fixed',
    options: ['Carton', 'Crate', 'Pallet', 'Bag']
  },
  {
    column: 'RequirementPaymentTerms',
    name: 'Payment terms',
    description: 'When the supplier expects payment for the order.',
    type: 'fixed',
    options: ['Full advance', 'Advance + Before Delivery', 'Advance + Before Delivery + After Delivery',
      'Advance + After Delivery', 'Full Before Delivery', 'Before Delivery + After Delivery', 'Full After Delivery']
  },
  {
    column: 'RequirementCreditPeriod',
    name: 'Credit period',
    description: 'Number of days of credit offered after delivery.',
    type: 'scaled',
    order: 'asc'
  },
  {
    column: 'RequirementShippingTerms',
    name: 'Shipping terms',
    description: 'Shipping term offered for delivery.',
    type: 'fixed',
    options: ['EXW', 'FOB', 'CIF', 'DDP']
  },
  {
    column: 'RequirementLeadTime',
    name: 'Lead time',
    description: 'Number of days from the PO date to delivery.',
    type: 'scaled',
    order: 'desc'
  },
  {
    column: 'RequirementQuotationValidity',
    name: 'Quotation validity',
    description: 'Number of days the quotation stays valid after submission.',
    type: 'scaled',
    order: 'asc'
  },
  {
    column: 'RequirementShipmentGrouping',
    name: 'Number of shipments',
    description: 'Number of shipments needed for the full order. One means all items arrive at once.',
    type: 'scaled',
    order: 'desc'
  },
  {
    column: 'RequirementExtraCharges',
    name: 'Charges',
    description: 'Total non-refundable taxes and other charges outside the item price.',
    type: 'scaled',
    order: 'desc'
  },
  {
    column: 'RequirementRefundableTaxAmount',
    name: 'Refundable tax amount',
    description: 'Tax the buyer can claim back from the government. Put other tax in charges.',
    type: 'scaled',
    order: 'desc'
  },
  {
    column: 'RequirementItemAvailability',
    name: 'Item availability',
    description: 'Whether the supplier can supply every requested item.',
    type: 'fixed',
    options: ['All requested items available', 'Not all requested items available']
  },
  {
    column: 'RequirementPartialOrderAcceptance',
    name: 'Partial order acceptance',
    description: 'Whether the supplier accepts an order for less than the full requested quantity.',
    type: 'fixed',
    options: ['Accepts partial quantities', 'Full quantity required']
  },
  {
    column: 'RequirementQuality',
    name: 'Quality',
    description: 'Item quality compared to the requested specification.',
    type: 'scaled',
    order: 'asc'
  }
]

export function parseProcurementRequirementJson (raw, fallback = null) {
  if (raw == null || raw === '') return fallback
  try { return JSON.parse(raw) } catch { return null }
}

export function getProcurementRequirements (config, settingName, {
  fallbackSettingName, headers, catalogue = PROCUREMENT_REQUIREMENTS
} = {}) {
  const settings = config?.settings || config?.ui?.settings || []
  if (!Array.isArray(settings)) return []
  const setting = settings.find(entry => entry.name === settingName) ||
    (fallbackSettingName && settings.find(entry => entry.name === fallbackSettingName))
  const raw = setting?.value
  const value = typeof raw === 'string' ? parseProcurementRequirementJson(raw) : raw
  const legacyCatalogue = value && typeof value === 'object' && !Array.isArray(value) && Array.isArray(value.requirements)
  const names = new Set((Array.isArray(value) ? value : []).map(name => String(name ?? '').trim().toLowerCase()))
  const availableHeaders = headers && new Set(headers)
  return catalogue.filter(entry => (legacyCatalogue || names.has(entry.name.toLowerCase())) &&
    (!availableHeaders || availableHeaders.has(entry.column)))
}
