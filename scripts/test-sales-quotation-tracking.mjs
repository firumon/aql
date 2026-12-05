import assert from 'node:assert/strict'
import { quotationQueues, quoteCoverage } from '../FRONTENT/src/_resource/Operation/SalesQuotations/composables/quotationTracking.js'

const request = { Code: 'R01', CustomerCode: 'C01' }
const quote = { Code: 'Q01', SalesRequestCode: 'R01', CustomerCode: 'C01' }
const lines = [
  { Code: 'RI1', SalesRequestCode: 'R01', SKU: 'S01', UOM: 'EA', RequestedQuantity: 100 },
  { Code: 'RI2', SalesRequestCode: 'R01', SKU: 'S01', UOM: 'EA', RequestedQuantity: 20 },
  { Code: 'RI3', SalesRequestCode: 'OTHER', SKU: 'S01', UOM: 'EA', RequestedQuantity: 15 }
]
const line = { SalesQuotationCode: 'Q01', SalesRequestItemCode: 'RI1', SKU: 'S01', UOM: 'EA' }
const alternate = { ...line, UOM: 'BOX', Quantity: 2 }
const coverage = quoteCoverage(request, lines, quote, [
  { ...line, Quantity: 40 }, { ...line, Quantity: 20 }, alternate,
  { ...line, SalesQuotationCode: 'Q02', Quantity: 9 },
  { ...line, Status: 'Inactive', Quantity: 2 }
])
assert.deepEqual(coverage, [
  { code: 'RI1', requested: 100, quoted: 60, remaining: 40, alternatives: [alternate] },
  { code: 'RI2', requested: 20, quoted: 0, remaining: 20, alternatives: [] }
])
assert.deepEqual(quoteCoverage(request, lines, { ...quote, CustomerCode: 'OTHER' }, []), [])
const queues = quotationQueues([
  { Code: 'D', Progress: 'DRAFT' },
  { Code: 'P', Progress: 'DRAFT', ApprovalStatus: 'PENDING' },
  { Code: 'S', Progress: 'SENT' },
  { Code: 'I', Progress: 'SENT', Status: 'Inactive' },
  { Code: 'A', Progress: 'ACCEPTED' }
])
assert.deepEqual(Object.values(queues).map(rows => rows.map(row => row.Code)), [['D'], ['P'], ['S']])
console.log('Verified quote queues and line-level coverage.')
