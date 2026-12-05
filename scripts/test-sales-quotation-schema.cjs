const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const sources = ['Constants.gs', 'setupOperationSheets.gs', 'syncAppResources.gs']
    .map(file => fs.readFileSync(path.join(root, 'GAS', file), 'utf8'));
const { schemas, resources } = vm.runInNewContext(sources.join('\n') + `
    initAppResourcesCodeConfig();
    ({ schemas: setup_getOperationSchemas(), resources: APP_RESOURCES_CODE_CONFIG });
`);
const names = ['SalesQuotations', 'SalesQuotationItems'];
for (const removed of ['SalesRequests', 'SalesRequestItems']) {
    assert.ok(schemas.every(schema => schema.resourceName !== removed));
    assert.ok(resources.every(resource => resource.Name !== removed));
}
for (const name of names) {
    const matches = schemas.filter(schema => schema.resourceName === name);
    const configs = resources.filter(resource => resource.Name === name);
    assert.equal(matches.length, 1, name);
    assert.equal(configs.length, 1, name);
    const [schema] = matches;
    const [config] = configs;
    assert.equal(schema.headers[0], 'Code', name);
    assert.equal(JSON.stringify(schema.headers.slice(-5)), JSON.stringify(['CreatedAt', 'UpdatedAt', 'Revision', 'CreatedBy', 'UpdatedBy']));
    assert.equal(schema.headers.length, new Set(schema.headers).size, name);
    assert.equal(JSON.stringify(schema.defaults), config.DefaultValues, name);
    assert.ok(config.RequiredHeaders.split(',').every(header => schema.headers.includes(header)), name);
    assert.ok(JSON.parse(config.UIFields).every(field => schema.headers.includes(field.header)), name);
    for (const [field, relatedResource] of Object.entries(JSON.parse(config.Relations))) {
        assert.ok(schema.headers.includes(field), field);
        assert.ok(resources.some(resource => resource.Name === relatedResource), relatedResource);
    }
    assert.equal(config.IsActive, 'FALSE', name);
    assert.equal(config.Menu, '[]', name);
}
const quote = resources.find(resource => resource.Name === 'SalesQuotations');
const quoteHeaders = schemas.find(schema => schema.resourceName === quote.Name).headers;
const item = resources.find(resource => resource.Name === 'SalesQuotationItems');
const itemHeaders = schemas.find(schema => schema.resourceName === item.Name).headers;
assert.equal(quote.CodePrefix, 'SQUT');
assert.equal(JSON.parse(quote.DefaultValues).Progress, 'REQUESTED');
assert.equal(JSON.parse(quote.DefaultValues).RequirementFulfillments, '{}');
assert.equal(quote.RequiredHeaders, 'CustomerCode,ReceivedDate');
assert.ok(!quoteHeaders.includes('ApprovalStatus'));
assert.equal(item.ParentResource, quote.Name);
assert.equal(item.RequiredHeaders, 'SalesQuotationCode');
assert.ok(itemHeaders.includes('RequestedQuantity') && itemHeaders.includes('QuotedQuantity'));
assert.ok(!Object.hasOwn(JSON.parse(item.DefaultValues), 'QuotedQuantity'));
for (const progress of JSON.parse(quote.Options).Progress) {
    const suffix = progress.split('_').map(word => word[0] + word.slice(1).toLowerCase()).join('');
    for (const part of ['At', 'By', 'Comment']) assert.ok(quoteHeaders.includes('Progress' + suffix + part), progress);
}
console.log('Verified two Sales quotation sheets, the SQUT code, and all Progress stamps.');
